// Master Buddhist Dharma Speech Synthesizer & Clear Male Voice DSP
// Single clean, natural, easy-to-hear Vietnamese MALE voice:
// - Uses native Vietnamese male browser voice when available (e.g., Microsoft NamMinh on Edge).
// - Otherwise uses /api/tts MP3 with high-accuracy WSOLA pitch/formant shift (step=1, 32ms window)
//   and clarity-focused monastic EQ (zero reverb mud, crisp Vietnamese diction).
// - Falls back cleanly to chunked browser SpeechSynthesis with clear male pitch.

let activeSource: AudioBufferSourceNode | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeAbortController: AbortController | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let playbackGeneration = 0;

function getAudioContext(): AudioContext {
  if (!activeAudioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    activeAudioCtx = new AudioContextClass();
  }
  if (activeAudioCtx.state === 'suspended') {
    activeAudioCtx.resume().catch(() => {});
  }
  return activeAudioCtx;
}

/**
 * Unlocks Web Audio & SpeechSynthesis inside a direct user click/tap gesture.
 */
export function unlockSpeechAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    getAudioContext();
  } catch {
    // AudioContext may not exist in restricted environments
  }
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
    } catch {
      // Ignore
    }
  }
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
      resolve(voices);
      return;
    }

    const onVoices = () => {
      const updated = window.speechSynthesis.getVoices();
      cachedVoices = updated;
      resolve(updated);
    };
    window.speechSynthesis.onvoiceschanged = onVoices;

    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 350);
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
}

const KNOWN_FEMALE_VOICE_HINTS = ['hoaimy', 'hoai my', 'linh', 'mai', 'female', 'nu ', 'nữ', 'woman'];
const KNOWN_MALE_VOICE_HINTS = ['namminh', 'nam minh', 'nam', 'male', 'minh', 'man', 'tuan', 'tuấn', 'hung', 'hùng', 'an '];

/**
 * Finds best available Vietnamese voice on client, strictly prioritizing MALE voices.
 */
export async function getVietnameseMaleVoice(): Promise<{
  voice: SpeechSynthesisVoice | null;
  isNativeMale: boolean;
}> {
  const voices = cachedVoices.length > 0 ? cachedVoices : await loadVoices();
  const viVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('vi') || v.lang.toUpperCase().includes('VN')
  );

  if (viVoices.length === 0) return { voice: null, isNativeMale: false };

  const explicitMale = viVoices.find((v) => {
    const n = v.name.toLowerCase();
    return KNOWN_MALE_VOICE_HINTS.some((h) => n.includes(h)) && !KNOWN_FEMALE_VOICE_HINTS.some((f) => n.includes(f));
  });
  if (explicitMale) {
    return { voice: explicitMale, isNativeMale: true };
  }

  const neutral = viVoices.find((v) => {
    const n = v.name.toLowerCase();
    return !KNOWN_FEMALE_VOICE_HINTS.some((f) => n.includes(f));
  });

  return { voice: neutral || viVoices[0], isNativeMale: false };
}

/**
 * Prepares discourse text with calm natural pauses and clean pronunciation.
 */
