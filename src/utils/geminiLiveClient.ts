import {
  ActivityHandling,
  Behavior,
  EndSensitivity,
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  StartSensitivity,
  ThinkingLevel,
  Type,
} from '@google/genai';
import { FocusArea } from '../types';
import { extractRequestedPartIndex, resolveRecitationQueue } from '../data/fullSutras';
import { findRelevantScripturePassages } from './scriptureMatcher';

export const MISSING_GEMINI_KEY_ERROR = 'MISSING_GEMINI_KEY';
export const QUOTA_EXHAUSTED_ERROR = 'QUOTA_EXHAUSTED';

export interface GeminiLiveMonkOptions {
  /** Prebuilt Gemini neural voice name — strictly male 'Charon' (from Chinesestudy's Thầy Trần). */
  voiceName?: string;
  systemInstruction: string;
  initialGreetingPrompt?: string;
  focusArea?: FocusArea;
  clientApiKey?: string;
  playbackCtx: AudioContext;
  inputCtx?: AudioContext | null;
  micStream: MediaStream;
  onStatus: (status: 'connecting' | 'live' | 'closed' | 'error') => void;
  onUserTranscript: (chunk: string, final?: boolean) => void;
  onAiTranscript: (chunk: string, final?: boolean) => void;
  onAiSpeaking: (speaking: boolean) => void;
  onUserLevel: (level: number) => void;
  onError?: (err: string) => void;
  /** Optional handle from a previous session's sessionResumptionUpdate for seamless reconnect. */
  resumeHandle?: string | null;
  /** Called whenever the server provides a fresh resumable handle. */
  onSessionResumptionHandle?: (handle: string, resumable: boolean) => void;
  /** Called whenever the server signals the model turn finished completely. */
  onTurnComplete?: () => void;
  /** Called whenever the user or barge-in interrupted the current model turn. */
  onInterrupted?: () => void;
  /** Called when search_scriptures is invoked during a turn so the client can start the full multi-part sutra queue once without duplicate reads. */
  onToolRecitationTrigger?: (query: string) => boolean;
  /** Called when the server signals it will close the WebSocket soon (goAway). */
  onGoAway?: (timeLeft?: string) => void;
}

export interface GeminiLiveMonkController {
  sendText: (text: string) => void;
  setMuted: (muted: boolean) => void;
  setRecitationMode: (active: boolean) => void;
  interruptPlayback: () => void;
  close: () => void;
}

/**
 * Ported from Chinesestudy/src/lib/geminiLiveClient.ts:
 * Stateful phase-continuous resampler to 16kHz Int16 PCM eliminating phase jumps/clicks
 * between frames on 44.1kHz mobile microphones.
 */
function createContinuousPcm16Resampler(targetRate = 16000) {
  let cursor = 0;
  let dcMean = 0;

  return (input: Float32Array, inputRate: number): string => {
    if (input.length === 0) return '';
    let frameSum = 0;
    for (let i = 0; i < input.length; i++) frameSum += input[i];
    dcMean = dcMean * 0.96 + (frameSum / input.length) * 0.04;

    let out: Int16Array;

    if (inputRate === targetRate) {
      out = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i] - dcMean));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
    } else {
      const ratio = inputRate / targetRate;
      const halfWin = Math.max(0.5, ratio * 0.5);
      const samples: number[] = [];
      let pos = cursor;

      while (pos < input.length) {
        const lo = Math.max(0, Math.floor(pos - halfWin));
        const hi = Math.min(input.length - 1, Math.ceil(pos + halfWin));
        let acc = 0;
        let wSum = 0;
        for (let j = lo; j <= hi; j++) {
          const dist = Math.abs(j - pos);
          const w = Math.max(0, 1 - dist / (halfWin + 0.5));
          if (w > 0) {
            acc += (input[j] - dcMean) * w;
            wSum += w;
          }
        }
        const val =
          wSum > 0
            ? acc / wSum
            : input[Math.min(input.length - 1, Math.max(0, Math.floor(pos)))] - dcMean;
        samples.push(val);
        pos += ratio;
      }

      cursor = pos - input.length;

      out = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
    }

    const bytes = new Uint8Array(out.buffer);
    let binary = '';
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode(...bytes.subarray(i, i + step));
    }
    return btoa(binary);
  };
}

