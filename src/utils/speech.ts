// Master Buddhist Dharma Speech Synthesizer & Male Monk DSP Processor
// Features:
// - Genuine WSOLA time-stretch + pitch/formant lowering to turn female TTS into a calm,
//   warm, natural Vietnamese MALE monk voice at human speaking pace (no slow-motion slur).
// - Presets: 'warm_male' (Thầy Trung Niên Trầm Ấm), 'deep_monk' (Lão Tăng Sâu Lắng),
//   and 'browser_male' (Ưu tiên giọng nam gốc của trình duyệt như Microsoft NamMinh).
// - Generation-token cancellation & chunked SpeechSynthesis fallback.

export type MonkVoicePreset = 'warm_male' | 'deep_monk' | 'browser_male';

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

  // 1. Explicit Vietnamese male voice (e.g. Microsoft NamMinh Online (Natural))
  const explicitMale = viVoices.find((v) => {
    const n = v.name.toLowerCase();
    return KNOWN_MALE_VOICE_HINTS.some((h) => n.includes(h)) && !KNOWN_FEMALE_VOICE_HINTS.some((f) => n.includes(f));
  });
  if (explicitMale) {
    return { voice: explicitMale, isNativeMale: true };
  }

  // 2. Any Vietnamese voice that isn't explicitly known female
  const neutral = viVoices.find((v) => {
    const n = v.name.toLowerCase();
    return !KNOWN_FEMALE_VOICE_HINTS.some((f) => n.includes(f));
  });

  return { voice: neutral || viVoices[0], isNativeMale: false };
}

/**
 * Checks whether the browser natively provides a real Vietnamese male voice (e.g., Edge NamMinh).
 */
