// Lightweight typed wrapper around browser Web Speech API (vi-VN)
// for direct hands-free voice conversations with Thầy Khai Tâm.

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isVoiceInputSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

export function mapVoiceErrorToVietnamese(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Trình duyệt chưa được cấp quyền micro. Vui lòng cho phép micro ở thanh địa chỉ hoặc gõ câu hỏi bên dưới.';
    case 'audio-capture':
      return 'Không tìm thấy micro trên thiết bị. Bạn vẫn có thể gõ câu hỏi để Thầy đọc đáp trực tiếp.';
    case 'no-speech':
      return 'Thầy chưa nghe rõ lời đạo hữu. Hãy nhấn biểu tượng micro và nói lại gần hơn nhé.';
    case 'network':
      return 'Kết nối nhận dạng giọng nói tạm gián đoạn. Bạn có thể thử nói lại hoặc gõ trực tiếp bên dưới.';
    default:
      return 'Không thể thu âm lúc này. Đạo hữu có thể thử nhấn micro lại hoặc gõ câu hỏi.';
  }
}

export interface VoiceRecognitionHandlers {
  onStart?: () => void;
  onInterim?: (transcript: string) => void;
  onFinal?: (transcript: string) => void;
  onError?: (errorCode: string, friendlyMessage: string) => void;
  onEnd?: () => void;
}

/**
 * Starts a single-utterance Vietnamese voice recognition session.
 * Returns the controller instance so the caller can stop/abort cleanly.
 */
export function startVietnameseVoiceInput(
  handlers: VoiceRecognitionHandlers
): SpeechRecognitionLike | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    handlers.onError?.(
      'unsupported',
      'Trình duyệt hiện tại chưa hỗ trợ nhận giọng nói trực tiếp. Bạn vẫn có thể gõ câu hỏi để Thầy Khai Tâm cất tiếng giải đáp ngay tại đây.'
    );
    return null;
  }

  let recognition: SpeechRecognitionLike;
  try {
    recognition = new Ctor();
  } catch {
    handlers.onError?.(
      'unsupported',
      'Không thể khởi tạo micro trên trình duyệt này. Vui lòng gõ câu hỏi trực tiếp.'
    );
    return null;
  }

  recognition.lang = 'vi-VN';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';
  let deliveredFinal = false;

  recognition.onstart = () => {
    handlers.onStart?.();
  };

  recognition.onresult = (event) => {
    let interim = '';
    let collectedFinal = '';
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript || '';
      if (res.isFinal) {
        collectedFinal += text;
      } else {
        interim += text;
      }
    }

    if (collectedFinal.trim()) {
      finalTranscript = collectedFinal.trim();
    }

    const display = (finalTranscript || interim).trim();
    if (display) {
      handlers.onInterim?.(display);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'aborted') return;
    handlers.onError?.(event.error, mapVoiceErrorToVietnamese(event.error));
  };

  recognition.onend = () => {
    if (!deliveredFinal && finalTranscript.trim()) {
      deliveredFinal = true;
      handlers.onFinal?.(finalTranscript.trim());
    }
    handlers.onEnd?.();
  };

  try {
    recognition.start();
    return recognition;
  } catch {
    handlers.onError?.(
      'start-failed',
      'Không thể mở micro. Vui lòng thử nhấn nút micro lại một lần nữa.'
    );
    return null;
  }
}
