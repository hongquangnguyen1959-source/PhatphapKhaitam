/**
 * Ported from Chinesestudy/src/lib/handsFreeMic.ts:
 * Hands-free Voice Activity Detection (VAD) + pre-roll 16kHz PCM WAV recorder.
 * Reuses a single pre-unlocked AudioContext so Android/Samsung Chrome never traps VAD suspended.
 */

export interface HandsFreeMicOptions {
  stream: MediaStream;
  sharedCtx?: AudioContext | null;
  onLevel?: (level: number) => void;
  onSpeechState?: (isSpeaking: boolean) => void;
  onUtterance: (wavBase64: string, durationMs: number) => void;
  minSpeechMs?: number;
  endSilenceMs?: number;
  maxUtteranceMs?: number;
}

export interface HandsFreeMicController {
  pause: () => void;
  resume: () => void;
  isPaused: () => boolean;
  destroy: () => void;
}

function downsampleToInt16(
  samples: Float32Array,
  inputSampleRate: number,
  targetSampleRate = 16000
): Int16Array {
  if (inputSampleRate === targetSampleRate) {
    const out = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.max(1, Math.round(samples.length / ratio));
  const out = new Int16Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += samples[j];
      count++;
    }
    const avg = count > 0 ? sum / count : samples[start] || 0;
    const clamped = Math.max(-1, Math.min(1, avg));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

function encodeWavBase64(chunks: Int16Array[], sampleRate = 16000): string {
  let totalSamples = 0;
  let sum = 0;
  let maxAbs = 0;
  for (const c of chunks) {
    totalSamples += c.length;
    for (let i = 0; i < c.length; i++) sum += c[i];
  }
  const dcOffset = totalSamples > 0 ? sum / totalSamples : 0;
  for (const c of chunks) {
    for (let i = 0; i < c.length; i++) {
      const v = Math.abs(c[i] - dcOffset);
      if (v > maxAbs) maxAbs = v;
    }
  }
  const gain = maxAbs > 1200 && maxAbs < 24000 ? Math.min(3.0, 25500 / maxAbs) : 1.0;

  const dataBytes = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      const sample = Math.max(
        -32768,
        Math.min(32767, Math.round((chunk[i] - dcOffset) * gain))
      );
      view.setInt16(offset, sample, true);
      offset += 2;
    }
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    const slice = bytes.subarray(i, i + step);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function createHandsFreeMic(opts: HandsFreeMicOptions): HandsFreeMicController {
  const {
    stream,
    sharedCtx,
    onLevel,
    onSpeechState,
    onUtterance,
    minSpeechMs = 160,
    endSilenceMs = 450,
    maxUtteranceMs = 18000,
  } = opts;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ownsCtx = !sharedCtx || sharedCtx.state === 'closed';
  const ctx = ownsCtx ? new AudioCtx() : sharedCtx;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  const inputRate = ctx.sampleRate;
  const targetRate = 16000;

  const source = ctx.createMediaStreamSource(stream);
  const processor = ctx.createScriptProcessor(2048, 1, 1);
  const silentGain = ctx.createGain();
  silentGain.gain.value = 0;

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(ctx.destination);

  let paused = false;
  let destroyed = false;
  let inSpeech = false;
  let noiseFloor = 0.005;
  let speechStartAt = 0;
  let lastLoudAt = 0;
  let lastLoudChunkIdx = 0;
  let loudAccumMs = 0;

  const maxPreRollChunks = 8;
  let preRoll: Int16Array[] = [];
  let speechChunks: Int16Array[] = [];

  const resetSpeechState = () => {
    inSpeech = false;
    speechStartAt = 0;
    lastLoudAt = 0;
    lastLoudChunkIdx = 0;
    loudAccumMs = 0;
    speechChunks = [];
    preRoll = [];
    onSpeechState?.(false);
    onLevel?.(0);
  };

  const flushUtterance = (now: number) => {
    const durationMs = speechStartAt > 0 ? now - speechStartAt : 0;
    const endIdx = Math.min(speechChunks.length, lastLoudChunkIdx + 3);
    const chunksToSend = speechChunks.slice(0, Math.max(1, endIdx));
    resetSpeechState();

    if (durationMs < minSpeechMs || chunksToSend.length === 0) return;

    const wavBase64 = encodeWavBase64(chunksToSend, targetRate);
    if (wavBase64.length > 2000) {
      onUtterance(wavBase64, durationMs);
    }
  };

  processor.onaudioprocess = (event) => {
    if (destroyed || paused) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const input = event.inputBuffer.getChannelData(0);
    let sumSq = 0;
    for (let i = 0; i < input.length; i++) {
      sumSq += input[i] * input[i];
    }
    const rms = Math.sqrt(sumSq / input.length);
    const frameMs = (input.length / inputRate) * 1000;

    onLevel?.(Math.min(1, rms * 12));

    const threshold = Math.max(0.014, Math.min(0.075, noiseFloor * 2.3));
    const isLoud = rms > threshold;
    const now = performance.now();

    const downsampled = downsampleToInt16(input, inputRate, targetRate);

    if (!inSpeech) {
      if (!isLoud) {
        noiseFloor = noiseFloor * 0.96 + rms * 0.04;
        loudAccumMs = Math.max(0, loudAccumMs - frameMs * 0.7);
      } else {
        loudAccumMs += frameMs;
      }

      preRoll.push(downsampled);
      if (preRoll.length > maxPreRollChunks) preRoll.shift();

      if (loudAccumMs >= 60) {
        inSpeech = true;
        speechStartAt = now - loudAccumMs;
        lastLoudAt = now;
        speechChunks = [...preRoll];
        lastLoudChunkIdx = speechChunks.length - 1;
        preRoll = [];
        onSpeechState?.(true);
      }
    } else {
      speechChunks.push(downsampled);
      if (isLoud) {
        lastLoudAt = now;
        lastLoudChunkIdx = speechChunks.length - 1;
      }

      const silenceMs = now - lastLoudAt;
      const elapsedMs = now - speechStartAt;

      if (silenceMs >= endSilenceMs || elapsedMs >= maxUtteranceMs) {
        flushUtterance(now);
      }
    }
  };

  return {
    pause: () => {
      paused = true;
      resetSpeechState();
    },
    resume: () => {
      paused = false;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    },
    isPaused: () => paused,
    destroy: () => {
      destroyed = true;
      paused = true;
      try {
        processor.disconnect();
        source.disconnect();
        silentGain.disconnect();
      } catch {
        // ignore
      }
      if (ownsCtx) {
        try {
          void ctx.close();
        } catch {
          // ignore
        }
      }
    },
  };
}
