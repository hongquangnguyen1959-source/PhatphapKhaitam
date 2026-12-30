// Master Buddhist Dharma Speech Synthesizer — Genuine Native Vietnamese MALE Voice Only
// - Strictly selects verified native Vietnamese male voices (Microsoft NamMinh, Android/ChromeOS
//   Google Tiếng Việt 3/5 [vi-vn-x-vie / vi-vn-x-gft], Microsoft An).
// - Inspects BOTH voice.name and voice.voiceURI (Android Chrome often hides gender ID in voiceURI).
// - Plays native male voices at natural pitch=1.0, rate=0.96 with zero pitch shifting or heavy DSP.
// - Never falls back to or pitch-shifts female voices.
// - Optionally plays genuine server-side male TTS (Azure/Google Cloud/FPT) if configured via env.

let activeSource: AudioBufferSourceNode | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeAbortController: AbortController | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let serverHasNoMaleVoice = false;
let playbackGeneration = 0;

export interface VoiceLike {
  name: string;
  voiceURI?: string;
  lang: string;
}

export const NO_MALE_VOICE_MESSAGE =
  'Trình duyệt hiện chưa có giọng nam tiếng Việt tự nhiên (ứng dụng không dùng giọng nữ chỉnh trầm). Hãy mở bằng Microsoft Edge (giọng NamMinh) hoặc bật giọng nam Tiếng Việt 3/5 trong Google Speech trên Android để nghe giọng Thầy; lời Thầy vẫn hiển thị đầy đủ trên màn hình.';

const FEMALE_VOICE_PATTERNS: RegExp[] = [
  /hoaimy/i,
  /hoai\s*my/i,
  /\blinh\b/i,
  /\bmai\b/i,
  /\bfemale\b/i,
  /\bwoman\b/i,
  /\bnữ\b/i,
  /(?:^|[\s_-])nu(?:$|[\s_-])/i,
  /vi-vn-x-vic/i,
  /vi-vn-x-vid/i,
  /vi-vn-x-vif/i,
  /vi-vn-language/i,
  /(?:tiếng|tieng)\s*việt\s*(?:1|2|4)\b/i,
  /vietnamese\s*(?:1|2|4)\b/i,
];

const MALE_VOICE_PRIORITY: Array<{ pattern: RegExp; score: number }> = [
  { pattern: /microsoft\s+namminh/i, score: 100 },
  { pattern: /\bnamminh\b|\bnam\s*minh\b/i, score: 96 },
  { pattern: /vi-vn-x-vie-network/i, score: 92 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*3.*(?:network|natural)|vietnamese\s*3.*(?:network|natural)/i, score: 90 },
  { pattern: /vi-vn-x-vie-local|vi-vn-x-vie\b/i, score: 86 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*3\b|vietnamese\s*3\b/i, score: 85 },
  { pattern: /vi-vn-x-gft-network/i, score: 84 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*5.*(?:network|natural)|vietnamese\s*5.*(?:network|natural)/i, score: 82 },
  { pattern: /vi-vn-x-gft-local|vi-vn-x-gft\b/i, score: 80 },
  { pattern: /(?:tiếng|tieng)\s*việt\s*5\b|vietnamese\s*5\b/i, score: 78 },
  { pattern: /microsoft\s+an\b/i, score: 72 },
  { pattern: /vi-vn-(?:neural2|wavenet|standard)-d\b/i, score: 70 },
  { pattern: /\bleminh\b|\bminhquang\b|\bgia\s*huy\b/i, score: 66 },
  // Strict word boundaries so "vietnam" / "vietnamese" NEVER false-matches "nam"
  { pattern: /(?:^|[\s_-])(?:male|nam|man)(?:$|[\s_-])/i, score: 60 },
];

/**
 * Pure voice selector: returns the highest-ranked verified native Vietnamese MALE voice,
 * or null if none is available. Never returns a female or ambiguous voice.
 */
export function selectVietnameseMaleVoice<T extends VoiceLike>(voices: T[]): T | null {
  const viVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('vi') || v.lang.toUpperCase().includes('VN')
  );
  if (viVoices.length === 0) return null;

  let best: { voice: T; score: number } | null = null;

  for (const voice of viVoices) {
    const descriptor = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();

    if (FEMALE_VOICE_PATTERNS.some((re) => re.test(descriptor))) {
      continue;
    }

    let score = 0;
    for (const candidate of MALE_VOICE_PRIORITY) {
      if (candidate.pattern.test(descriptor)) {
        score = Math.max(score, candidate.score);
      }
    }

    if (score > 0 && (!best || score > best.score)) {
      best = { voice, score };
    }
  }

  return best ? best.voice : null;
}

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
      ensureVoicesListener();
      const loaded = window.speechSynthesis.getVoices();
      if (loaded.length > 0) cachedVoices = loaded;
    } catch {
      // Ignore
    }
  }
}