export async function hasNativeVietnameseMaleVoice(): Promise<boolean> {
  const res = await getVietnameseMaleVoice();
  return res.isNativeMale;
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
 * Stretching by (pitchFactor / targetTempo) and then playing back at `pitchFactor`
 * lowers BOTH fundamental pitch (F0) AND vocal-tract formants together while keeping
 * Vietnamese speaking speed calm and natural — creating a genuine warm male monk voice.
 */
export function wsolaTimeStretch(
  input: Float32Array,
  sampleRate: number,
  stretchFactor: number
): Float32Array {
  if (!input.length || Math.abs(stretchFactor - 1) < 0.02) {
    return input;
  }

  const winSize = Math.max(256, Math.round(sampleRate * 0.036)); // ~36ms Hann window
  const synHop = Math.max(128, Math.round(winSize / 2)); // 50% overlap -> smooth unity sum
  const searchRadius = Math.max(64, Math.round(sampleRate * 0.012)); // ±12ms correlation search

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

  // Copy initial window
  for (let i = 0; i < winSize; i++) {
    output[i] = input[i] * hann[i];
    norm[i] = hann[i];
  }

  let prevInPos = 0;
  let outPos = synHop;
  const compareLen = synHop;
  const step = 2; // Subsample correlation by 2x for super-fast mobile processing

  while (outPos + winSize < output.length) {
    const targetInPos = Math.round(outPos / stretchFactor);
    if (targetInPos + winSize >= input.length) break;

    // Natural continuation of previous frame to match phase
    const refPos = prevInPos + synHop;
    let bestInPos = targetInPos;

    if (refPos + compareLen < input.length) {
      const start = Math.max(0, targetInPos - searchRadius);
      const end = Math.min(input.length - winSize, targetInPos + searchRadius);

      let bestScore = -Infinity;
      for (let cand = start; cand <= end; cand += step) {
        let dot = 0;
        let energyRef = 0;
        let energyCand = 0;
        for (let i = 0; i < compareLen; i += step) {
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

function getPresetParams(preset: MonkVoicePreset, isFemaleSource: boolean): {
  pitchFactor: number;
  targetTempo: number;
  lowShelfGain: number;
  highShelfGain: number;
} {
  if (!isFemaleSource) {
    // Already a male neural voice (e.g. NamMinhNeural) — just warm subtly
    return preset === 'deep_monk'
      ? { pitchFactor: 0.92, targetTempo: 0.92, lowShelfGain: 3.0, highShelfGain: -1.5 }
      : { pitchFactor: 0.96, targetTempo: 0.95, lowShelfGain: 2.0, highShelfGain: -0.5 };
  }

  // Converting female TTS (~225Hz) cleanly into warm Vietnamese male monk (~130–148Hz)
  if (preset === 'deep_monk') {
    return {
      pitchFactor: 0.60, // ~-8.8 semitones (lão tăng trầm sâu)
      targetTempo: 0.91,
      lowShelfGain: 5.5,
      highShelfGain: -3.2,
    };
  }
  // 'warm_male' (default)
  return {
    pitchFactor: 0.66, // ~-7.2 semitones (nhà sư nam trầm ấm tự nhiên)
    targetTempo: 0.94,
    lowShelfGain: 4.5,
    highShelfGain: -2.4,
  };
}

/**
 * Generates a subtle warm wooden temple room impulse response for natural depth.
 */
function createSubtleTempleReverb(ctx: AudioContext): ConvolverNode {
  const duration = 0.42;
  const len = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 3.2);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

/**
 * Plays audio stream transformed into a warm, calm, dignified MALE Buddhist monk voice.
 */
async function playAudioBufferAsMaleMonk(
  arrayBuffer: ArrayBuffer,
  generation: number,
  isFemaleSource: boolean,
  preset: MonkVoicePreset,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> {
  try {
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(arrayBuffer);

    if (generation !== playbackGeneration) return;

    const { pitchFactor, targetTempo, lowShelfGain, highShelfGain } = getPresetParams(
      preset,
      isFemaleSource
    );

    const stretchFactor = pitchFactor / targetTempo;
    const monoIn = decoded.getChannelData(0);
    const stretched = wsolaTimeStretch(monoIn, decoded.sampleRate, stretchFactor);

    const outBuffer = ctx.createBuffer(1, stretched.length, decoded.sampleRate);
    outBuffer.getChannelData(0).set(stretched);

    const source = ctx.createBufferSource();
    source.buffer = outBuffer;
    source.playbackRate.value = pitchFactor;

    // Monastic Male Vocal EQ Chain
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(70, ctx.currentTime);

    // Warm male chest resonance
    const chestFilter = ctx.createBiquadFilter();
    chestFilter.type = 'lowshelf';
    chestFilter.frequency.setValueAtTime(165, ctx.currentTime);
    chestFilter.gain.setValueAtTime(lowShelfGain, ctx.currentTime);

    // Slight mud cut for crisp Vietnamese tones
    const mudCut = ctx.createBiquadFilter();
    mudCut.type = 'peaking';
    mudCut.frequency.setValueAtTime(420, ctx.currentTime);
    mudCut.Q.setValueAtTime(1.1, ctx.currentTime);
    mudCut.gain.setValueAtTime(-2.2, ctx.currentTime);

    // Vocal clarity presence
    const presenceFilter = ctx.createBiquadFilter();
    presenceFilter.type = 'peaking';
    presenceFilter.frequency.setValueAtTime(2150, ctx.currentTime);
    presenceFilter.Q.setValueAtTime(1.0, ctx.currentTime);
    presenceFilter.gain.setValueAtTime(2.6, ctx.currentTime);

    // Soften high female sheen/sibilance
    const warmTopFilter = ctx.createBiquadFilter();
    warmTopFilter.type = 'highshelf';
    warmTopFilter.frequency.setValueAtTime(3800, ctx.currentTime);
    warmTopFilter.gain.setValueAtTime(highShelfGain, ctx.currentTime);

    const dryGain = ctx.createGain();
    dryGain.gain.setValueAtTime(1.08, ctx.currentTime);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.08, ctx.currentTime);

    const reverb = createSubtleTempleReverb(ctx);

    source.connect(highpass);
    highpass.connect(chestFilter);
    chestFilter.connect(mudCut);
    mudCut.connect(presenceFilter);
    presenceFilter.connect(warmTopFilter);

    warmTopFilter.connect(dryGain);
    dryGain.connect(ctx.destination);

    warmTopFilter.connect(reverb);
    reverb.connect(wetGain);
    wetGain.connect(ctx.destination);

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
  /** Male monk voice preset ('warm_male' | 'deep_monk' | 'browser_male'). */
  preset?: MonkVoicePreset;
}

/**
 * Main Speech Function: Speaks as a calm, warm Vietnamese MALE Buddhist monk.
 * - Uses native male browser voice when preset='browser_male' and a native male voice exists.
 * - Otherwise fetches /api/tts MP3 and runs WSOLA pitch/formant lowering + monastic EQ
 *   so it genuinely sounds like a calm male monk even when /api/tts serves a female source.
 * - Falls back cleanly to lowered-pitch chunked SpeechSynthesis offline.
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
  const preset: MonkVoicePreset = options?.preset || 'warm_male';

  const preparedText = options?.alreadySpoken
    ? (text || '').replace(/\s+/g, ' ').trim()
    : options?.conversational
    ? buildSpokenSummary(text, options.maxChars ?? 520)
    : prepareBuddhistDiscourseText(text);

  if (!preparedText) {
    onEnd?.();
    return;
  }

  // If user chose native browser voice AND a real male Vietnamese voice exists (e.g. Edge NamMinh)
  if (preset === 'browser_male') {
    const native = await getVietnameseMaleVoice();
    if (generation !== playbackGeneration) return;
    if (native.isNativeMale && native.voice) {
      fallbackLocalSpeech(preparedText, generation, preset, onStart, onEnd, onError);
      return;
    }
  }

  const ttsLimit = options?.maxChars ?? 680;

  // 1. Try Server TTS Audio + Male Monk WSOLA Pitch/Formant Transformation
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

        await playAudioBufferAsMaleMonk(
          bytes.buffer,
          generation,
          isFemaleSource,
          preset,
          onStart,
          onEnd,
          () => {
            if (generation === playbackGeneration) {
              fallbackLocalSpeech(preparedText, generation, preset, onStart, onEnd, onError);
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

  // 2. Fallback: local browser chunked SpeechSynthesis with male pitch
  fallbackLocalSpeech(preparedText, generation, preset, onStart, onEnd, onError);
}

async function fallbackLocalSpeech(
  text: string,
  generation: number,
  preset: MonkVoicePreset,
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

  // Lower pitch firmly into male register when the device only has a female/generic Vietnamese voice
  const pitch = isNativeMale
    ? preset === 'deep_monk'
      ? 0.84
      : 0.90
    : preset === 'deep_monk'
    ? 0.56
    : 0.64;

  const rate = preset === 'deep_monk' ? 0.88 : 0.92;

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