function decodeBase64Pcm24(
  base64: string,
  ctx: AudioContext,
  sampleRate = 24000
): AudioBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
  const channel = audioBuffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    channel[i] = view.getInt16(i * 2, true) / 32768;
  }
  return audioBuffer;
}

/**
 * Connects directly from browser to Gemini Live WebSocket via short-lived ephemeral token
 * minted at /api/ai/live-token (exact architecture from Chinesestudy's Thầy Trần voice teacher).
 * Streams 16kHz PCM mic audio continuously, plays 24kHz genuine neural male voice (Charon),
 * and supports instant native + client-side barge-in interruption.
 */
export async function connectGeminiLiveMonkSession(
  opts: GeminiLiveMonkOptions
): Promise<GeminiLiveMonkController> {
  const {
    voiceName = 'Charon',
    systemInstruction,
    initialGreetingPrompt,
    focusArea = 'all',
    clientApiKey = '',
    playbackCtx,
    inputCtx: externalInputCtx,
    micStream,
    onStatus,
    onUserTranscript,
    onAiTranscript,
    onAiSpeaking,
    onUserLevel,
    onError,
    resumeHandle,
    onSessionResumptionHandle,
    onTurnComplete,
    onInterrupted,
    onToolRecitationTrigger,
    onGoAway,
  } = opts;

  let userDraftDirty = false;

  const resampleTo16k = createContinuousPcm16Resampler(16000);
  onStatus('connecting');

  // 1. Mint short-lived ephemeral token (8s timeout)
  const tokenAbort = new AbortController();
  const tokenTimer = window.setTimeout(() => tokenAbort.abort(), 8000);
  let tokenRes: Response;
  try {
    tokenRes = await fetch('/api/ai/live-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        voiceName,
        systemInstruction,
        ...(clientApiKey ? { clientApiKey } : {}),
      }),
      signal: tokenAbort.signal,
    });
  } finally {
    window.clearTimeout(tokenTimer);
  }

  const tokenData = (await tokenRes.json()) as {
    token?: string | null;
    model?: string;
    apiVersion?: string;
    missingKey?: boolean;
    error?: string;
  };

  if (tokenData.missingKey) {
    throw new Error(MISSING_GEMINI_KEY_ERROR);
  }
  const tokenErrText = String(tokenData.error || '');
  if (tokenRes.status === 429 || /429|resource_exhausted|quota|giới hạn/i.test(tokenErrText)) {
    throw new Error(QUOTA_EXHAUSTED_ERROR);
  }
  if (!tokenRes.ok || !tokenData.token) {
    throw new Error(tokenErrText || 'LIVE_TOKEN_FAILED');
  }

  const modelCandidates = Array.from(
    new Set([tokenData.model || 'gemini-4-live', 'gemini-live-1', 'gemini-3.8-live'])
  );
  const apiVersion = tokenData.apiVersion || 'v1beta';

  let closed = false;
  let muted = false;
  let recitationMode = false;
  let nextStartTime = playbackCtx.currentTime;
  const activeSources = new Set<AudioBufferSourceNode>();
  let speakingEndTimer: number | null = null;
  let isAiSpeakingActive = false;
  let aiStartedSpeakingAt = 0;
  let aiStoppedSpeakingAt = 0;
  let suppressAiAudioUntilTurnEnd = false;
  let suppressSafetyTimer: number | null = null;
  let bargeInHotFrames = 0;
  let noiseFloor = 0.004;
  let workletFramesReceived = 0;
  let workletWatchdog: number | null = null;
  let inputCtx: AudioContext | null = null;
  let ownsInputCtx = false;
  let workletNode: AudioWorkletNode | null = null;
  let workletBlobUrl: string | null = null;
  let processor: ScriptProcessorNode | null = null;
  let micSource: MediaStreamAudioSourceNode | null = null;
  let silentGain: GainNode | null = null;
  let sessionRef: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;

  const clearSpeakingEndTimer = () => {
    if (speakingEndTimer !== null) {
      window.clearTimeout(speakingEndTimer);
      speakingEndTimer = null;
    }
  };

  const setAiSpeaking = (speaking: boolean) => {
    if (speaking) {
      clearSpeakingEndTimer();
      aiStoppedSpeakingAt = 0;
      if (!isAiSpeakingActive) {
        aiStartedSpeakingAt = performance.now();
      }
    }
    if (isAiSpeakingActive === speaking) return;
    isAiSpeakingActive = speaking;
    if (!speaking) {
      bargeInHotFrames = 0;
      aiStoppedSpeakingAt = performance.now();
    }
    onAiSpeaking(speaking);
  };

  const clearSuppressTimer = () => {
    if (suppressSafetyTimer) {
      window.clearTimeout(suppressSafetyTimer);
      suppressSafetyTimer = null;
    }
  };

  const releaseSuppression = () => {
    suppressAiAudioUntilTurnEnd = false;
    clearSuppressTimer();
  };

  const stopQueuedAudio = () => {
    for (const src of activeSources) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    activeSources.clear();
    nextStartTime = playbackCtx.currentTime;
    clearSpeakingEndTimer();
    setAiSpeaking(false);
  };

  const interruptAndSuppress = () => {
    stopQueuedAudio();
    suppressAiAudioUntilTurnEnd = true;
    clearSuppressTimer();
    suppressSafetyTimer = window.setTimeout(() => {
      suppressAiAudioUntilTurnEnd = false;
      suppressSafetyTimer = null;
    }, 1200);
    onAiTranscript('', true);
  };

  const cleanupMic = () => {
    if (workletWatchdog) {
      window.clearTimeout(workletWatchdog);
      workletWatchdog = null;
    }
    try {
      workletNode?.port.close();
      workletNode?.disconnect();
      processor?.disconnect();
      micSource?.disconnect();
      silentGain?.disconnect();
    } catch {
      // ignore
    }
    if (workletBlobUrl) {
      URL.revokeObjectURL(workletBlobUrl);
      workletBlobUrl = null;
    }
    workletNode = null;
    processor = null;
    micSource = null;
    silentGain = null;
    if (inputCtx && ownsInputCtx) {
      inputCtx.onstatechange = null;
      try {
        void inputCtx.close();
      } catch {
        // ignore
      }
    }
    inputCtx = null;
    ownsInputCtx = false;
  };

  const handleMicChunk = (
    ch: Float32Array,
    sampleRate: number,
    session: Awaited<ReturnType<GoogleGenAI['live']['connect']>>
  ) => {
    if (closed || muted) {
      onUserLevel(0);
      bargeInHotFrames = 0;
      return;
    }
    let sum = 0;
    for (let i = 0; i < ch.length; i++) sum += ch[i] * ch[i];
    const rms = Math.sqrt(sum / ch.length);

    if (!isAiSpeakingActive && rms < Math.max(0.025, noiseFloor * 2.5)) {
      noiseFloor = noiseFloor * 0.94 + rms * 0.06;
    }

    onUserLevel(Math.min(1, rms * 14));

    // Adaptive client-side barge-in: resists loud phone speaker echo, coughs, and room noise
    // while still cutting off cleanly on deliberate human speech.
    const bargeThreshold = recitationMode
      ? Math.max(0.085, Math.min(0.145, noiseFloor * 6.0))
      : Math.max(0.068, Math.min(0.135, noiseFloor * 5.0));
    const requiredFrames = recitationMode ? 10 : 8; // ~200ms in recitation, ~160ms in normal talk
    const graceMs = recitationMode ? 900 : 650;
    const inPostSpeechTail =
      !isAiSpeakingActive &&
      aiStoppedSpeakingAt > 0 &&
      performance.now() - aiStoppedSpeakingAt < 500;

    let allowStreamToServer = true;
    if (isAiSpeakingActive || inPostSpeechTail) {
      // Gate speaker echo & room reverb away from Gemini's server-side VAD in BOTH normal Q&A and recitation!
      // Deliberate human speech crossing bargeThreshold for requiredFrames immediately re-opens streaming and barges in.
      allowStreamToServer = false;
      const elapsedSinceStart = performance.now() - aiStartedSpeakingAt;
      if (!isAiSpeakingActive || elapsedSinceStart > graceMs) {
        if (rms > bargeThreshold) {
          bargeInHotFrames++;
          if (bargeInHotFrames >= requiredFrames) {
            bargeInHotFrames = 0;
            aiStoppedSpeakingAt = 0;
            allowStreamToServer = true;
            if (isAiSpeakingActive) interruptAndSuppress();
          }
        } else {
          bargeInHotFrames = Math.max(0, bargeInHotFrames - 1);
        }
      } else {
        bargeInHotFrames = 0;
      }
    } else {
      bargeInHotFrames = 0;
    }

    if (!allowStreamToServer) return;

    try {
      const b64 = resampleTo16k(ch, sampleRate);
      if (b64) {
        session.sendRealtimeInput({
          audio: { data: b64, mimeType: 'audio/pcm;rate=16000' },
        });
      }
    } catch {
      // socket closing
    }
  };

  const attachScriptProcessorFallback = (
    ctx: AudioContext,
    src: MediaStreamAudioSourceNode,
    gain: GainNode,
    session: Awaited<ReturnType<GoogleGenAI['live']['connect']>>
  ) => {
    if (closed || processor) return;
    try {
      processor = ctx.createScriptProcessor(1024, 1, 1);
      src.connect(processor);
      processor.connect(gain);
      processor.onaudioprocess = (e) => {
        handleMicChunk(e.inputBuffer.getChannelData(0), ctx.sampleRate, session);
      };
    } catch {
      // ignore
    }
  };

  const startMicStreaming = async (
    session: Awaited<ReturnType<GoogleGenAI['live']['connect']>>
  ) => {
    cleanupMic();
    workletFramesReceived = 0;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (externalInputCtx && externalInputCtx.state !== 'closed') {
      inputCtx = externalInputCtx;
      ownsInputCtx = false;
    } else if (playbackCtx && playbackCtx.state !== 'closed') {
      inputCtx = playbackCtx;
      ownsInputCtx = false;
    } else {
      inputCtx = new AudioCtx();
      ownsInputCtx = true;
    }

    if (ownsInputCtx) {
      inputCtx.onstatechange = () => {
        if (!closed && inputCtx && inputCtx.state !== 'closed' && inputCtx.state !== 'running') {
          void inputCtx.resume().catch(() => {});
        }
      };
    }
    if (inputCtx.state !== 'closed' && inputCtx.state !== 'running') {
      try {
        await Promise.race([
          inputCtx.resume(),
          new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
        ]);
      } catch {
        // continue gracefully
      }
    }

    const ctx = inputCtx;
    const src = ctx.createMediaStreamSource(micStream);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    micSource = src;
    silentGain = gain;

    let workletAttached = false;
    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        const workletCode = `
          class PcmCaptureProcessor extends AudioWorkletProcessor {
            constructor() {
              super();
              this._buf = [];
              this._size = 0;
              this._target = Math.max(256, Math.round(sampleRate * 0.02));
            }
            process(inputs) {
              const input = inputs[0]?.[0];
              if (!input) return true;
              this._buf.push(new Float32Array(input));
              this._size += input.length;
              if (this._size >= this._target) {
                const out = new Float32Array(this._size);
                let offset = 0;
                for (let i = 0; i < this._buf.length; i++) {
                  out.set(this._buf[i], offset);
                  offset += this._buf[i].length;
                }
                this.port.postMessage(out, [out.buffer]);
                this._buf = [];
                this._size = 0;
              }
              return true;
            }
          }
          registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
        `;
        workletBlobUrl = URL.createObjectURL(
          new Blob([workletCode], { type: 'application/javascript' })
        );
        await Promise.race([
          ctx.audioWorklet.addModule(workletBlobUrl),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('WORKLET_TIMEOUT')), 1200)
          ),
        ]);
        if (closed) return;
        const node = new AudioWorkletNode(ctx, 'pcm-capture-processor');
        node.port.onmessage = (ev: MessageEvent<Float32Array>) => {
          workletFramesReceived++;
          if (workletWatchdog) {
            window.clearTimeout(workletWatchdog);
            workletWatchdog = null;
          }
          if (ev.data) {
            handleMicChunk(ev.data, ctx.sampleRate, session);
          }
        };
        src.connect(node);
        node.connect(gain);
        workletNode = node;
        workletAttached = true;

        workletWatchdog = window.setTimeout(() => {
          workletWatchdog = null;
          if (!closed && workletFramesReceived === 0) {
            try {
              workletNode?.port.close();
              workletNode?.disconnect();
            } catch {
              // ignore
            }
            workletNode = null;
            attachScriptProcessorFallback(ctx, src, gain, session);
          }
        }, 450);
      } catch {
        // Fallback immediately below
      }
    }

    if (!workletAttached && !closed) {
      attachScriptProcessorFallback(ctx, src, gain, session);
    }
  };

  // Connect directly to Gemini Live WebSocket with short-lived ephemeral token
  const browserAi = new GoogleGenAI({
    apiKey: tokenData.token,
    httpOptions: { apiVersion },
  });

  let connectedSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
  let lastConnectErr: unknown = null;

  for (const model of modelCandidates) {
    if (closed) break;
    let openTimer: number | null = null;
    try {
      let opened = false;
      let setupDone = false;
      let rejectOpen: ((e: unknown) => void) | null = null;
      const openPromise = new Promise<void>((_, reject) => {
        rejectOpen = reject;
        openTimer = window.setTimeout(() => {
          if (!opened) reject(new Error('LIVE_OPEN_TIMEOUT'));
        }, 5500);
      });

      const sessPromise = browserAi.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MINIMAL,
          },
          realtimeInputConfig: {
            activityHandling: ActivityHandling.START_OF_ACTIVITY_INTERRUPTS,
            automaticActivityDetection: {
              startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_LOW,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_LOW,
              prefixPaddingMs: 320,
              silenceDurationMs: 550,
            },
          },
          inputAudioTranscription: {
            languageCodes: ['vi-VN'],
          },
          outputAudioTranscription: {
            languageCodes: ['vi-VN'],
          },
          contextWindowCompression: {
            slidingWindow: {},
          },
          sessionResumption: resumeHandle ? { handle: resumeHandle } : {},
          systemInstruction,
          tools: [
            {
              functionDeclarations: [
                {
                  name: 'search_scriptures',
                  behavior: Behavior.BLOCKING,
                  description:
                    'Tra cứu trích đoạn, điển tích và toàn văn bài kinh tụng trong 7 tủ sách (33 chương): Liễu Phàm Tứ Huấn, Du Tịnh Ý Công, Tịnh Độ & A Di Đà, Kinh Điển Phật Pháp, Kinh Tụng Hằng Ngày (Kinh Địa Tạng, Bát Nhã Tâm Kinh, Kinh Phổ Môn, Kinh Dược Sư, Vu Lan, Chú Đại Bi, Tán Phật A Di Đà, Sám Hối, Tam Quy, Ngũ Giới, Hồi Hướng), Lão Tử & Đạo Học (Đạo Đức Kinh 4 phần, Trang Tử, Liệt Tử, Thanh Tịnh Kinh, Cảm Ứng Thiên, Đệ Tử Quy), và Khổng Tử & Nho Học (Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh).',
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      query: {
                        type: Type.STRING,
                        description:
                          'Tên sách/bài kinh hoặc từ khóa tiếng Việt cần tra cứu/đọc nghe (vd: Kinh Địa Tạng, Bát Nhã Tâm Kinh, Kinh Phổ Môn, Luận Ngữ, Trung Dung, Đạo Đức Kinh, Tái ông thất mã)',
                      },
                    },
                    required: ['query'],
                  },
                },
              ],
            },
          ],
        },
        callbacks: {
          onopen: () => {
            opened = true;
            onStatus('live');
          },
          onmessage: (message: LiveServerMessage) => {
            if (closed) return;
            if (message.setupComplete) setupDone = true;

            // Track resumable handle & server goAway warning so long voice talks stay alive seamlessly
            const resumption = message.sessionResumptionUpdate;
            if (resumption?.resumable && resumption.newHandle) {
              onSessionResumptionHandle?.(resumption.newHandle, true);
            }
            if (message.goAway) {
              onGoAway?.(message.goAway.timeLeft);
            }

            const flushUserDraft = () => {
              if (userDraftDirty) {
                userDraftDirty = false;
                onUserTranscript('', true);
              }
            };

            // 1. Handle local 0ms scripture lookup tool (always reply so BLOCKING calls never stall)
            const toolCalls = message.toolCall?.functionCalls;
            if (toolCalls?.length && sessionRef) {
              flushUserDraft();
              const targetSession = sessionRef;
              void (async () => {
                const responses = await Promise.all(
                  toolCalls.map(async (fc) => {
                    try {
                      const args = (fc.args || {}) as { query?: string };
                      const q = String(args.query || '');
                      const qNorm = q
                        .toLowerCase()
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .replace(/đ/g, 'd');
                      const isBookCatalog =
                        /(sach|cuon|quyen|tu sach|danh muc|ke ten)/.test(qNorm) &&
                        /(dao|phat|kinh|app|ung dung|co gi|nhung|cac|khong tu|lao tu|nho)/.test(qNorm);

                      if (isBookCatalog) {
                        return {
                          id: fc.id,
                          name: fc.name,
                          response: {
                            found: 7,
                            summary:
                              'Ứng dụng có 7 tủ sách lớn gồm 33 chương kinh điển Phật – Đạo – Nho và kinh tụng hằng ngày.',
                            confuciusBooks: [
                              'Luận Ngữ (2 phần: Học nhi, Tam tỉnh, Kỷ sở bất dục, Quân tử, Sắc nan, Hòa vi quý)',
                              'Đại Học (Minh đức, Tân dân, Tu thân làm gốc)',
                              'Trung Dung (Trung hòa, Thành ý, Thận độc)',
                              'Mạnh Tử (Tính thiện, Tứ đoan, Nghịch cảnh rèn chí)',
                              'Kinh Dịch & Hiếu Kinh (Tự cường bất tức, Hậu đức tải vật, Đại hiếu)',
                            ],
                            taoistBooks: [
                              'Đạo Đức Kinh (Lão Tử — 4 phần: Thượng thiện nhược thủy, Vô vi, Tri túc, Nhu nhược, Tự thắng, Tam Bảo, Đường ngàn dặm, Tín ngôn)',
                              'Nam Hoa Kinh (Trang Tử): Tiêu Dao Du & Tâm Như Gương',
                              'Liệt Tử (Ngu Công dời núi, Tái ông thất mã) & Thái Thượng Thanh Tịnh Kinh',
                              'Thái Thượng Cảm Ứng Thiên & Đệ Tử Quy',
                            ],
                            dailySutras: [
                              'Kinh Địa Tạng Bổn Nguyện (trọn bộ 13 phẩm)',
                              'Bát Nhã Ba La Mật Đa Tâm Kinh (trọn bản Hán Việt & dịch nghĩa)',
                              'Kinh Phổ Môn (Quán Thế Âm Bồ Tát — 5 phần)',
                              'Kinh Dược Sư (4 phần) & Kinh Vu Lan Báo Hiếu (4 phần)',
                              'Mười Tâm Đại Bi (Chú Đại Bi) & Kệ Tán Phật A Di Đà (3 phần)',
                              'Bài Sám Hối, Tam Quy Y, Ngũ Giới & Kệ Hồi Hướng (4 phần)',
                            ],
                            buddhistBooks: [
                              'Liễu Phàm Tứ Huấn (4 chương)',
                              'Du Tịnh Ý Công Ngộ Táo Thần Ký (1 chương)',
                              'A Di Đà & Tịnh Độ (3 chương — có trọn bản Kinh A Di Đà 5 phần)',
                              'Kinh Điển Phật Pháp (6 chương)',
                            ],
                          },
                        };
                      }

                      const parsedPartIdx = extractRequestedPartIndex(q);
                      const wantsRecitation =
                        parsedPartIdx !== null ||
                        /(doc|tung|dia tang|tam kinh|pho mon|duoc su|vu lan|dai bi|sam hoi|tam quy|hoi huong|tan phat|a di da|tron bo|het bo|doc tiep|chuong moi|phan moi|pham moi|chuong tiep|phan tiep|pham tiep|tai lieu|tat ca sach|toan bo|tu dau den cuoi|het sach|chuong truoc|pham truoc|phan truoc|quay lai|doc lai)/.test(
                          qNorm
                        );

                      if (wantsRecitation && onToolRecitationTrigger?.(q)) {
                        return {
                          id: fc.id,
                          name: fc.name,
                          response: {
                            handledByFullSutraPlayer: true,
                            note: 'Hệ thống đang tự mở ĐÚNG phần/chương mới yêu cầu từ trình đọc trọn bộ. TUYỆT ĐỐI KHÔNG tự đọc lại phần cũ hay Phẩm 1; hãy giữ im lặng chờ hệ thống gửi nội dung mới ngay sau đây.',
                          },
                        };
                      }

                      // When asking for a specific full-sutra chapter (e.g. Kinh Địa Tạng phẩm thứ 2, 3...),
                      // return the EXACT chapter(s) from the full lazy-loaded sutra edition instead of Phẩm 1!
                      if (
                        parsedPartIdx !== null ||
                        /(dia tang|pho mon|a di da|duoc su|vu lan|tam kinh|dai bi|sam hoi)/.test(qNorm)
                      ) {
                        const queue = await resolveRecitationQueue(q, focusArea);
                        if (queue) {
                          const startIdx = parsedPartIdx !== null ? Math.min(parsedPartIdx, queue.parts.length - 1) : queue.startIndex;
                          const slice = queue.parts.slice(startIdx, startIdx + 2).map((p) => ({
                            book: queue.title,
                            chapter: `${p.index}/${queue.parts.length}: ${p.title}`,
                            heading: p.title,
                            fullText: p.content.slice(0, 3600),
                            totalParts: queue.parts.length,
                          }));
                          return {
                            id: fc.id,
                            name: fc.name,
                            response: {
                              found: slice.length,
                              note: `Trả về đúng từ phần ${startIdx + 1}/${queue.parts.length} của ${queue.title}. Hãy đọc nguyên văn phần được trả về, KHÔNG quay lại Phẩm 1.`,
                              passages: slice,
                            },
                          };
                        }
                      }

                      const matches = findRelevantScripturePassages(q, undefined, wantsRecitation ? 'all' : focusArea)
                        .slice(0, wantsRecitation ? 4 : 3)
                        .map((m) => ({
                          book: m.bookTitle,
                          chapter: m.chapterTitle,
                          heading: m.sectionHeading,
                          fullText: wantsRecitation ? m.content.slice(0, 3600) : m.content.slice(0, 420),
                          quote: m.quote || '',
                          lesson: m.practicalLesson,
                          story: m.originalStory ? m.originalStory.slice(0, 260) : '',
                        }));
                      return {
                        id: fc.id,
                        name: fc.name,
                        response: {
                          found: matches.length,
                          note: wantsRecitation
                            ? 'Hãy đọc nguyên văn chậm rãi, không tóm tắt hay rút ngắn.'
                            : undefined,
                          passages: matches,
                        },
                      };
                    } catch {
                      return {
                        id: fc.id,
                        name: fc.name,
                        response: { found: 0, passages: [] },
                      };
                    }
                  })
                );
                if (closed || !sessionRef) return;
                try {
                  targetSession.sendToolResponse({ functionResponses: responses });
                } catch {
                  // ignore
                }
              })();
            }

            // 2. Live transcripts & 24kHz PCM neural male audio chunks
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              releaseSuppression();
              userDraftDirty = true;
              onUserTranscript(content.inputTranscription.text, false);
            }
            if (content?.outputTranscription?.text && !suppressAiAudioUntilTurnEnd) {
              flushUserDraft();
              onAiTranscript(content.outputTranscription.text, false);
            }

            const parts = content?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                if (suppressAiAudioUntilTurnEnd) continue;
                flushUserDraft();
                if (playbackCtx.state !== 'closed' && playbackCtx.state !== 'running') {
                  void playbackCtx.resume().catch(() => {});
                }
                clearSpeakingEndTimer();
                const rateMatch = (part.inlineData.mimeType || '').match(/rate=(\d+)/i);
                const pcmRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
                const buf = decodeBase64Pcm24(part.inlineData.data, playbackCtx, pcmRate);
                const src = playbackCtx.createBufferSource();
                src.buffer = buf;
                src.connect(playbackCtx.destination);
                const now = playbackCtx.currentTime;
                const startAt =
                  activeSources.size === 0
                    ? Math.max(now + 0.16, nextStartTime)
                    : nextStartTime < now + 0.01
                    ? now + 0.08
                    : nextStartTime;
                src.start(startAt);
                nextStartTime = startAt + buf.duration;
                activeSources.add(src);
                setAiSpeaking(true);

                src.onended = () => {
                  activeSources.delete(src);
                  if (activeSources.size === 0) {
                    clearSpeakingEndTimer();
                    speakingEndTimer = window.setTimeout(() => {
                      speakingEndTimer = null;
                      if (!closed && activeSources.size === 0) {
                        setAiSpeaking(false);
                      }
                    }, 420);
                  }
                };
              }
            }

            if (content?.interrupted) {
              stopQueuedAudio();
              releaseSuppression();
              onAiTranscript('', true);
              onInterrupted?.();
            }
            if (content?.turnComplete) {
              releaseSuppression();
              flushUserDraft();
              onAiTranscript('', true);
              onTurnComplete?.();
            }
          },
          onerror: (err: unknown) => {
            const rawErr = err instanceof Error ? err.message : String((err as { message?: unknown })?.message || err || '');
            const isQuotaErr = /429|resource_exhausted|quota|rate limit|giới hạn/i.test(rawErr);
            if (!opened) {
              rejectOpen?.(isQuotaErr ? new Error(QUOTA_EXHAUSTED_ERROR) : err);
              return;
            }
            onError?.(isQuotaErr ? QUOTA_EXHAUSTED_ERROR : 'Kết nối thoại trực tiếp bị gián đoạn.');
            onStatus('error');
          },
          onclose: (ev?: unknown) => {
            const closeCode = (ev as { code?: number } | undefined)?.code;
            const closeReason = String((ev as { reason?: string } | undefined)?.reason || '');
            const isQuotaClose =
              closeCode === 1008 || /429|resource_exhausted|quota|rate limit/i.test(closeReason);
            if (!opened) {
              rejectOpen?.(new Error(isQuotaClose ? QUOTA_EXHAUSTED_ERROR : 'LIVE_CLOSED_BEFORE_OPEN'));
              return;
            }
            if (!closed) {
              closed = true;
              if (isQuotaClose) {
                onError?.(QUOTA_EXHAUSTED_ERROR);
              }
              releaseSuppression();
              stopQueuedAudio();
              cleanupMic();
              sessionRef = null;
              onStatus('closed');
            }
          },
        },
      });

      const sess = await Promise.race([
        sessPromise,
        openPromise.then(() => {
          throw new Error('LIVE_OPEN_FAILED');
        }),
      ]);
      if (openTimer) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }

      if (!opened && !setupDone) {
        await Promise.race([
          openPromise.catch((e) => {
            throw e;
          }),
          new Promise<void>((resolve) => {
            const check = () => {
              if (opened || setupDone) resolve();
              else window.setTimeout(check, 40);
            };
            check();
          }),
        ]);
      }

      connectedSession = sess;
      sessionRef = sess;
      break;
    } catch (err) {
      if (openTimer) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }
      lastConnectErr = err;
    }
  }

  if (!connectedSession) {
    cleanupMic();
    throw lastConnectErr instanceof Error
      ? lastConnectErr
      : new Error('Không thể kết nối Gemini Live trực tiếp.');
  }

  await startMicStreaming(connectedSession);
  if (initialGreetingPrompt) {
    try {
      connectedSession.sendRealtimeInput({ text: initialGreetingPrompt });
    } catch {
      // ignore
    }
  }

  return {
    sendText: (text: string) => {
      if (closed || !sessionRef) return;
      stopQueuedAudio();
      releaseSuppression();
      try {
        sessionRef.sendClientContent({
          turns: [{ role: 'user', parts: [{ text }] }],
          turnComplete: true,
        });
      } catch {
        try {
          sessionRef.sendRealtimeInput({ text });
        } catch {
          // ignore
        }
      }
    },
    setMuted: (nextMuted: boolean) => {
      muted = nextMuted;
      if (muted) onUserLevel(0);
    },
    setRecitationMode: (active: boolean) => {
      recitationMode = active;
      bargeInHotFrames = 0;
    },
    interruptPlayback: () => {
      interruptAndSuppress();
    },
    close: () => {
      closed = true;
      releaseSuppression();
      stopQueuedAudio();
      cleanupMic();
      try {
        sessionRef?.close();
      } catch {
        // ignore
      }
      sessionRef = null;
      onStatus('closed');
    },
  };
}