function ensureVoicesListener(): void {
  if (voicesListenerAttached || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  voicesListenerAttached = true;
  const onVoicesChanged = () => {
    try {
      const updated = window.speechSynthesis.getVoices();
      if (updated.length > 0) cachedVoices = updated;
    } catch {
      // Ignore
    }
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = onVoicesChanged;
  }
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    ensureVoicesListener();

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
      resolve(voices);
      return;
    }

    let settled = false;
    const finish = (list: SpeechSynthesisVoice[]) => {
      if (settled) return;
      settled = true;
      if (list.length > 0) cachedVoices = list;
      resolve(list);
    };

    const onReady = () => finish(window.speechSynthesis.getVoices());
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', onReady, { once: true });
    }

    setTimeout(() => {
      finish(window.speechSynthesis.getVoices());
    }, 600);
  });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
}

/**
 * Finds best available verified native Vietnamese MALE voice on the client.
 * Returns { voice: null, isNativeMale: false } when no genuine male voice exists.
 */
export async function getVietnameseMaleVoice(): Promise<{
  voice: SpeechSynthesisVoice | null;
  isNativeMale: boolean;
}> {
  const voices =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices().length > 0
        ? window.speechSynthesis.getVoices()
        : cachedVoices.length > 0
        ? cachedVoices
        : await loadVoices()
      : [];

  if (voices.length > 0) cachedVoices = voices;

  const maleVoice = selectVietnameseMaleVoice(voices);
  if (maleVoice) {
    return { voice: maleVoice, isNativeMale: true };
  }
  return { voice: null, isNativeMale: false };
}

/**
 * Prepares discourse text with calm natural punctuation flow and clean pronunciation.
 */
export function prepareBuddhistDiscourseText(text: string): string {
  return (text || '')
    .replace(/\*?\(Trích:[^\n]*\)\*?/gi, '')
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/^\s*\d+\.\s*/gm, '')
    .replace(/->|→/g, ', ')
    .replace(/"\s*\./g, '."')
    .replace(/\bHT\b/g, 'Hòa Thượng')
    .replace(/\bĐs\b/g, 'Đại Sư')
    .replace(/\bvs\b/g, 'và')
    .replace(/:\s*\n/g, '. ')
    .replace(/:\s+/g, ', ')
    .replace(/\n\n+/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/\s+([,.!?])/g, '$1')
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

function splitIntoSpeechChunks(text: string, maxLen = 210): string[] {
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
 * Plays genuine server-synthesized male audio cleanly with ZERO pitch shifting or distortion.
 */
async function playNaturalMaleAudioBuffer(
  arrayBuffer: ArrayBuffer,
  generation: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<void> {
  try {
    const ctx = getAudioContext();
    const decoded = await ctx.decodeAudioData(arrayBuffer);

    if (generation !== playbackGeneration) return;

    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.playbackRate.value = 1.0;
    source.connect(ctx.destination);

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
  /** Called when neither browser nor server offers a genuine native Vietnamese male voice. */
  onNoMaleVoice?: (message: string) => void;
  /** Called when Android Chrome may override utterance.voice with the system default (often female). */
  onPlatformVoiceTip?: (message: string) => void;
}

export const ANDROID_MALE_VOICE_TIP =
  'Nếu trên máy vẫn nghe giọng nữ (do Chrome Android tự dùng giọng mặc định của điện thoại): vào Cài đặt › Quản lý chung › Chuyển văn bản thành giọng nói › Google › Tiếng Việt › chọn Giọng III hoặc V (nam).';

export function isAndroidBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

async function tryServerMaleTts(
  preparedText: string,
  ttsLimit: number,
  generation: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
): Promise<boolean> {
  if (serverHasNoMaleVoice) return false;
  try {
    const controller = new AbortController();
    activeAbortController = controller;
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ text: preparedText.slice(0, ttsLimit) }),
    });
    clearTimeout(timeoutId);
    if (activeAbortController === controller) activeAbortController = null;

    if (generation !== playbackGeneration) return true;

    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const data = await response.json();
      if (generation !== playbackGeneration) return true;

      if (
        data?.sourceGender === 'male' &&
        data?.audioUrl &&
        typeof data.audioUrl === 'string' &&
        data.audioUrl.includes(',')
      ) {
        const base64 = data.audioUrl.split(',')[1];
        const binaryString = window.atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }

        await playNaturalMaleAudioBuffer(
          bytes.buffer,
          generation,
          onStart,
          onEnd,
          () => {
            if (generation === playbackGeneration) {
              onError?.();
            }
          }
        );
        return true;
      }

      if (data?.noNativeMaleVoice) {
        serverHasNoMaleVoice = true;
      }
    }
  } catch {
    if (generation !== playbackGeneration) return true;
  }
  return false;
}