export function prepareBuddhistDiscourseText(text: string): string {
  return (text || '')
    .replace(/\(Trích:[^)]*\)/gi, '')
    .replace(/\*\(Trích:[^)]*\)\*/gi, '')
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/->|→/g, ', ')
    .replace(/"\s*\./g, '."')
    .replace(/\bHT\b/g, 'Hòa Thượng')
    .replace(/\bĐs\b/g, 'Đại Sư')
    .replace(/\bvs\b/g, 'và')
    .replace(/:\s*/g, '. ')
    .replace(/\n\n+/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s+\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a concise spoken text for essay messages when read aloud.
 */
export function buildSpokenSummary(markdownText: string, maxChars = 520): string {
  const cleaned = prepareBuddhistDiscourseText(markdownText);
  if (cleaned.length <= maxChars) return cleaned;

  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) || [cleaned];
  let out = '';
  for (const s of sentences) {
    const next = (out ? `${out} ` : '') + s.trim();
    if (next.length > maxChars && out.length > 120) {
      break;
    }
    out = next;
  }
  return out.trim() || cleaned.slice(0, maxChars).trim();
}

function splitIntoSpeechChunks(text: string, maxLen = 175): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const rawS of sentences) {
    const s = rawS.trim();
    if (!s) continue;
    if ((current + ' ' + s).trim().length > maxLen) {
      if (current.trim()) chunks.push(current.trim());
      if (s.length > maxLen) {
        const subParts = s.split(/,\s*/);
        let sub = '';
        for (const p of subParts) {
          if ((sub + ', ' + p).length > maxLen && sub.trim()) {
            chunks.push(sub.trim());
            sub = p;
          } else {
            sub = sub ? `${sub}, ${p}` : p;
          }
        }
        current = sub;
      } else {
        current = s;
      }
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

/**
 * Phase-coherent WSOLA time-stretcher (mono Float32Array).
 * Full-resolution correlation (step=1) with 32ms Hann window keeps Vietnamese tones crisp.
 * Stretching by (pitchFactor / targetTempo) and playing at `pitchFactor` shifts both
 * F0 and vocal-tract formants cleanly into a clear natural male register at human speed.
 */
export function wsolaTimeStretch(
  input: Float32Array,
  sampleRate: number,
  stretchFactor: number
): Float32Array {
  if (!input.length || Math.abs(stretchFactor - 1) < 0.02) {
    return input;
  }

  const winSize = Math.max(256, Math.round(sampleRate * 0.032)); // 32ms Hann window for crisp diction
  const synHop = Math.max(128, Math.round(winSize / 2)); // 50% overlap -> smooth unity sum
  const searchRadius = Math.max(64, Math.round(sampleRate * 0.01)); // ±10ms phase-alignment window

  if (input.length <= winSize + searchRadius) {
    return input;
  }

  const outLength = Math.max(winSize, Math.round(input.length * stretchFactor));
  const output = new Float32Array(outLength + winSize);
  const norm = new Float32Array(outLength + winSize);

  const hann = new Float32Array(winSize);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winSize));
  }

  for (let i = 0; i < winSize; i++) {
    output[i] = input[i] * hann[i];
    norm[i] = hann[i];
  }

  let prevInPos = 0;
  let outPos = synHop;
  const compareLen = synHop;

  while (outPos + winSize < output.length) {
    const targetInPos = Math.round(outPos / stretchFactor);
    if (targetInPos + winSize >= input.length) break;

    const refPos = prevInPos + synHop;
    let bestInPos = targetInPos;

    if (refPos + compareLen < input.length) {
      const start = Math.max(0, targetInPos - searchRadius);
      const end = Math.min(input.length - winSize, targetInPos + searchRadius);

      let bestScore = -Infinity;
      for (let cand = start; cand <= end; cand++) {
        let dot = 0;
        let energyRef = 0;
        let energyCand = 0;
        for (let i = 0; i < compareLen; i++) {
          const r = input[refPos + i];
          const c = input[cand + i];
          dot += r * c;
          energyRef += r * r;
          energyCand += c * c;
        }
        const denom = Math.sqrt(energyRef * energyCand) + 1e-8;
        const score = dot / denom;
        if (score > bestScore) {
          bestScore = score;
          bestInPos = cand;
        }
      }
    }

    for (let i = 0; i < winSize; i++) {
      const w = hann[i];
      output[outPos + i] += input[bestInPos + i] * w;
      norm[outPos + i] += w;
    }

    prevInPos = bestInPos;
    outPos += synHop;
  }

  const finalLen = Math.min(outLength, outPos + synHop);
  const result = new Float32Array(finalLen);
  for (let i = 0; i < finalLen; i++) {
    result[i] = norm[i] > 1e-5 ? output[i] / norm[i] : output[i];
  }
  return result;
}

/**
 * Plays audio stream using ONE clear, natural, easy-to-hear male voice profile (dry signal, zero muddy reverb).
 */
async function playAudioBufferAsClearMale(
  arrayBuffer: ArrayBuffer,
  generation: number,
  isFemaleSource: boolean,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> {
  try {
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(arrayBuffer);

    if (generation !== playbackGeneration) return;

    // Clear, unmistakable adult male register without heaviness or metallic artifacts
    const pitchFactor = isFemaleSource ? 0.68 : 0.97; // ~-6.7 semitones for female TTS -> crisp natural male
    const targetTempo = isFemaleSource ? 0.97 : 0.96; // Easy-to-follow human conversational pace
    const stretchFactor = pitchFactor / targetTempo;

    const monoIn = decoded.getChannelData(0);
    const stretched = wsolaTimeStretch(monoIn, decoded.sampleRate, stretchFactor);

    const outBuffer = ctx.createBuffer(1, stretched.length, decoded.sampleRate);
    outBuffer.getChannelData(0).set(stretched);

    const source = ctx.createBufferSource();
    source.buffer = outBuffer;
    source.playbackRate.value = pitchFactor;

    // Clean vocal-clarity EQ (easy to hear on phone & laptop speakers)
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(85, ctx.currentTime);

    const chestWarmth = ctx.createBiquadFilter();
    chestWarmth.type = 'lowshelf';
    chestWarmth.frequency.setValueAtTime(150, ctx.currentTime);
    chestWarmth.gain.setValueAtTime(isFemaleSource ? 2.5 : 1.5, ctx.currentTime);

    const mudCut = ctx.createBiquadFilter();
    mudCut.type = 'peaking';
    mudCut.frequency.setValueAtTime(380, ctx.currentTime);
    mudCut.Q.setValueAtTime(1.1, ctx.currentTime);
    mudCut.gain.setValueAtTime(-2.5, ctx.currentTime);

    const clarityBoost = ctx.createBiquadFilter();
    clarityBoost.type = 'peaking';
    clarityBoost.frequency.setValueAtTime(2600, ctx.currentTime);
    clarityBoost.Q.setValueAtTime(1.0, ctx.currentTime);
    clarityBoost.gain.setValueAtTime(3.6, ctx.currentTime);

    const airShelf = ctx.createBiquadFilter();
    airShelf.type = 'highshelf';
    airShelf.frequency.setValueAtTime(4800, ctx.currentTime);
    airShelf.gain.setValueAtTime(0.6, ctx.currentTime);

    // Subtle peak compressor so quiet & loud syllables stay evenly audible
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-20, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3.5, ctx.currentTime);
    compressor.attack.setValueAtTime(0.006, ctx.currentTime);
    compressor.release.setValueAtTime(0.14, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1.18, ctx.currentTime);

    source.connect(highpass);
    highpass.connect(chestWarmth);
    chestWarmth.connect(mudCut);
    mudCut.connect(clarityBoost);
    clarityBoost.connect(airShelf);
    airShelf.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    source.onended = () => {
      if (activeSource === source) activeSource = null;
      if (generation === playbackGeneration) {
        onEnd?.();
      }
    };

    activeSource = source;
    onStart?.();
    source.start(0);
  } catch {
    if (generation === playbackGeneration) {
      onError?.();
    }
  }
}

