// Master Buddhist Dharma Speech Synthesizer & DSP Processor
// Simulates the deep, serene, slow, resonant cadence of Venerable Master Chin Kung (Hòa Thượng Tịnh Không)

let activeSource: AudioBufferSourceNode | null = null;
let activeAudioCtx: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

function getAudioContext(): AudioContext {
  if (!activeAudioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    activeAudioCtx = new AudioContextClass();
  }
  if (activeAudioCtx.state === 'suspended') {
    activeAudioCtx.resume();
  }
  return activeAudioCtx;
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

    window.speechSynthesis.onvoiceschanged = () => {
      const updated = window.speechSynthesis.getVoices();
      cachedVoices = updated;
      resolve(updated);
    };

    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 300);
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
}

/**
 * Finds best available Vietnamese Male voice on client
 */
export async function getVietnameseMaleVoice(): Promise<SpeechSynthesisVoice | null> {
  const voices = cachedVoices.length > 0 ? cachedVoices : await loadVoices();
  const viVoices = voices.filter(
    (v) => v.lang.startsWith('vi') || v.lang.includes('VIE') || v.lang.includes('VN')
  );

  if (viVoices.length === 0) return null;

  const maleVoice = viVoices.find(
    (v) =>
      v.name.toLowerCase().includes('nam') ||
      v.name.toLowerCase().includes('male') ||
      v.name.toLowerCase().includes('minh') ||
      v.name.toLowerCase().includes('gft') ||
      v.name.toLowerCase().includes('man')
  );

  return maleVoice || viVoices[0];
}

/**
 * Prepares discourse text with contemplative breathing pauses
 */
export function prepareBuddhistDiscourseText(text: string): string {
  return text
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/^[-•]\s*/gm, 'Thứ nhất là: ')
    .replace(/\bHT\b/g, 'Hòa Thượng')
    .replace(/\bĐs\b/g, 'Đại Sư')
    .replace(/\bvs\b/g, 'và')
    .replace(/:\s*/g, '... ')
    .replace(/\n\n+/g, '... ')
    .replace(/\n/g, ', ')
    .trim();
}

/**
 * Plays audio stream with Master Monk Acoustic DSP filters (Deep warm monastic resonance)
 */
async function playAudioBufferWithMasterFilter(
  arrayBuffer: ArrayBuffer,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> {
  try {
    const ctx = getAudioContext();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

    stopSpeaking();

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    // Pacing: 1.05 (Clear, crisp, articulate Buddhist Master discourse tempo)
    source.playbackRate.value = 1.05;

    // Filter 1: Natural Warmth & Chest Resonance (Low-Shelf 200Hz +1.5dB - Clean clarity)
    const deepChestFilter = ctx.createBiquadFilter();
    deepChestFilter.type = 'lowshelf';
    deepChestFilter.frequency.setValueAtTime(200, ctx.currentTime);
    deepChestFilter.gain.setValueAtTime(1.5, ctx.currentTime);

    // Filter 2: Vocal Presence & Articulation (Peaking 2800Hz +3.0dB, Q 1.0)
    const midWarmthFilter = ctx.createBiquadFilter();
    midWarmthFilter.type = 'peaking';
    midWarmthFilter.frequency.setValueAtTime(2800, ctx.currentTime);
    midWarmthFilter.Q.setValueAtTime(1.0, ctx.currentTime);
    midWarmthFilter.gain.setValueAtTime(3.0, ctx.currentTime);

    // Filter 3: High-End Air & Crisp Open Transparency (High-Shelf 4800Hz +1.5dB)
    const highTamerFilter = ctx.createBiquadFilter();
    highTamerFilter.type = 'highshelf';
    highTamerFilter.frequency.setValueAtTime(4800, ctx.currentTime);
    highTamerFilter.gain.setValueAtTime(1.5, ctx.currentTime);

    // Master Gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1.1, ctx.currentTime);

    // Chain: Source -> Deep Chest -> Mid Warmth -> High Tamer -> Gain -> Destination
    source.connect(deepChestFilter);
    deepChestFilter.connect(midWarmthFilter);
    midWarmthFilter.connect(highTamerFilter);
    highTamerFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    source.onended = () => {
      activeSource = null;
      onEnd?.();
    };

    activeSource = source;
    onStart?.();
    source.start(0);
  } catch (err) {
    console.error('Audio DSP playback failed:', err);
    onError?.();
  }
}

/**
 * Main Speech Function: Delivers authentic Venerable Master Male Voice
 */
export async function speakBuddhistMaster(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> {
  stopSpeaking();

  const preparedText = prepareBuddhistDiscourseText(text);
  if (!preparedText) {
    onEnd?.();
    return;
  }

  // 1. Try Server Audio Synthesizer with short timeout; fall back cleanly to local SpeechSynthesis
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text: preparedText.slice(0, 700) }),
    });
    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (data?.audioUrl && typeof data.audioUrl === 'string' && data.audioUrl.includes(',')) {
        const base64 = data.audioUrl.split(',')[1];
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        await playAudioBufferWithMasterFilter(bytes.buffer, onStart, onEnd, () => {
          fallbackLocalSpeech(preparedText, onStart, onEnd, onError);
        });
        return;
      }
    }
  } catch {
    // Silent fallback to browser local speech synthesis
  }

  // 2. Client-Side Speech Synthesis Fallback (works offline inside the app)
  fallbackLocalSpeech(preparedText, onStart, onEnd, onError);
}

async function fallbackLocalSpeech(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.();
    return;
  }

  window.speechSynthesis.cancel();

  const voice = await getVietnameseMaleVoice();
  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = 'vi-VN';
  if (voice) {
    utterance.voice = voice;
  }

  // Natural, crisp male pitch (0.90) and tempo (1.05)
  utterance.pitch = 0.90;
  utterance.rate = 1.05;
  utterance.volume = 1.0;

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.();

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (activeSource) {
    try {
      activeSource.stop();
    } catch {}
    activeSource = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