/**
 * Speaks strictly in a genuine native Vietnamese MALE voice at natural pitch (1.0) & calm pace.
 * On Android (where Chromium issue #331977824 can ignore utterance.voice and use OS default),
 * checks configured official server male TTS first before falling back to native male voice.
 * Never pitch-shifts or falls back to a female voice.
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

  const ttsLimit = options?.maxChars ?? 680;
  const android = isAndroidBrowser();

  // On Android, prefer official server male MP3 FIRST when configured so OS default female voice cannot override it
  if (android) {
    const playedServer = await tryServerMaleTts(
      preparedText,
      ttsLimit,
      generation,
      onStart,
      onEnd,
      onError
    );
    if (playedServer || generation !== playbackGeneration) return;
  }

  // Prefer verified native Vietnamese male voice directly in the browser (e.g., Edge NamMinh, Windows An, Android Google 3/5)
  const native = await getVietnameseMaleVoice();
  if (generation !== playbackGeneration) return;
  if (native.isNativeMale && native.voice) {
    if (android && !native.voice.default) {
      options?.onPlatformVoiceTip?.(ANDROID_MALE_VOICE_TIP);
    }
    try {
      console.info('[KhaiTam Voice]', {
        name: native.voice.name,
        voiceURI: native.voice.voiceURI,
        lang: native.voice.lang,
        default: native.voice.default,
      });
    } catch {
      // Ignore logging issues
    }
    speakWithNativeMaleVoice(preparedText, native.voice, generation, onStart, onEnd, onError);
    return;
  }

  // Desktop / iOS without native male voice: check official server male TTS
  if (!android) {
    const playedServer = await tryServerMaleTts(
      preparedText,
      ttsLimit,
      generation,
      onStart,
      onEnd,
      onError
    );
    if (playedServer || generation !== playbackGeneration) return;
  }

  if (generation !== playbackGeneration) return;

  // Do NOT fall back to a female voice. Inform caller honestly instead.
  if (options?.onNoMaleVoice) {
    options.onNoMaleVoice(NO_MALE_VOICE_MESSAGE);
  } else {
    onError?.();
  }
}

let activeKeepAliveTimer: number | null = null;

function clearKeepAliveTimer() {
  if (activeKeepAliveTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(activeKeepAliveTimer);
    activeKeepAliveTimer = null;
  }
}

function speakWithNativeMaleVoice(
  text: string,
  voice: SpeechSynthesisVoice,
  generation: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (generation === playbackGeneration) onError?.();
    return;
  }

  clearKeepAliveTimer();
  window.speechSynthesis.cancel();

  // Keep chunks compact (~6-8s each) so neither desktop Chrome nor Android TTS hits the ~15s cutoff
  // without needing the destructive pause()/resume() hack that restarts chunks on Android.
  const chunks = splitIntoSpeechChunks(text, 130);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  let index = 0;
  let started = false;
  let chunkWatchdog: number | null = null;

  const clearChunkWatchdog = () => {
    if (chunkWatchdog !== null) {
      window.clearTimeout(chunkWatchdog);
      chunkWatchdog = null;
    }
  };

  // Only resume if the browser truly entered paused state; never call pause()+resume() mid-utterance.
  activeKeepAliveTimer = window.setInterval(() => {
    if (generation !== playbackGeneration) {
      clearKeepAliveTimer();
      return;
    }
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }
  }, 8000);

  const finishAll = (cb?: () => void) => {
    clearChunkWatchdog();
    clearKeepAliveTimer();
    cb?.();
  };

  const speakNext = () => {
    clearChunkWatchdog();
    if (generation !== playbackGeneration) {
      clearKeepAliveTimer();
      return;
    }
    if (index >= chunks.length) {
      finishAll(onEnd);
      return;
    }

    const chunkText = chunks[index++];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    utterance.lang = (voice.lang || 'vi-VN').replace('_', '-');
    utterance.voice = voice;
    // Natural unedited male register — zero pitch-shift artifacts
    utterance.pitch = 1.0;
    utterance.rate = 0.96;
    utterance.volume = 1.0;

    let chunkFinished = false;
    const advanceOnce = () => {
      if (chunkFinished) return;
      chunkFinished = true;
      clearChunkWatchdog();
      if (generation !== playbackGeneration) return;
      window.setTimeout(speakNext, 60);
    };

    // Watchdog in case Android TTS silently drops onend for a chunk
    const maxChunkMs = Math.max(12000, chunkText.length * 140);
    chunkWatchdog = window.setTimeout(() => {
      if (chunkFinished || generation !== playbackGeneration) return;
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        advanceOnce();
      }
    }, maxChunkMs);

    utterance.onstart = () => {
      if (!started && generation === playbackGeneration) {
        started = true;
        onStart?.();
      }
    };

    utterance.onend = () => {
      advanceOnce();
    };

    utterance.onerror = (ev) => {
      if (chunkFinished) return;
      chunkFinished = true;
      clearChunkWatchdog();
      if (generation !== playbackGeneration) return;
      if (ev.error === 'canceled' || ev.error === 'interrupted') {
        clearKeepAliveTimer();
        return;
      }
      finishAll(onError);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (!chunkFinished && generation === playbackGeneration) {
        chunkFinished = true;
        finishAll(onError);
      }
    }
  };

  speakNext();
}

export function stopSpeaking() {
  playbackGeneration += 1;
  clearKeepAliveTimer();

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