export interface SpeakOptions {
  /** If true, generates a concise spoken excerpt (for essay text). */
  conversational?: boolean;
  /** Skip markdown summarization when text is already written as natural spoken dialogue. */
  alreadySpoken?: boolean;
  /** Maximum characters to speak. */
  maxChars?: number;
}

/**
 * Main Speech Function: Always speaks in ONE clear, natural, easy-to-hear Vietnamese male voice.
 */
export async function speakBuddhistMaster(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void,
  options?: SpeakOptions
): Promise<void> {
  stopSpeaking();
  const generation = playbackGeneration;

  const preparedText = options?.alreadySpoken
    ? (text || '').replace(/\s+/g, ' ').trim()
    : options?.conversational
    ? buildSpokenSummary(text, options.maxChars ?? 520)
    : prepareBuddhistDiscourseText(text);

  if (!preparedText) {
    onEnd?.();
    return;
  }

  // 1. Prefer genuine native Vietnamese male voice directly if the browser provides one (e.g. Edge NamMinh)
  const native = await getVietnameseMaleVoice();
  if (generation !== playbackGeneration) return;
  if (native.isNativeMale && native.voice) {
    fallbackLocalSpeech(preparedText, generation, onStart, onEnd, onError);
    return;
  }

  const ttsLimit = options?.maxChars ?? 680;

  // 2. Fetch /api/tts audio and apply crisp, natural male conversion
  try {
    const controller = new AbortController();
    activeAbortController = controller;
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text: preparedText.slice(0, ttsLimit) }),
    });
    clearTimeout(timeoutId);
    if (activeAbortController === controller) activeAbortController = null;

    if (generation !== playbackGeneration) return;

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (generation !== playbackGeneration) return;

      if (data?.audioUrl && typeof data.audioUrl === 'string' && data.audioUrl.includes(',')) {
        const isFemaleSource = data.voice !== 'vi-VN-NamMinhNeural' && data.sourceGender !== 'male';
        const base64 = data.audioUrl.split(',')[1];
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        await playAudioBufferAsClearMale(
          bytes.buffer,
          generation,
          isFemaleSource,
          onStart,
          onEnd,
          () => {
            if (generation === playbackGeneration) {
              fallbackLocalSpeech(preparedText, generation, onStart, onEnd, onError);
            }
          }
        );
        return;
      }
    }
  } catch {
    if (generation !== playbackGeneration) return;
  }

  if (generation !== playbackGeneration) return;

  // 3. Offline fallback: chunked browser SpeechSynthesis tuned to a clear male register
  fallbackLocalSpeech(preparedText, generation, onStart, onEnd, onError);
}

async function fallbackLocalSpeech(
  text: string,
  generation: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (generation === playbackGeneration) onError?.();
    return;
  }

  window.speechSynthesis.cancel();
  const { voice, isNativeMale } = await getVietnameseMaleVoice();
  if (generation !== playbackGeneration) return;

  const chunks = splitIntoSpeechChunks(text, 175);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  let index = 0;
  let started = false;

  const pitch = isNativeMale ? 0.94 : 0.68;
  const rate = isNativeMale ? 0.96 : 0.94;

  const speakNext = () => {
    if (generation !== playbackGeneration) return;
    if (index >= chunks.length) {
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index++]);
    utterance.lang = 'vi-VN';
    if (voice) utterance.voice = voice;
    utterance.pitch = pitch;
    utterance.rate = rate;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      if (!started && generation === playbackGeneration) {
        started = true;
        onStart?.();
      }
    };

    utterance.onend = () => {
      if (generation !== playbackGeneration) return;
      speakNext();
    };

    utterance.onerror = (ev) => {
      if (generation !== playbackGeneration) return;
      if (ev.error === 'canceled' || ev.error === 'interrupted') return;
      onError?.();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (generation === playbackGeneration) onError?.();
    }
  };

  speakNext();
}

export function stopSpeaking() {
  playbackGeneration += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {}
    activeAbortController = null;
  }

  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
    } catch {}
    activeSource = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}
