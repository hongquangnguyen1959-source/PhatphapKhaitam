import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FocusArea } from '../types';
import {
  BargeInController,
  startBargeInDetector,
} from '../utils/bargeInDetector';
import {
  connectGeminiLiveMonkSession,
  GeminiLiveMonkController,
  MISSING_GEMINI_KEY_ERROR,
  QUOTA_EXHAUSTED_ERROR,
} from '../utils/geminiLiveClient';
import { createHandsFreeMic, HandsFreeMicController } from '../utils/handsFreeMic';
import {
  buildCompactScriptureContext,
  buildMonkLiveSystemInstruction,
} from '../utils/monkPrompt';
import {
  speakBuddhistMaster,
  stopSpeaking,
  unlockSpeechAudio,
} from '../utils/speech';
import {
  isVoiceInputSupported,
  SpeechRecognitionLike,
  startVietnameseVoiceInput,
} from '../utils/voiceInput';
import {
  extractDirectSayText,
  extractRequestedPartIndex,
  isAskingCurrentPartIntent,
  isLikelyEchoOfText,
  isReadAllDocumentsIntent,
  isReadNextPartIntent,
  isReadPrevPartIntent,
  isRecitationIntent,
  isRepeatCurrentPartIntent,
  isRestartFromBeginningIntent,
  isStopRecitationIntent,
  RecitationQueueResult,
  resolveRecitationQueue,
} from '../data/fullSutras';
import {
  BookOpen,
  Pause,
  Play,
  Send,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type VoicePhase = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking';
type VoiceEngine = 'idle' | 'live' | 'http' | 'local';

interface LiveVoiceSanctuaryProps {
  isOpen: boolean;
  focusArea: FocusArea;
  onClose: () => void;
  /** Local fallback engine saving turn to chat history & returning spoken text. */
  onAskQuestion: (question: string) => Promise<string>;
  /** Syncs Gemini Live / HTTP speaking turns into main chat history. */
  onAppendTurn?: (role: 'user' | 'assistant', text: string) => void;
}

const FOCUS_LABELS: Record<FocusArea, string> = {
  all: 'Phật Pháp · Lão Tử · Khổng Tử',
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công',
  a_di_da: 'Tịnh Độ & A Di Đà',
  kinh_dien: 'Kinh Điển Phật Pháp',
  kinh_tung: 'Kinh Tụng Hằng Ngày',
  dao_hoc: 'Lão Tử & Đạo Học',
  khong_tu: 'Khổng Tử & Nho Học',
};

const MALE_VOICE_NAME = 'Charon'; // Same genuine neural male voice as Thầy Trần in Chinesestudy
const GREETING_TEXT =
  'A Di Đà Phật, con ngồi xuống đây nghỉ một chút đi. Con cứ nói tự nhiên, Thầy đang lắng nghe con đây.';
const MISSING_KEY_HINT =
  'Đang dùng chế độ đàm đạo nội tại. Để bật giọng nam AI trực tiếp (Charon), có thể cấu hình GEMINI_API_KEY trên máy chủ hoặc nhập khóa riêng trong mục Khóa AI. Nên mở bằng Chrome hoặc Safari để dùng micro ổn định.';

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function getClientGeminiKey(): string {
  try {
    return (
      localStorage.getItem('gemini_api_key') ||
      (import.meta.env.VITE_GEMINI_API_KEY as string) ||
      ''
    ).trim();
  } catch {
    return '';
  }
}

export const LiveVoiceSanctuary: React.FC<LiveVoiceSanctuaryProps> = ({
  isOpen,
  focusArea,
  onClose,
  onAskQuestion,
  onAppendTurn,
}) => {
  const [engine, setEngine] = useState<VoiceEngine>('idle');
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [isPaused, setIsPaused] = useState(false);
  const [isVoiceOutEnabled, setIsVoiceOutEnabled] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [wasInterrupted, setWasInterrupted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [spokenSubtitle, setSpokenSubtitle] = useState(GREETING_TEXT);
  const [isSubtitleOverflowTop, setIsSubtitleOverflowTop] = useState(false);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [manualText, setManualText] = useState('');

  const engineRef = useRef<VoiceEngine>('idle');
  const phaseRef = useRef<VoicePhase>('idle');
  const isOpenRef = useRef(isOpen);
  const isPausedRef = useRef(false);
  const voiceOutRef = useRef(isVoiceOutEnabled);
  const focusAreaRef = useRef(focusArea);
  const onAppendTurnRef = useRef(onAppendTurn);

  // Subtitle auto-scroll refs so live streamed words always follow Thầy's speech to the very last word
  const subtitleContainerRef = useRef<HTMLDivElement | null>(null);
  const isFollowingSubtitleRef = useRef(true);
  const subtitleEndRef = useRef<HTMLDivElement | null>(null);

  // Shared Gemini Live / HTTP audio & mic resources (exact Chinesestudy pattern)
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const liveCtrlRef = useRef<GeminiLiveMonkController | null>(null);
  const vadCtrlRef = useRef<HandsFreeMicController | null>(null);
  const httpAudioSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const httpHistoryRef = useRef<Array<{ role: 'user' | 'ai'; text: string }>>([]);
  const liveUserDraftRef = useRef('');
  const liveAiDraftRef = useRef('');
  const isThinkingRef = useRef(false);
  const micGrantedRef = useRef(false);

  // Long-session resilience refs (auto-reconnect, session resumption, goAway, Wake Lock)
  const resumeHandleRef = useRef<string | null>(null);
  const recentTurnsRef = useRef<Array<{ role: 'user' | 'assistant'; text: string }>>([]);
  const reconnectTimerRef = useRef<number | null>(null);
  const goAwayTimerRef = useRef<number | null>(null);
  const liveHealthyTimerRef = useRef<number | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isReconnectingRef = useRef(false);
  const isManualCloseRef = useRef(false);
  const pendingGoAwayRef = useRef(false);
  const resumeNextPartAfterReconnectRef = useRef(false);
  const quotaExhaustedHitRef = useRef(false);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const [liveDisconnected, setLiveDisconnected] = useState(false);
  const [liveQuotaFallback, setLiveQuotaFallback] = useState(false);

  // Continuous full-sutra auto-recitation queue (reads all parts sequentially until the end)
  const sutraQueueRef = useRef<{
    queue: RecitationQueueResult;
    currentIndex: number;
    mode: 'live' | 'local' | 'http';
    waitingTurnEnd: boolean;
    waitingAudioDrain: boolean;
    runId: number;
    partSentAtMs: number;
  } | null>(null);
  const sutraRunIdRef = useRef(0);
  const sutraAdvanceTimerRef = useRef<number | null>(null);
  const lastRecitationBookmarkRef = useRef<{ queue: RecitationQueueResult; index: number } | null>(null);
  const lastManualStepAtRef = useRef(0);
  const lastMentionedSutraQueryRef = useRef('');
  const lastUserFinalTextRef = useRef('');
  const lastAiSpokenTextRef = useRef('');
  const lastAiSpokenAtRef = useRef(0);
  const isToolHandingOffRef = useRef(false);
  const [activeRecitation, setActiveRecitation] = useState<{
    shortTitle: string;
    partTitle: string;
    current: number;
    total: number;
  } | null>(null);

  // Local fallback recognition & barge-in resources (used ONLY when no GEMINI_API_KEY is configured)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const bargeInRef = useRef<BargeInController | null>(null);
  const autoListenTimerRef = useRef<number | null>(null);
  const localSessionActiveRef = useRef(false);
  const silentRetryCountRef = useRef(0);
  const networkRetryCountRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    focusAreaRef.current = focusArea;
  }, [focusArea]);

  useEffect(() => {
    onAppendTurnRef.current = onAppendTurn;
  }, [onAppendTurn]);

  useEffect(() => {
    voiceOutRef.current = isVoiceOutEnabled;
  }, [isVoiceOutEnabled]);

  // Keep subtitle pinned to the latest spoken words while Thầy is speaking
  useEffect(() => {
    const el = subtitleContainerRef.current;
    if (!el) return;
    if (!isFollowingSubtitleRef.current) return;
    const raf = window.requestAnimationFrame(() => {
      if (!subtitleContainerRef.current) return;
      subtitleContainerRef.current.scrollTop = subtitleContainerRef.current.scrollHeight;
      setIsSubtitleOverflowTop(subtitleContainerRef.current.scrollTop > 8);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [spokenSubtitle]);

  const setEngineState = useCallback((next: VoiceEngine) => {
    engineRef.current = next;
    setEngine(next);
  }, []);

  const setVoicePhase = useCallback((next: VoicePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const ensurePlaybackCtx = useCallback((): AudioContext => {
    if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      playbackCtxRef.current = new AudioCtx();
    }
    if (playbackCtxRef.current.state !== 'closed' && playbackCtxRef.current.state !== 'running') {
      void playbackCtxRef.current.resume().catch(() => {});
    }
    return playbackCtxRef.current;
  }, []);

  const ensureMicStream = useCallback(async (): Promise<{
    stream: MediaStream | null;
    error?: string;
  }> => {
    if (micStreamRef.current?.active) {
      micGrantedRef.current = true;
      return { stream: micStreamRef.current };
    }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      return {
        stream: null,
        error: 'Trình duyệt hiện chưa hỗ trợ thu micro trực tiếp. Con có thể gõ lời tâm sự bên dưới.',
      };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;
      micGrantedRef.current = true;
      return { stream };
    } catch (firstErr) {
      const name = firstErr instanceof Error ? firstErr.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        return {
          stream: null,
          error:
            'Trình duyệt chưa được cấp quyền micro. Vui lòng cho phép micro ở thanh địa chỉ hoặc gõ câu hỏi bên dưới.',
        };
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;
        micGrantedRef.current = true;
        return { stream };
      } catch {
        return {
          stream: null,
          error: 'Không tìm thấy hoặc chưa mở được micro. Con có thể gõ lời tâm sự bên dưới.',
        };
      }
    }
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  }, []);

  const stopBargeIn = useCallback(() => {
    if (bargeInRef.current) {
      bargeInRef.current.stop();
      bargeInRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const stopHttpAudio = useCallback(() => {
    if (httpAudioSrcRef.current) {
      try {
        httpAudioSrcRef.current.onended = null;
        httpAudioSrcRef.current.stop();
        httpAudioSrcRef.current.disconnect();
      } catch {
        // ignore
      }
      httpAudioSrcRef.current = null;
    }
  }, []);

  const stopLocalListening = useCallback(() => {
    clearAutoTimer();
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onend = null;
        rec.onerror = null;
        rec.abort();
      } catch {
        // ignore
      }
    }
  }, [clearAutoTimer]);

  const clearResilienceTimers = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (goAwayTimerRef.current !== null) {
      window.clearTimeout(goAwayTimerRef.current);
      goAwayTimerRef.current = null;
    }
    if (liveHealthyTimerRef.current !== null) {
      window.clearTimeout(liveHealthyTimerRef.current);
      liveHealthyTimerRef.current = null;
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) {
      void wl.release().catch(() => {});
    }
  }, []);

  const clearRecitationQueue = useCallback(() => {
    sutraRunIdRef.current += 1;
    isToolHandingOffRef.current = false;
    if (sutraAdvanceTimerRef.current !== null) {
      window.clearTimeout(sutraAdvanceTimerRef.current);
      sutraAdvanceTimerRef.current = null;
    }
    sutraQueueRef.current = null;
    liveCtrlRef.current?.setRecitationMode(false);
    setActiveRecitation(null);
  }, []);

  const scheduleAdvanceRecitationRef = useRef<(delayMs?: number) => void>(() => {});
  const playRecitationPartRef = useRef<(partIdx: number) => void>(() => {});

  const stopAll = useCallback(() => {
    isManualCloseRef.current = true;
    isReconnectingRef.current = false;
    pendingGoAwayRef.current = false;
    resumeNextPartAfterReconnectRef.current = false;
    quotaExhaustedHitRef.current = false;
    reconnectAttemptsRef.current = 0;
    resumeHandleRef.current = null;
    recentTurnsRef.current = [];
    localSessionActiveRef.current = false;
    isThinkingRef.current = false;
    silentRetryCountRef.current = 0;
    networkRetryCountRef.current = 0;
    liveUserDraftRef.current = '';
    liveAiDraftRef.current = '';
    lastMentionedSutraQueryRef.current = '';
    lastUserFinalTextRef.current = '';
    lastAiSpokenTextRef.current = '';
    lastAiSpokenAtRef.current = 0;
    lastRecitationBookmarkRef.current = null;
    lastManualStepAtRef.current = 0;
    setLiveDisconnected(false);
    setLiveQuotaFallback(false);

    clearRecitationQueue();
    clearResilienceTimers();
    releaseWakeLock();
    clearAutoTimer();
    stopBargeIn();
    stopLocalListening();
    stopSpeaking();
    stopHttpAudio();

    if (vadCtrlRef.current) {
      vadCtrlRef.current.destroy();
      vadCtrlRef.current = null;
    }
    if (liveCtrlRef.current) {
      liveCtrlRef.current.close();
      liveCtrlRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
    setEngineState('idle');
    setVoicePhase('idle');
    setWasInterrupted(false);
    setMicLevel(0);
  }, [clearAutoTimer, clearRecitationQueue, clearResilienceTimers, releaseWakeLock, setEngineState, setVoicePhase, stopBargeIn, stopHttpAudio, stopLocalListening]);

  // Auto-unlock AudioContext & keep screen awake (Android Chrome/Samsung fix for long conversations)
  useEffect(() => {
    if (!isOpen) return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    const acquireWakeLock = () => {
      if (!isOpenRef.current || document.visibilityState !== 'visible' || !nav.wakeLock) return;
      if (wakeLockRef.current) return;
      void nav.wakeLock
        .request('screen')
        .then((sentinel) => {
          if (isOpenRef.current) {
            wakeLockRef.current = sentinel;
          } else {
            void sentinel.release().catch(() => {});
          }
        })
        .catch(() => {});
    };
    const unlock = () => {
      if (
        playbackCtxRef.current &&
        playbackCtxRef.current.state !== 'closed' &&
        playbackCtxRef.current.state !== 'running'
      ) {
        void playbackCtxRef.current.resume().catch(() => {});
      }
      acquireWakeLock();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        unlock();
      }
    };
    acquireWakeLock();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
      releaseWakeLock();
    };
  }, [isOpen, releaseWakeLock]);

  // ===================== TIER 3: LOCAL SCRIPTURE FALLBACK (no GEMINI_API_KEY) =====================
  const handleLocalQueryRef = useRef<(q: string, fromMic?: boolean) => Promise<void>>(async () => {});
  const beginLocalListeningRef = useRef<(fromInterrupt?: boolean) => void>(() => {});

  const scheduleLocalListenAfter = useCallback(
    (delayMs: number) => {
      clearAutoTimer();
      if (
        !isOpenRef.current ||
        engineRef.current !== 'local' ||
        !localSessionActiveRef.current ||
        isPausedRef.current ||
        !isVoiceInputSupported()
      ) {
        return;
      }
      autoListenTimerRef.current = window.setTimeout(() => {
        autoListenTimerRef.current = null;
        if (
          isOpenRef.current &&
          engineRef.current === 'local' &&
          localSessionActiveRef.current &&
          !isPausedRef.current &&
          phaseRef.current !== 'thinking' &&
          phaseRef.current !== 'speaking'
        ) {
          beginLocalListeningRef.current(false);
        }
      }, delayMs);
    },
    [clearAutoTimer]
  );

  const armLocalBargeIn = useCallback(() => {
    stopBargeIn();
    if (
      !isOpenRef.current ||
      engineRef.current !== 'local' ||
      isPausedRef.current ||
      !localSessionActiveRef.current ||
      !micGrantedRef.current ||
      !isVoiceInputSupported()
    ) {
      return;
    }
    bargeInRef.current = startBargeInDetector({
      graceMs: 750,
      sustainMs: 320,
      onLevel: (lvl) => {
        if (isOpenRef.current) setMicLevel(lvl);
      },
      onSpeechDetected: () => {
        bargeInRef.current = null;
        if (!isOpenRef.current) return;
        setMicLevel(0);
        clearAutoTimer();
        stopSpeaking();
        silentRetryCountRef.current = 0;
        setWasInterrupted(true);
        setVoicePhase('listening');
        setSpokenSubtitle('Ừ, con cứ nói đi, Thầy dừng lại lắng nghe con đây.');
        autoListenTimerRef.current = window.setTimeout(() => {
          autoListenTimerRef.current = null;
          if (isOpenRef.current && localSessionActiveRef.current && !isPausedRef.current) {
            beginLocalListeningRef.current(true);
          }
        }, 80);
      },
    });
  }, [clearAutoTimer, setVoicePhase, stopBargeIn]);

  const beginLocalListening = useCallback(
    (fromInterrupt = false) => {
      if (!isOpenRef.current || isPausedRef.current) return;
      stopBargeIn();
      stopSpeaking();
      stopLocalListening();
      setErrorHint(null);
      setTranscript('');
      setWasInterrupted(fromInterrupt);

      if (fromInterrupt) {
        setSpokenSubtitle('Ừ, con cứ nói đi, Thầy dừng lại lắng nghe con đây.');
      }

      if (!isVoiceInputSupported()) {
        setErrorHint(
          'Trình duyệt này chưa hỗ trợ thu micro. Con có thể gõ lời tâm sự bên dưới để trò chuyện cùng Thầy.'
        );
        setVoicePhase('idle');
        inputRef.current?.focus();
        return;
      }

      localSessionActiveRef.current = true;
      let handledTerminal = false;
      const rec = startVietnameseVoiceInput({
        onStart: () => {
          if (!isOpenRef.current) return;
          micGrantedRef.current = true;
          networkRetryCountRef.current = 0;
          setVoicePhase('listening');
        },
        onInterim: (text) => {
          if (!isOpenRef.current) return;
          silentRetryCountRef.current = 0;
          setTranscript(text);
        },
        onFinal: (finalText) => {
          handledTerminal = true;
          recognitionRef.current = null;
          if (!isOpenRef.current) return;
          silentRetryCountRef.current = 0;
          setWasInterrupted(false);
          setTranscript('');
          void handleLocalQueryRef.current(finalText, true);
        },
        onError: (code, message) => {
          if (handledTerminal) return;
          handledTerminal = true;
          recognitionRef.current = null;
          if (!isOpenRef.current) return;
          if (code === 'no-speech' && localSessionActiveRef.current && !isPausedRef.current) {
            silentRetryCountRef.current += 1;
            scheduleLocalListenAfter(silentRetryCountRef.current > 5 ? 650 : 380);
            return;
          }
          if (
            code === 'network' &&
            localSessionActiveRef.current &&
            !isPausedRef.current &&
            networkRetryCountRef.current < 2
          ) {
            networkRetryCountRef.current += 1;
            scheduleLocalListenAfter(1100);
            return;
          }
          setErrorHint(message);
          setWasInterrupted(false);
          setVoicePhase('idle');
          localSessionActiveRef.current = false;
          isPausedRef.current = true;
          setIsPaused(true);
        },
        onEnd: () => {
          if (recognitionRef.current === rec) recognitionRef.current = null;
          if (handledTerminal || !isOpenRef.current) return;
          if (
            localSessionActiveRef.current &&
            !isPausedRef.current &&
            phaseRef.current !== 'thinking' &&
            phaseRef.current !== 'speaking'
          ) {
            silentRetryCountRef.current += 1;
            scheduleLocalListenAfter(silentRetryCountRef.current > 5 ? 650 : 380);
          } else if (phaseRef.current === 'listening') {
            setVoicePhase('idle');
          }
        },
      });
      recognitionRef.current = rec;
    },
    [scheduleLocalListenAfter, setVoicePhase, stopBargeIn, stopLocalListening]
  );

  useEffect(() => {
    beginLocalListeningRef.current = beginLocalListening;
  }, [beginLocalListening]);

  const buildLiveRecitationPrompt = (queue: RecitationQueueResult, partIdx: number): string => {
    const part = queue.parts[partIdx];
    const isLast = partIdx >= queue.parts.length - 1;
    return `[CHẾ ĐỘ ĐỌC NỐI TIẾP — PHẦN ${partIdx + 1}/${queue.parts.length}: ${part.title}]
CHỈ đọc NGUYÊN VĂN duy nhất phần MỚI sau đây, chậm rãi, trang nghiêm, truyền cảm từ chữ đầu đến chữ cuối. TUYỆT ĐỐI KHÔNG đọc lại chương/phần trước đó, KHÔNG tóm tắt, KHÔNG rút gọn, KHÔNG bỏ sót câu nào, KHÔNG đọc các dòng ngoặc vuông hay chỉ dẫn này${
      isLast
        ? '. Đây là phần cuối cùng, đọc hết rồi ngừng êm dịu.'
        : '. Đọc hết chữ cuối cùng của phần này thì dừng lại êm dịu (KHÔNG hỏi đáp, KHÔNG tạm biệt) để hệ thống tự nối tiếp phần tiếp theo.'
    }

${part.content}`;
  };

  const playRecitationPart = useCallback(
    (partIdx: number) => {
      const state = sutraQueueRef.current;
      if (!state || !isOpenRef.current || isPausedRef.current) return;
      if (partIdx >= state.queue.parts.length) {
        const doneTitle = state.queue.title;
        clearRecitationQueue();
        setSpokenSubtitle(
          `Nam Mô A Di Đà Phật. Thầy đã đọc trọn bộ ${doneTitle} cho con nghe xong rồi. Nguyện cho tâm con luôn an lành và nhẹ nhõm nhé.`
        );
        if (engineRef.current === 'local' && localSessionActiveRef.current) {
          setVoicePhase('idle');
          scheduleLocalListenAfter(600);
        }
        return;
      }

      const safeIdx = Math.max(0, partIdx);
      const part = state.queue.parts[safeIdx];
      state.currentIndex = safeIdx;
      state.partSentAtMs = Date.now();
      lastRecitationBookmarkRef.current = { queue: state.queue, index: safeIdx };
      const runId = state.runId;
      liveUserDraftRef.current = '';
      setTranscript('');
      setActiveRecitation({
        shortTitle: state.queue.shortTitle,
        partTitle: part.title,
        current: safeIdx + 1,
        total: state.queue.parts.length,
      });

      isFollowingSubtitleRef.current = true;
      setSpokenSubtitle(`${part.title}\n\n${part.content}`);

      if (state.mode === 'live' && liveCtrlRef.current) {
        state.waitingTurnEnd = true;
        state.waitingAudioDrain = true;
        liveAiDraftRef.current = '';
        setVoicePhase('thinking');
        liveCtrlRef.current.setRecitationMode(true);
        liveCtrlRef.current.sendText(buildLiveRecitationPrompt(state.queue, safeIdx));
        return;
      }

      // Local or HTTP fallback: read every word of this part smoothly via chunked native male speech
      stopBargeIn();
      stopLocalListening();
      stopSpeaking();
      const spokenChunk = `${part.title}. ${part.content}`;
      if (!voiceOutRef.current) {
        scheduleAdvanceRecitationRef.current(1500);
        return;
      }
      setVoicePhase('speaking');
      void speakBuddhistMaster(
        spokenChunk,
        () => {
          if (!isOpenRef.current || sutraQueueRef.current?.runId !== runId) return;
          setVoicePhase('speaking');
          armLocalBargeIn();
        },
        () => {
          if (!isOpenRef.current || sutraQueueRef.current?.runId !== runId) return;
          stopBargeIn();
          scheduleAdvanceRecitationRef.current(750);
        },
        () => {
          if (!isOpenRef.current || sutraQueueRef.current?.runId !== runId) return;
          stopBargeIn();
          setVoicePhase('idle');
          scheduleLocalListenAfter(700);
        },
        {
          alreadySpoken: true,
          maxChars: Math.max(spokenChunk.length + 50, 12000),
          onNoMaleVoice: (notice) => {
            if (!isOpenRef.current) return;
            stopBargeIn();
            // Keep activeRecitation pill visible so the user can still read/step through every part
            setVoiceNotice((prev) => prev || notice);
            setVoicePhase('idle');
            if (localSessionActiveRef.current && !isPausedRef.current) {
              scheduleLocalListenAfter(1100);
            }
          },
          onPlatformVoiceTip: (tip) => {
            if (!isOpenRef.current) return;
            setVoiceNotice((prev) => prev || tip);
          },
        }
      );
    },
    [armLocalBargeIn, clearRecitationQueue, scheduleLocalListenAfter, setVoicePhase, stopBargeIn, stopLocalListening]
  );

  useEffect(() => {
    playRecitationPartRef.current = playRecitationPart;
  }, [playRecitationPart]);

  const scheduleAdvanceRecitation = useCallback((delayMs = 950) => {
    if (sutraAdvanceTimerRef.current !== null) {
      window.clearTimeout(sutraAdvanceTimerRef.current);
      sutraAdvanceTimerRef.current = null;
    }
    const state = sutraQueueRef.current;
    if (!state || !isOpenRef.current || isPausedRef.current) return;
    const expectedRunId = state.runId;
    const nextIdx = state.currentIndex + 1;
    sutraAdvanceTimerRef.current = window.setTimeout(() => {
      sutraAdvanceTimerRef.current = null;
      if (!isOpenRef.current || isPausedRef.current) return;
      if (!sutraQueueRef.current || sutraQueueRef.current.runId !== expectedRunId) return;
      playRecitationPartRef.current(nextIdx);
    }, delayMs);
  }, []);

  useEffect(() => {
    scheduleAdvanceRecitationRef.current = scheduleAdvanceRecitation;
  }, [scheduleAdvanceRecitation]);

  const stepRecitationRelative = useCallback(
    (delta: -1 | 0 | 1, mode: 'live' | 'local' | 'http'): boolean => {
      const active = sutraQueueRef.current;
      const bookmark = lastRecitationBookmarkRef.current;
      const sourceQueue = active?.queue || bookmark?.queue;
      const baseIdx = active ? active.currentIndex : bookmark?.index;
      if (!sourceQueue || baseIdx === undefined) return false;

      // Prevent split ASR finals (e.g. "đọc tiếp" + "chương mới") from double-advancing
      const now = Date.now();
      if (delta !== 0 && now - lastManualStepAtRef.current < 900) {
        return true;
      }
      lastManualStepAtRef.current = now;

      const targetIdx = baseIdx + delta;
      if (targetIdx >= sourceQueue.parts.length) {
        clearRecitationQueue();
        setSpokenSubtitle(
          `Nam Mô A Di Đà Phật. Thầy đã đọc đến phần cuối cùng (${sourceQueue.parts.length}/${sourceQueue.parts.length}) của ${sourceQueue.shortTitle} rồi. Nếu con muốn nghe lại từ đầu, cứ nói "đọc lại từ đầu" nhé.`
        );
        return true;
      }
      if (targetIdx < 0) {
        setSpokenSubtitle(`Đang ở phần đầu tiên (1/${sourceQueue.parts.length}) của ${sourceQueue.shortTitle} rồi con nhé.`);
        return true;
      }

      if (sutraAdvanceTimerRef.current !== null) {
        window.clearTimeout(sutraAdvanceTimerRef.current);
        sutraAdvanceTimerRef.current = null;
      }
      isPausedRef.current = false;
      setIsPaused(false);
      setWasInterrupted(false);
      setErrorHint(null);

      const resolvedMode: 'live' | 'local' | 'http' = mode === 'http' ? 'local' : mode;
      if (active && active.queue.chapterId === sourceQueue.chapterId) {
        active.mode = resolvedMode;
        playRecitationPartRef.current(targetIdx);
      } else {
        const nextRunId = sutraRunIdRef.current + 1;
        sutraRunIdRef.current = nextRunId;
        sutraQueueRef.current = {
          queue: sourceQueue,
          currentIndex: targetIdx,
          mode: resolvedMode,
          waitingTurnEnd: false,
          waitingAudioDrain: false,
          runId: nextRunId,
          partSentAtMs: Date.now(),
        };
        playRecitationPartRef.current(targetIdx);
      }
      return true;
    },
    [clearRecitationQueue]
  );

  const handleDirectSayCommand = useCallback(
    (rawText: string, mode: 'live' | 'local' | 'http'): boolean => {
      const phrase = extractDirectSayText(rawText);
      if (!phrase) return false;
      clearRecitationQueue();
      stopBargeIn();
      stopLocalListening();
      stopSpeaking();
      stopHttpAudio();
      setLastUserText(rawText);
      onAppendTurnRef.current?.('user', rawText);
      onAppendTurnRef.current?.('assistant', phrase);
      lastAiSpokenTextRef.current = phrase;
      lastAiSpokenAtRef.current = Date.now();
      liveAiDraftRef.current = '';
      isFollowingSubtitleRef.current = true;
      setSpokenSubtitle(phrase);

      if (mode === 'live' && liveCtrlRef.current) {
        setVoicePhase('thinking');
        liveCtrlRef.current.sendText(
          `[YÊU CẦU TRỰC TIẾP TỪ CON]: Hãy nói nguyên văn ĐÚNG câu sau đây, không thêm lời chào, không giảng giải, không lặp lại yêu cầu: "${phrase}"`
        );
        return true;
      }

      if (!voiceOutRef.current) {
        setVoicePhase('idle');
        if (mode === 'local') scheduleLocalListenAfter(850);
        return true;
      }
      setVoicePhase('speaking');
      void speakBuddhistMaster(
        phrase,
        () => {
          if (!isOpenRef.current) return;
          setVoicePhase('speaking');
          armLocalBargeIn();
        },
        () => {
          if (!isOpenRef.current) return;
          lastAiSpokenAtRef.current = Date.now();
          stopBargeIn();
          setVoicePhase(engineRef.current === 'live' ? 'listening' : 'idle');
          if (engineRef.current === 'local') scheduleLocalListenAfter(850);
        },
        () => {
          if (!isOpenRef.current) return;
          stopBargeIn();
          setVoicePhase('idle');
          if (engineRef.current === 'local') scheduleLocalListenAfter(850);
        },
        {
          alreadySpoken: true,
          maxChars: Math.max(phrase.length + 50, 2400),
          onNoMaleVoice: (notice) => {
            if (!isOpenRef.current) return;
            stopBargeIn();
            setVoiceNotice((prev) => prev || notice);
            setVoicePhase('idle');
            if (localSessionActiveRef.current && !isPausedRef.current) {
              scheduleLocalListenAfter(1100);
            }
          },
          onPlatformVoiceTip: (tip) => {
            if (!isOpenRef.current) return;
            setVoiceNotice((prev) => prev || tip);
          },
        }
      );
      return true;
    },
    [armLocalBargeIn, clearRecitationQueue, scheduleLocalListenAfter, setVoicePhase, stopBargeIn, stopHttpAudio, stopLocalListening]
  );

  const resolveQueueWithContext = useCallback(async (text: string): Promise<RecitationQueueResult | null> => {
    const explicitStart = extractRequestedPartIndex(text);
    const direct = await resolveRecitationQueue(text, focusAreaRef.current);
    if (direct) {
      lastMentionedSutraQueryRef.current = direct.title;
      if (explicitStart !== null) {
        return {
          ...direct,
          startIndex: Math.min(explicitStart, direct.parts.length - 1),
        };
      }
      return direct;
    }
    if (isReadAllDocumentsIntent(text)) {
      const allQueue = await resolveRecitationQueue('đọc hết các tài liệu từ đầu đến cuối', focusAreaRef.current);
      if (allQueue) {
        lastMentionedSutraQueryRef.current = allQueue.title;
        return allQueue;
      }
    }
    const bookmark = lastRecitationBookmarkRef.current;
    if (bookmark && explicitStart !== null) {
      return {
        ...bookmark.queue,
        startIndex: Math.min(explicitStart, bookmark.queue.parts.length - 1),
      };
    }
    if (lastMentionedSutraQueryRef.current) {
      const remembered = await resolveRecitationQueue(lastMentionedSutraQueryRef.current, focusAreaRef.current);
      if (remembered) {
        return {
          ...remembered,
          startIndex: explicitStart !== null ? Math.min(explicitStart, remembered.parts.length - 1) : remembered.startIndex,
        };
      }
    }
    const recent = [...recentTurnsRef.current].reverse();
    for (const turn of recent) {
      const fromHistory = await resolveRecitationQueue(turn.text, focusAreaRef.current);
      if (fromHistory) {
        lastMentionedSutraQueryRef.current = fromHistory.title;
        return {
          ...fromHistory,
          startIndex: explicitStart !== null ? Math.min(explicitStart, fromHistory.parts.length - 1) : fromHistory.startIndex,
        };
      }
    }
    return null;
  }, []);

  const startFullRecitation = useCallback(
    (queue: RecitationQueueResult, mode: 'live' | 'local' | 'http') => {
      clearRecitationQueue();
      isToolHandingOffRef.current = false;
      lastMentionedSutraQueryRef.current = queue.title;
      lastManualStepAtRef.current = Date.now();
      const runId = sutraRunIdRef.current + 1;
      sutraRunIdRef.current = runId;
      sutraQueueRef.current = {
        queue,
        currentIndex: queue.startIndex,
        mode,
        waitingTurnEnd: false,
        waitingAudioDrain: false,
        runId,
        partSentAtMs: Date.now(),
      };
      isPausedRef.current = false;
      setIsPaused(false);
      setWasInterrupted(false);
      setErrorHint(null);
      const startPart = queue.parts[queue.startIndex];
      onAppendTurnRef.current?.(
        'assistant',
        `**Bắt đầu đọc ${queue.title} từ phần ${queue.startIndex + 1}/${queue.parts.length}: ${startPart?.title || ''}.** Muốn chuyển chương mới, quay lại, đọc lại hay dừng đọc, con cứ nói hoặc bấm nút trên thanh tiến độ.`
      );
      playRecitationPartRef.current(queue.startIndex);
    },
    [clearRecitationQueue]
  );

  const handleLocalUserQuery = useCallback(
    async (question: string, fromMic = false) => {
      const clean = question.trim();
      if (!clean || !isOpenRef.current) return;

      const explicitPartJump = extractRequestedPartIndex(clean);
      const isExplicitCommand =
        isStopRecitationIntent(clean) ||
        isReadNextPartIntent(clean) ||
        isReadPrevPartIntent(clean) ||
        isRepeatCurrentPartIntent(clean) ||
        isAskingCurrentPartIntent(clean) ||
        isRestartFromBeginningIntent(clean) ||
        isReadAllDocumentsIntent(clean) ||
        explicitPartJump !== null ||
        extractDirectSayText(clean) !== null;

      // Ignore microphone picking up Thầy's own speaker output during Q&A or recitation
      if (fromMic && !isExplicitCommand) {
        const recentReply = lastAiSpokenTextRef.current;
        const activeSutra = sutraQueueRef.current;
        const currentPart = activeSutra?.queue.parts[activeSutra.currentIndex];
        const echoedSutra =
          currentPart &&
          isLikelyEchoOfText(clean, `${currentPart.title} ${currentPart.content}`);
        const echoedReply =
          recentReply &&
          Date.now() - lastAiSpokenAtRef.current < 15000 &&
          isLikelyEchoOfText(clean, recentReply);
        if (echoedSutra || echoedReply) {
          scheduleLocalListenAfter(600);
          return;
        }
      }

      lastUserFinalTextRef.current = clean;

      const currentRef = sutraQueueRef.current
        ? { queue: sutraQueueRef.current.queue, index: sutraQueueRef.current.currentIndex }
        : lastRecitationBookmarkRef.current;

      if (isAskingCurrentPartIntent(clean) && currentRef) {
        const part = currentRef.queue.parts[currentRef.index];
        setLastUserText(clean);
        setSpokenSubtitle(
          `Thầy đang ở phần ${currentRef.index + 1}/${currentRef.queue.parts.length} của ${currentRef.queue.shortTitle}: ${part?.title || ''}. Con bấm Trước / Phần tiếp hoặc nói "đọc tiếp chương mới" để chuyển ngay nhé.`
        );
        return;
      }

      if (isStopRecitationIntent(clean) && sutraQueueRef.current) {
        stopBargeIn();
        stopLocalListening();
        stopSpeaking();
        clearRecitationQueue();
        setLastUserText(clean);
        setSpokenSubtitle('Thầy tạm dừng đọc rồi. Khi nào con muốn nghe tiếp chương mới hoặc tâm sự gì, cứ nói nhé.');
        setVoicePhase('idle');
        scheduleLocalListenAfter(600);
        return;
      }

      if (handleDirectSayCommand(clean, 'local')) return;

      if (isReadNextPartIntent(clean) && stepRecitationRelative(1, 'local')) {
        setLastUserText(clean);
        return;
      }

      if (isReadPrevPartIntent(clean) && stepRecitationRelative(-1, 'local')) {
        setLastUserText(clean);
        return;
      }

      if (isRepeatCurrentPartIntent(clean) && stepRecitationRelative(0, 'local')) {
        setLastUserText(clean);
        return;
      }

      if (
        isRecitationIntent(clean) ||
        (explicitPartJump !== null && currentRef)
      ) {
        const queue = await resolveQueueWithContext(clean);
        if (!isOpenRef.current) return;
        if (queue) {
          if (
            sutraQueueRef.current &&
            sutraQueueRef.current.queue.chapterId === queue.chapterId &&
            explicitPartJump === null &&
            !isRestartFromBeginningIntent(clean)
          ) {
            stepRecitationRelative(1, 'local');
            return;
          }
          setLastUserText(clean);
          onAppendTurnRef.current?.('user', clean);
          startFullRecitation(queue, 'local');
          return;
        }
      }

      clearRecitationQueue();
      stopBargeIn();
      stopLocalListening();
      stopSpeaking();
      setErrorHint(null);
      setWasInterrupted(false);
      setLastUserText(clean);
      setVoicePhase('thinking');
      setSpokenSubtitle('Thầy đang lắng nghe điều con vừa nói...');

      let spokenReply = '';
      try {
        spokenReply = await onAskQuestion(clean);
      } catch {
        spokenReply =
          'A Di Đà Phật, Thầy nghe chưa rõ lắm, con thong thả nói lại một lần nữa nhé.';
      }
      if (!isOpenRef.current) return;

      lastAiSpokenTextRef.current = spokenReply;
      lastAiSpokenAtRef.current = Date.now();
      setSpokenSubtitle(spokenReply);
      if (!voiceOutRef.current) {
        setVoicePhase('idle');
        scheduleLocalListenAfter(850);
        return;
      }

      setVoicePhase('speaking');
      void speakBuddhistMaster(
        spokenReply,
        () => {
          if (!isOpenRef.current) return;
          setVoicePhase('speaking');
          armLocalBargeIn();
        },
        () => {
          if (!isOpenRef.current) return;
          lastAiSpokenAtRef.current = Date.now();
          stopBargeIn();
          setVoicePhase('idle');
          scheduleLocalListenAfter(850);
        },
        () => {
          if (!isOpenRef.current) return;
          stopBargeIn();
          setVoicePhase('idle');
          scheduleLocalListenAfter(850);
        },
        {
          alreadySpoken: true,
          maxChars: 2400,
          onNoMaleVoice: (notice) => {
            if (!isOpenRef.current) return;
            stopBargeIn();
            setVoiceNotice((prev) => prev || notice);
            setVoicePhase('idle');
            if (localSessionActiveRef.current && !isPausedRef.current) {
              scheduleLocalListenAfter(1100);
            }
          },
          onPlatformVoiceTip: (tip) => {
            if (!isOpenRef.current) return;
            setVoiceNotice((prev) => prev || tip);
          },
        }
      );
    },
    [armLocalBargeIn, clearRecitationQueue, handleDirectSayCommand, onAskQuestion, resolveQueueWithContext, scheduleLocalListenAfter, setVoicePhase, startFullRecitation, stepRecitationRelative, stopBargeIn, stopLocalListening]
  );

  useEffect(() => {
    handleLocalQueryRef.current = handleLocalUserQuery;
  }, [handleLocalUserQuery]);

  const startLocalFallback = useCallback(
    (showMissingKeyHint: boolean) => {
      setEngineState('local');
      if (showMissingKeyHint) {
        setVoiceNotice(MISSING_KEY_HINT);
      }
      localSessionActiveRef.current = true;
      isPausedRef.current = false;
      setIsPaused(false);
      beginLocalListening(false);
    },
    [beginLocalListening, setEngineState]
  );

  const switchToLocalPreservingRecitation = useCallback(
    (noticeMsg: string, skipGreetingSubtitle = false) => {
      if (!isOpenRef.current) return;
      clearResilienceTimers();
      isReconnectingRef.current = false;
      pendingGoAwayRef.current = false;
      resumeNextPartAfterReconnectRef.current = false;
      quotaExhaustedHitRef.current = false;
      isThinkingRef.current = false;

      if (vadCtrlRef.current) {
        vadCtrlRef.current.destroy();
        vadCtrlRef.current = null;
      }
      if (liveCtrlRef.current) {
        const old = liveCtrlRef.current;
        liveCtrlRef.current = null;
        isManualCloseRef.current = true;
        try {
          old.close();
        } catch {
          // ignore
        }
        isManualCloseRef.current = false;
      }
      stopHttpAudio();
      stopBargeIn();
      stopLocalListening();
      stopSpeaking();

      setLiveDisconnected(false);
      setLiveQuotaFallback(true);
      setErrorHint(null);
      setVoiceNotice(noticeMsg);
      setEngineState('local');
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;

      if (sutraQueueRef.current) {
        const nextRunId = sutraRunIdRef.current + 1;
        sutraRunIdRef.current = nextRunId;
        const resumeIdx = sutraQueueRef.current.currentIndex;
        sutraQueueRef.current = {
          ...sutraQueueRef.current,
          mode: 'local',
          waitingTurnEnd: false,
          waitingAudioDrain: false,
          runId: nextRunId,
          partSentAtMs: Date.now(),
        };
        playRecitationPartRef.current(resumeIdx);
        return;
      }

      if (!skipGreetingSubtitle) {
        setSpokenSubtitle(
          'AI trực tiếp tạm chạm giới hạn lượt gọi nên Thầy chuyển sang chế độ nội tại để tiếp tục đồng hành cùng con. Con cứ nói tiếp nhé.'
        );
      }
      beginLocalListening(false);
    },
    [
      beginLocalListening,
      clearResilienceTimers,
      setEngineState,
      stopBargeIn,
      stopHttpAudio,
      stopLocalListening,
    ]
  );

  // ===================== TIER 2: HTTP SPEAKING TURN (handsFreeMic + Gemini Charon TTS) =====================
  const callHttpTurnRef = useRef<
    (payload: {
      isGreeting?: boolean;
      text?: string;
      audioBase64?: string;
      audioMimeType?: string;
    }) => Promise<void>
  >(async () => {});

  const callHttpTurn = useCallback(
    async (payload: {
      isGreeting?: boolean;
      text?: string;
      audioBase64?: string;
      audioMimeType?: string;
    }) => {
      if (!isOpenRef.current) return;
      stopHttpAudio();
      vadCtrlRef.current?.pause();
      isThinkingRef.current = true;
      setErrorHint(null);
      setVoicePhase('thinking');
      if (payload.text) {
        setLastUserText(payload.text);
        setSpokenSubtitle('Thầy đang lắng nghe điều con vừa nói...');
      }

      const resumeVadIfReady = () => {
        if (!isOpenRef.current || engineRef.current !== 'http' || isPausedRef.current) return;
        setVoicePhase(vadCtrlRef.current ? 'listening' : 'idle');
        vadCtrlRef.current?.resume();
      };

      try {
        const clientApiKey = getClientGeminiKey();
        const res = await fetch('/api/ai/speaking-turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            voiceName: MALE_VOICE_NAME,
            scriptureContext: buildCompactScriptureContext(focusAreaRef.current),
            history: httpHistoryRef.current.slice(-6),
            ...(clientApiKey ? { clientApiKey } : {}),
            ...payload,
          }),
        });
        const data = (await res.json()) as {
          userTranscript?: string;
          spokenReplyVi?: string;
          teacherAudioBase64?: string | null;
          teacherAudioMimeType?: string | null;
          missingKey?: boolean;
          fallbackLocal?: boolean;
          error?: string;
        };

        if (!isOpenRef.current) return;

        if (data.missingKey) {
          vadCtrlRef.current?.destroy();
          vadCtrlRef.current = null;
          isThinkingRef.current = false;
          startLocalFallback(true);
          if (payload.text) {
            await handleLocalQueryRef.current(payload.text);
          }
          return;
        }

        const isQuotaErr =
          res.status === 429 ||
          /429|resource_exhausted|quota|giới hạn/i.test(String(data.error || ''));
        if (isQuotaErr || data.fallbackLocal || !data.spokenReplyVi) {
          isThinkingRef.current = false;
          switchToLocalPreservingRecitation(
            isQuotaErr
              ? 'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục không bị gián đoạn — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
              : 'Đường truyền AI tạm bận. Đã tự chuyển sang chế độ nội tại để con tiếp tục trò chuyện — bấm "Thử lại AI" sau ít phút để quay lại giọng nam Charon.',
            Boolean(payload.text)
          );
          if (payload.text) {
            await handleLocalQueryRef.current(payload.text);
          }
          return;
        }

        const userText = (data.userTranscript || payload.text || '').trim();
        if (userText && !payload.isGreeting) {
          setLastUserText(userText);
          httpHistoryRef.current.push({ role: 'user', text: userText });
          onAppendTurnRef.current?.('user', userText);
        }

        const replyText = data.spokenReplyVi.trim();
        httpHistoryRef.current.push({ role: 'ai', text: replyText });
        onAppendTurnRef.current?.('assistant', replyText);
        lastAiSpokenTextRef.current = replyText;
        lastAiSpokenAtRef.current = Date.now();
        setSpokenSubtitle(replyText);
        isThinkingRef.current = false;

        if (voiceOutRef.current && data.teacherAudioBase64) {
          const ctx = ensurePlaybackCtx();
          if (ctx.state === 'suspended') {
            await ctx.resume().catch(() => {});
          }
          const decoded = await ctx.decodeAudioData(
            base64ToArrayBuffer(data.teacherAudioBase64)
          );
          if (!isOpenRef.current) return;
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          src.connect(ctx.destination);
          httpAudioSrcRef.current = src;
          setVoicePhase('speaking');
          src.onended = () => {
            if (httpAudioSrcRef.current === src) httpAudioSrcRef.current = null;
            resumeVadIfReady();
          };
          src.start(0);
          return;
        }

        resumeVadIfReady();
      } catch {
        isThinkingRef.current = false;
        resumeVadIfReady();
      }
    },
    [ensurePlaybackCtx, setVoicePhase, startLocalFallback, stopHttpAudio, switchToLocalPreservingRecitation]
  );

  useEffect(() => {
    callHttpTurnRef.current = callHttpTurn;
  }, [callHttpTurn]);

  const startHttpFallbackMode = useCallback(
    async (stream: MediaStream | null, sharedCtx: AudioContext | null, skipGreeting = false) => {
      setEngineState('http');
      if (stream && !vadCtrlRef.current) {
        const controller = createHandsFreeMic({
          stream,
          sharedCtx,
          onLevel: (lvl) => {
            if (isOpenRef.current) setMicLevel(lvl);
          },
          onSpeechState: (speaking) => {
            if (!isOpenRef.current) return;
            if (speaking && phaseRef.current === 'speaking') {
              // Interrupt HTTP TTS playback immediately when user cuts in
              stopHttpAudio();
              setWasInterrupted(true);
            }
            if (speaking && !isThinkingRef.current) {
              setVoicePhase('listening');
            }
          },
          onUtterance: (wavBase64) => {
            if (
              engineRef.current !== 'http' ||
              isPausedRef.current ||
              isThinkingRef.current
            ) {
              return;
            }
            setWasInterrupted(false);
            void callHttpTurnRef.current({
              audioBase64: wavBase64,
              audioMimeType: 'audio/wav',
            });
          },
          minSpeechMs: 160,
          endSilenceMs: 450,
          maxUtteranceMs: 18000,
        });
        vadCtrlRef.current = controller;
        setVoicePhase('listening');
      } else {
        setVoicePhase('idle');
      }
      if (!skipGreeting) {
        await callHttpTurnRef.current({ isGreeting: true });
      }
    },
    [setEngineState, setVoicePhase, stopHttpAudio]
  );

  // ===================== TIER 1: GEMINI LIVE (Chinesestudy Thầy Trần / Charon) =====================
  const scheduleLiveReconnectRef = useRef<(reason: 'close' | 'goAway' | 'manual') => void>(() => {});

  const finalizeDanglingDrafts = useCallback(() => {
    const u = liveUserDraftRef.current.trim();
    if (u) {
      liveUserDraftRef.current = '';
      setTranscript('');
      setLastUserText(u);
      recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'user', text: u }];
      onAppendTurnRef.current?.('user', u);
    } else {
      setTranscript('');
    }
    const a = liveAiDraftRef.current.trim();
    if (a) {
      liveAiDraftRef.current = '';
      setSpokenSubtitle(a);
      recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'assistant', text: a }];
      onAppendTurnRef.current?.('assistant', a);
    }
  }, []);

  const connectLiveStream = useCallback(
    async (stream: MediaStream, playbackCtx: AudioContext, isReconnect: boolean): Promise<boolean> => {
      const clientApiKey = getClientGeminiKey();
      const baseInstruction = buildMonkLiveSystemInstruction(focusAreaRef.current);
      const savedHandle = isReconnect ? resumeHandleRef.current : null;

      // Build memory suffix only when opening a fresh socket without a server resumption handle
      const rawContinuity = recentTurnsRef.current
        .slice(-6)
        .map((t) => `${t.role === 'user' ? 'Con' : 'Thầy'}: ${t.text}`)
        .join('\n')
        .slice(-1800);
      const continuityNote =
        isReconnect && !savedHandle && rawContinuity
          ? `\n\n[NGỮ CẢNH CUỘC TRÒ CHUYỆN VỪA RỒI — TIẾP TỤC TỰ NHIÊN, KHÔNG CHÀO LẠI]:\n${rawContinuity}`
          : '';

      const greetingPrompt = sutraQueueRef.current
        ? undefined
        : !isReconnect
        ? 'Chào ngắn đúng 1 câu tiếng Việt ấm áp như vị sư hiền từ vừa mở lời lắng nghe: "A Di Đà Phật, con ngồi xuống thong thả, có chuyện gì cứ kể Thầy nghe nhé." Không đọc dấu ngoặc kép.'
        : !savedHandle
        ? 'Kết nối vừa nối lại sau một nhịp gián đoạn nhẹ. Đừng chào lại từ đầu; chỉ nói ngắn đúng 1 câu dịu dàng: "Thầy vẫn đang nghe con đây, con cứ nói tiếp nhé." Không đọc dấu ngoặc kép.'
        : undefined;

      const controller = await connectGeminiLiveMonkSession({
        voiceName: MALE_VOICE_NAME,
        systemInstruction: `${baseInstruction}${continuityNote}`,
        initialGreetingPrompt: greetingPrompt,
        focusArea: focusAreaRef.current,
        clientApiKey,
        playbackCtx,
        inputCtx: playbackCtx,
        micStream: stream,
        resumeHandle: savedHandle,
        onSessionResumptionHandle: (handle) => {
          resumeHandleRef.current = handle;
        },
        onGoAway: (timeLeft) => {
          if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) return;
          if (goAwayTimerRef.current !== null || pendingGoAwayRef.current) return;
          const match = String(timeLeft || '').match(/(\d+(?:\.\d+)?)/);
          const secs = match ? Number(match[1]) : 30;
          if (phaseRef.current === 'speaking' && secs > 6) {
            pendingGoAwayRef.current = true;
            // Defer WebSocket rotation until the current sutra part/sentence completes;
            // keep a safety deadline 5s before the server hard-closes the socket.
            const safetyMs = Math.max(2000, Math.round((secs - 5) * 1000));
            goAwayTimerRef.current = window.setTimeout(() => {
              goAwayTimerRef.current = null;
              pendingGoAwayRef.current = false;
              scheduleLiveReconnectRef.current('goAway');
            }, safetyMs);
            return;
          }
          // Rotate promptly when idle/listening or when server hard-close is imminent (<= 6s)
          goAwayTimerRef.current = window.setTimeout(() => {
            goAwayTimerRef.current = null;
            scheduleLiveReconnectRef.current('goAway');
          }, 250);
        },
        onStatus: (st) => {
          if (!isOpenRef.current || isManualCloseRef.current) return;
          if (st === 'live') {
            isReconnectingRef.current = false;
            pendingGoAwayRef.current = false;
            if (goAwayTimerRef.current !== null) {
              window.clearTimeout(goAwayTimerRef.current);
              goAwayTimerRef.current = null;
            }
            setLiveDisconnected(false);
            setLiveQuotaFallback(false);
            quotaExhaustedHitRef.current = false;
            setVoiceNotice(null);
            setErrorHint(null);
            setEngineState('live');
            setVoicePhase('listening');
            if (sutraQueueRef.current) {
              sutraQueueRef.current.mode = 'live';
              liveCtrlRef.current?.setRecitationMode(true);
            }
            const mustSendNextAfterGoAway = resumeNextPartAfterReconnectRef.current;
            resumeNextPartAfterReconnectRef.current = false;
            // Resend current part if resumption handle was missing (fresh reset) OR
            // if a deferred goAway rotated cleanly between parts before sending the next part.
            if (
              isReconnect &&
              (mustSendNextAfterGoAway || !savedHandle) &&
              sutraQueueRef.current &&
              !isPausedRef.current
            ) {
              const resumePartIdx = sutraQueueRef.current.currentIndex;
              const expectedRunId = sutraQueueRef.current.runId;
              window.setTimeout(() => {
                if (
                  isOpenRef.current &&
                  !isPausedRef.current &&
                  sutraQueueRef.current?.runId === expectedRunId &&
                  liveCtrlRef.current
                ) {
                  playRecitationPartRef.current(resumePartIdx);
                }
              }, 500);
            }
            if (liveHealthyTimerRef.current !== null) {
              window.clearTimeout(liveHealthyTimerRef.current);
            }
            // Reset retry budget after 25s of stable conversation so long talks never exhaust retries
            liveHealthyTimerRef.current = window.setTimeout(() => {
              reconnectAttemptsRef.current = 0;
              liveHealthyTimerRef.current = null;
            }, 25000);
          } else if (st === 'closed') {
            if (liveHealthyTimerRef.current !== null) {
              window.clearTimeout(liveHealthyTimerRef.current);
              liveHealthyTimerRef.current = null;
            }
            liveCtrlRef.current = null;
            finalizeDanglingDrafts();
            if (!isPausedRef.current && !isReconnectingRef.current) {
              scheduleLiveReconnectRef.current('close');
            }
          }
        },
        onUserLevel: (lvl) => {
          if (isOpenRef.current) setMicLevel(lvl);
        },
        onUserTranscript: (chunk, final) => {
          if (!isOpenRef.current) return;
          if (chunk) {
            liveUserDraftRef.current = `${liveUserDraftRef.current}${chunk}`;
            setTranscript(liveUserDraftRef.current.trim());
          }
          if (final && liveUserDraftRef.current.trim()) {
            const text = liveUserDraftRef.current.trim();
            liveUserDraftRef.current = '';
            setTranscript('');

            // Ignore phone speaker echo picked up by the mic during BOTH sutra recitation AND normal Q&A,
            // while NEVER dropping explicit user commands.
            const activeState = sutraQueueRef.current;
            const explicitPartCheck = extractRequestedPartIndex(text);
            const isExplicitCommand =
              isStopRecitationIntent(text) ||
              isReadNextPartIntent(text) ||
              isReadPrevPartIntent(text) ||
              isRepeatCurrentPartIntent(text) ||
              isAskingCurrentPartIntent(text) ||
              isRestartFromBeginningIntent(text) ||
              isReadAllDocumentsIntent(text) ||
              explicitPartCheck !== null ||
              extractDirectSayText(text) !== null;
            if (!isExplicitCommand) {
              const currentPart = activeState?.queue.parts[activeState.currentIndex];
              const echoedSutra =
                currentPart &&
                isLikelyEchoOfText(text, `${currentPart.title} ${currentPart.content}`);
              const echoedReply =
                lastAiSpokenTextRef.current &&
                Date.now() - lastAiSpokenAtRef.current < 15000 &&
                isLikelyEchoOfText(text, lastAiSpokenTextRef.current);
              if (echoedSutra || echoedReply) {
                return;
              }
            }

            liveAiDraftRef.current = '';
            lastUserFinalTextRef.current = text;
            setLastUserText(text);
            recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'user', text }];
            onAppendTurnRef.current?.('user', text);

            // Remember mentioned sutra name even if user hasn't asked to read yet
            void resolveRecitationQueue(text, focusAreaRef.current).then((mentioned) => {
              if (mentioned && mentioned.chapterId !== 'full-library') {
                lastMentionedSutraQueryRef.current = mentioned.title;
              }
            });

            const currentRef = sutraQueueRef.current
              ? { queue: sutraQueueRef.current.queue, index: sutraQueueRef.current.currentIndex }
              : lastRecitationBookmarkRef.current;

            if (isAskingCurrentPartIntent(text) && currentRef) {
              const part = currentRef.queue.parts[currentRef.index];
              setSpokenSubtitle(
                `Thầy đang ở phần ${currentRef.index + 1}/${currentRef.queue.parts.length} của ${currentRef.queue.shortTitle}: ${part?.title || ''}.`
              );
              return;
            }
            if (isStopRecitationIntent(text) && sutraQueueRef.current) {
              clearRecitationQueue();
              liveCtrlRef.current?.interruptPlayback();
              setSpokenSubtitle('Thầy tạm dừng đọc rồi. Khi nào con muốn nghe tiếp chương mới hoặc tâm sự gì, cứ nói nhé.');
              return;
            }
            if (handleDirectSayCommand(text, 'live')) {
              return;
            }
            if (isReadNextPartIntent(text) && stepRecitationRelative(1, 'live')) {
              return;
            }
            if (isReadPrevPartIntent(text) && stepRecitationRelative(-1, 'live')) {
              return;
            }
            if (isRepeatCurrentPartIntent(text) && stepRecitationRelative(0, 'live')) {
              return;
            }
            if (text.length < 180 && (isRecitationIntent(text) || (explicitPartCheck !== null && currentRef))) {
              void resolveQueueWithContext(text).then((queue) => {
                if (!queue || !isOpenRef.current || engineRef.current !== 'live' || !liveCtrlRef.current) return;
                // Do not loop back to Phẩm 1 if already actively reading this exact sutra without specifying a chapter!
                if (
                  sutraQueueRef.current &&
                  sutraQueueRef.current.queue.chapterId === queue.chapterId &&
                  explicitPartCheck === null &&
                  !isRestartFromBeginningIntent(text)
                ) {
                  return;
                }
                startFullRecitation(queue, 'live');
              });
              return;
            }
            if (sutraQueueRef.current && text.length >= 8) {
              // Clears active auto-advance queue while keeping lastRecitationBookmarkRef intact!
              clearRecitationQueue();
            }
          }
        },
        onAiTranscript: (chunk, final) => {
          if (!isOpenRef.current) return;
          if (chunk) {
            const prevDraft = liveAiDraftRef.current;
            const prevTrim = prevDraft.trim();
            const chunkTrim = chunk.trim();
            if (!prevDraft) {
              isFollowingSubtitleRef.current = true;
            }
            // Handle cumulative snapshot chunks cleanly instead of duplicating the whole paragraph
            if (prevTrim.length >= 16 && chunkTrim.startsWith(prevTrim)) {
              liveAiDraftRef.current = chunk;
            } else {
              liveAiDraftRef.current = `${prevDraft}${chunk}`;
            }
            const nextText = liveAiDraftRef.current.trim();
            lastAiSpokenTextRef.current = nextText;
            lastAiSpokenAtRef.current = Date.now();
            setSpokenSubtitle(nextText);
          }
          if (final && liveAiDraftRef.current.trim()) {
            const reply = liveAiDraftRef.current.trim();
            liveAiDraftRef.current = '';
            lastAiSpokenTextRef.current = reply;
            lastAiSpokenAtRef.current = Date.now();
            setSpokenSubtitle(reply);
            recentTurnsRef.current = [...recentTurnsRef.current.slice(-5), { role: 'assistant', text: reply }];
            onAppendTurnRef.current?.('assistant', reply);
          }
        },
        onAiSpeaking: (speaking) => {
          if (!isOpenRef.current) return;
          if (speaking) {
            setVoicePhase('speaking');
          } else {
            const q = sutraQueueRef.current;
            if (q?.mode === 'live') {
              q.waitingAudioDrain = false;
              if (
                !q.waitingTurnEnd &&
                Date.now() - q.partSentAtMs >= 1000 &&
                !isPausedRef.current &&
                !isReconnectingRef.current
              ) {
                if (pendingGoAwayRef.current) {
                  pendingGoAwayRef.current = false;
                  if (goAwayTimerRef.current !== null) {
                    window.clearTimeout(goAwayTimerRef.current);
                    goAwayTimerRef.current = null;
                  }
                  const nextIdx = q.currentIndex + 1;
                  if (nextIdx < q.queue.parts.length) {
                    q.currentIndex = nextIdx;
                    q.waitingTurnEnd = false;
                    q.waitingAudioDrain = false;
                    resumeNextPartAfterReconnectRef.current = true;
                  } else {
                    playRecitationPartRef.current(nextIdx);
                  }
                  scheduleLiveReconnectRef.current('goAway');
                  return;
                }
                scheduleAdvanceRecitationRef.current(950);
                return;
              }
            }
            if (
              !sutraQueueRef.current &&
              pendingGoAwayRef.current &&
              !isPausedRef.current &&
              !isReconnectingRef.current
            ) {
              pendingGoAwayRef.current = false;
              if (goAwayTimerRef.current !== null) {
                window.clearTimeout(goAwayTimerRef.current);
                goAwayTimerRef.current = null;
              }
              scheduleLiveReconnectRef.current('goAway');
              return;
            }
            if (engineRef.current === 'live' && !isPausedRef.current && !isReconnectingRef.current) {
              setVoicePhase('listening');
            }
          }
        },
        onTurnComplete: () => {
          if (!isOpenRef.current) return;
          const q = sutraQueueRef.current;
          if (q && q.mode === 'live' && q.waitingTurnEnd) {
            // Ignore stale turnComplete events arriving immediately after sending a part
            if (Date.now() - q.partSentAtMs < 1000) return;
            q.waitingTurnEnd = false;
            if ((!q.waitingAudioDrain || phaseRef.current !== 'speaking') && !isPausedRef.current && !isReconnectingRef.current) {
              if (pendingGoAwayRef.current) {
                pendingGoAwayRef.current = false;
                if (goAwayTimerRef.current !== null) {
                  window.clearTimeout(goAwayTimerRef.current);
                  goAwayTimerRef.current = null;
                }
                const nextIdx = q.currentIndex + 1;
                if (nextIdx < q.queue.parts.length) {
                  q.currentIndex = nextIdx;
                  q.waitingTurnEnd = false;
                  q.waitingAudioDrain = false;
                  resumeNextPartAfterReconnectRef.current = true;
                } else {
                  playRecitationPartRef.current(nextIdx);
                }
                scheduleLiveReconnectRef.current('goAway');
                return;
              }
              scheduleAdvanceRecitationRef.current(950);
            }
            return;
          }
          if (
            !sutraQueueRef.current &&
            pendingGoAwayRef.current &&
            phaseRef.current !== 'speaking' &&
            !isPausedRef.current &&
            !isReconnectingRef.current
          ) {
            pendingGoAwayRef.current = false;
            if (goAwayTimerRef.current !== null) {
              window.clearTimeout(goAwayTimerRef.current);
              goAwayTimerRef.current = null;
            }
            scheduleLiveReconnectRef.current('goAway');
          }
        },
        onToolRecitationTrigger: (query) => {
          if (!isOpenRef.current || engineRef.current !== 'live' || !liveCtrlRef.current) return false;
          if (isReadNextPartIntent(query) && stepRecitationRelative(1, 'live')) {
            return true;
          }
          if (isReadPrevPartIntent(query) && stepRecitationRelative(-1, 'live')) {
            return true;
          }
          if (isRepeatCurrentPartIntent(query) && stepRecitationRelative(0, 'live')) {
            return true;
          }
          if (isToolHandingOffRef.current) return true;
          if (!isRecitationIntent(lastUserFinalTextRef.current) && !isRecitationIntent(query)) {
            return false;
          }
          const explicitIdx = extractRequestedPartIndex(query);
          isToolHandingOffRef.current = true;
          void resolveQueueWithContext(query).then((queue) => {
            if (!queue || !isOpenRef.current || engineRef.current !== 'live' || !liveCtrlRef.current) {
              isToolHandingOffRef.current = false;
              return;
            }
            const active = sutraQueueRef.current;
            // Suppress duplicate restart of the exact same book unless user asked to jump or restart
            if (
              active &&
              active.queue.chapterId === queue.chapterId &&
              explicitIdx === null &&
              !isRestartFromBeginningIntent(query)
            ) {
              isToolHandingOffRef.current = false;
              return;
            }
            window.setTimeout(() => {
              if (!isOpenRef.current || engineRef.current !== 'live' || !liveCtrlRef.current) {
                isToolHandingOffRef.current = false;
                return;
              }
              startFullRecitation(queue, 'live');
            }, 120);
          });
          return true;
        },
        onInterrupted: () => {
          if (!isOpenRef.current) return;
          liveAiDraftRef.current = '';
          if (sutraQueueRef.current) {
            clearRecitationQueue();
          }
        },
        onError: (msg) => {
          if (msg === QUOTA_EXHAUSTED_ERROR) {
            quotaExhaustedHitRef.current = true;
            return;
          }
          if (isOpenRef.current && !isReconnectingRef.current) {
            setErrorHint(msg);
          }
        },
      });

      liveCtrlRef.current = controller;
      controller.setRecitationMode(Boolean(sutraQueueRef.current));
      setEngineState('live');
      return true;
    },
    [clearRecitationQueue, finalizeDanglingDrafts, handleDirectSayCommand, resolveQueueWithContext, setEngineState, setVoicePhase, startFullRecitation, stepRecitationRelative]
  );

  const scheduleLiveReconnect = useCallback(
    (reason: 'close' | 'goAway' | 'manual') => {
      if (!isOpenRef.current || isPausedRef.current) return;
      if (isReconnectingRef.current) return;

      if (reason === 'manual') {
        reconnectAttemptsRef.current = 0;
        isManualCloseRef.current = false;
        quotaExhaustedHitRef.current = false;
      }

      if (reason !== 'manual' && (quotaExhaustedHitRef.current || reconnectAttemptsRef.current >= 5)) {
        const isQuota = quotaExhaustedHitRef.current;
        switchToLocalPreservingRecitation(
          isQuota
            ? 'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục nghe/đọc không bị gián đoạn — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
            : 'Kết nối AI tạm gián đoạn. Đã tự chuyển sang chế độ nội tại để con tiếp tục nghe/đọc không bị ngắt quãng — bấm "Thử lại AI" để quay lại giọng nam Charon.'
        );
        return;
      }

      isReconnectingRef.current = true;
      setLiveDisconnected(false);
      finalizeDanglingDrafts();

      if (liveCtrlRef.current) {
        const old = liveCtrlRef.current;
        liveCtrlRef.current = null;
        // Temporarily mark manual while rotating socket so old.onclose doesn't double-schedule
        isManualCloseRef.current = true;
        try {
          old.close();
        } catch {
          // ignore
        }
        isManualCloseRef.current = false;
      }

      const attempt = reconnectAttemptsRef.current;
      reconnectAttemptsRef.current = attempt + 1;
      const delayMs = reason === 'goAway' || reason === 'manual' ? 200 : [450, 1100, 2200, 3500, 5000][attempt] ?? 3000;

      setVoicePhase('connecting');
      setErrorHint(null);

      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      reconnectTimerRef.current = window.setTimeout(async () => {
        reconnectTimerRef.current = null;
        if (!isOpenRef.current || isManualCloseRef.current || isPausedRef.current) {
          isReconnectingRef.current = false;
          return;
        }
        const playbackCtx = ensurePlaybackCtx();
        const { stream } = await ensureMicStream();
        if (!isOpenRef.current || !stream) {
          isReconnectingRef.current = false;
          switchToLocalPreservingRecitation(
            'Không thể mở lại micro trực tiếp. Đã chuyển sang chế độ nội tại để con tiếp tục — bấm "Thử lại AI" khi sẵn sàng.'
          );
          return;
        }
        try {
          await connectLiveStream(stream, playbackCtx, true);
          isReconnectingRef.current = false;
        } catch (err) {
          if (err instanceof Error && err.message === QUOTA_EXHAUSTED_ERROR) {
            isReconnectingRef.current = false;
            switchToLocalPreservingRecitation(
              'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục nghe/đọc không bị gián đoạn — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
            );
            return;
          }
          // If resumeHandle expired, drop it once and retry fresh keeping recentTurns context
          if (resumeHandleRef.current) {
            resumeHandleRef.current = null;
            try {
              await connectLiveStream(stream, playbackCtx, true);
              isReconnectingRef.current = false;
              return;
            } catch (retryErr) {
              if (retryErr instanceof Error && retryErr.message === QUOTA_EXHAUSTED_ERROR) {
                isReconnectingRef.current = false;
                switchToLocalPreservingRecitation(
                  'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục nghe/đọc không bị gián đoạn — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
                );
                return;
              }
            }
          }
          isReconnectingRef.current = false;
          scheduleLiveReconnectRef.current('close');
        }
      }, delayMs);
    },
    [connectLiveStream, ensureMicStream, ensurePlaybackCtx, finalizeDanglingDrafts, setVoicePhase, switchToLocalPreservingRecitation]
  );

  useEffect(() => {
    scheduleLiveReconnectRef.current = scheduleLiveReconnect;
  }, [scheduleLiveReconnect]);

  const retryLiveAiFromFallback = useCallback(() => {
    unlockSpeechAudio();
    localSessionActiveRef.current = false;
    isPausedRef.current = false;
    setIsPaused(false);
    setLiveQuotaFallback(false);
    quotaExhaustedHitRef.current = false;
    setVoiceNotice(null);
    setErrorHint(null);
    stopBargeIn();
    stopLocalListening();
    stopSpeaking();
    stopHttpAudio();
    if (vadCtrlRef.current) {
      vadCtrlRef.current.destroy();
      vadCtrlRef.current = null;
    }
    if (sutraQueueRef.current) {
      resumeHandleRef.current = null;
      resumeNextPartAfterReconnectRef.current = true;
    }
    scheduleLiveReconnect('manual');
  }, [scheduleLiveReconnect, stopBargeIn, stopHttpAudio, stopLocalListening]);

  const startConversation = useCallback(async () => {
    if (!isOpenRef.current) return;
    stopAll();
    isManualCloseRef.current = false;
    isPausedRef.current = false;
    setIsPaused(false);
    setLiveDisconnected(false);
    setLiveQuotaFallback(false);
    quotaExhaustedHitRef.current = false;
    setErrorHint(null);
    setVoiceNotice(null);
    setTranscript('');
    setLastUserText('');
    liveAiDraftRef.current = '';
    isFollowingSubtitleRef.current = true;
    setSpokenSubtitle(GREETING_TEXT);
    setVoicePhase('connecting');

    const playbackCtx = ensurePlaybackCtx();
    const clientApiKey = getClientGeminiKey();

    // Pre-check if any Gemini key exists (server env or user's AI Key box) before grabbing AudioWorklet
    let probeMissingKey = false;
    let probeQuotaHit = false;
    try {
      const probeRes = await fetch('/api/ai/live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voiceName: MALE_VOICE_NAME,
          ...(clientApiKey ? { clientApiKey } : {}),
        }),
      });
      const probeData = (await probeRes.json()) as { missingKey?: boolean; error?: string };
      if (probeData.missingKey) probeMissingKey = true;
      if (
        probeRes.status === 429 ||
        /429|resource_exhausted|quota|giới hạn/i.test(String(probeData.error || ''))
      ) {
        probeQuotaHit = true;
      }
    } catch {
      // Network issue — fall back cleanly
      startLocalFallback(false);
      return;
    }

    if (!isOpenRef.current) return;
    if (probeMissingKey) {
      startLocalFallback(true);
      return;
    }
    if (probeQuotaHit) {
      switchToLocalPreservingRecitation(
        'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
      );
      return;
    }

    const { stream, error: micError } = await ensureMicStream();
    if (!isOpenRef.current) {
      stream?.getTracks().forEach((t) => t.stop());
      return;
    }
    if (!stream) {
      setErrorHint(
        micError ||
          'Chưa mở được micro trên thiết bị. Con vẫn có thể gõ lời tâm sự bên dưới để nghe Thầy đáp.'
      );
      await startHttpFallbackMode(null, playbackCtx, true);
      return;
    }

    try {
      await connectLiveStream(stream, playbackCtx, false);
    } catch (err) {
      if (!isOpenRef.current) return;
      if (err instanceof Error && err.message === MISSING_GEMINI_KEY_ERROR) {
        startLocalFallback(true);
        return;
      }
      if (err instanceof Error && err.message === QUOTA_EXHAUSTED_ERROR) {
        switchToLocalPreservingRecitation(
          'AI trực tiếp tạm chạm giới hạn lượt gọi. Đã tự chuyển sang chế độ nội tại để con tiếp tục — bấm "Thử lại AI" khi muốn quay lại giọng nam Charon.'
        );
        return;
      }
      // Seamless automatic fallback to HTTP speaking-turn with Charon male voice
      await startHttpFallbackMode(stream, playbackCtx, false);
    }
  }, [
    connectLiveStream,
    ensureMicStream,
    ensurePlaybackCtx,
    setVoicePhase,
    startHttpFallbackMode,
    startLocalFallback,
    stopAll,
    switchToLocalPreservingRecitation,
  ]);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (!isOpen) {
      stopAll();
      return;
    }
    httpHistoryRef.current = [];
    void startConversation();
    return () => {
      stopAll();
    };
  }, [isOpen, startConversation, stopAll]);

  const handlePortraitTap = () => {
    unlockSpeechAudio();
    if (
      playbackCtxRef.current &&
      playbackCtxRef.current.state !== 'closed' &&
      playbackCtxRef.current.state !== 'running'
    ) {
      void playbackCtxRef.current.resume().catch(() => {});
    }

    if (engineRef.current === 'live') {
      if (phase === 'speaking') {
        liveCtrlRef.current?.interruptPlayback();
        setWasInterrupted(true);
        setVoicePhase('listening');
      }
      return;
    }

    if (engineRef.current === 'http') {
      if (phase === 'speaking') {
        stopHttpAudio();
        setWasInterrupted(true);
        if (!isPausedRef.current && vadCtrlRef.current) {
          vadCtrlRef.current.resume();
          setVoicePhase('listening');
        }
      }
      return;
    }

    if (phase === 'thinking') return;
    if (phase === 'speaking') {
      stopBargeIn();
      stopSpeaking();
      isPausedRef.current = false;
      setIsPaused(false);
      beginLocalListening(true);
      return;
    }
    if (phase === 'listening' && transcript.trim()) {
      stopLocalListening();
      void handleLocalUserQuery(transcript.trim());
      return;
    }
    if (liveDisconnected) {
      isPausedRef.current = false;
      setIsPaused(false);
      scheduleLiveReconnect('manual');
      return;
    }
    if (isPaused || phase === 'idle') {
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;
      beginLocalListening(false);
    }
  };

  const handleTogglePause = () => {
    unlockSpeechAudio();
    const nextPaused = !isPaused;
    isPausedRef.current = nextPaused;
    setIsPaused(nextPaused);

    if (liveDisconnected && !nextPaused) {
      scheduleLiveReconnect('manual');
      return;
    }

    if (engineRef.current === 'live') {
      liveCtrlRef.current?.setMuted(nextPaused);
      if (nextPaused) {
        if (sutraAdvanceTimerRef.current !== null) {
          window.clearTimeout(sutraAdvanceTimerRef.current);
          sutraAdvanceTimerRef.current = null;
        }
        liveCtrlRef.current?.interruptPlayback();
        setVoicePhase('idle');
      } else {
        setVoicePhase('listening');
        if (sutraQueueRef.current && liveCtrlRef.current) {
          playRecitationPartRef.current(sutraQueueRef.current.currentIndex);
        }
      }
      return;
    }

    if (engineRef.current === 'http') {
      if (nextPaused) {
        vadCtrlRef.current?.pause();
        stopHttpAudio();
        setVoicePhase('idle');
      } else if (vadCtrlRef.current) {
        vadCtrlRef.current.resume();
        setVoicePhase('listening');
      }
      return;
    }

    if (nextPaused) {
      localSessionActiveRef.current = false;
      stopBargeIn();
      stopLocalListening();
      stopSpeaking();
      setWasInterrupted(false);
      setVoicePhase('idle');
    } else {
      localSessionActiveRef.current = true;
      silentRetryCountRef.current = 0;
      networkRetryCountRef.current = 0;
      beginLocalListening(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualText.trim();
    if (!clean || phase === 'thinking') return;
    unlockSpeechAudio();
    if (
      playbackCtxRef.current &&
      playbackCtxRef.current.state !== 'closed' &&
      playbackCtxRef.current.state !== 'running'
    ) {
      void playbackCtxRef.current.resume().catch(() => {});
    }
    setManualText('');

    const targetMode: 'live' | 'local' | 'http' =
      engineRef.current === 'live' && liveCtrlRef.current
        ? 'live'
        : engineRef.current === 'http'
        ? 'http'
        : 'local';
    const currentRef = sutraQueueRef.current
      ? { queue: sutraQueueRef.current.queue, index: sutraQueueRef.current.currentIndex }
      : lastRecitationBookmarkRef.current;

    if (isAskingCurrentPartIntent(clean) && currentRef) {
      const part = currentRef.queue.parts[currentRef.index];
      setLastUserText(clean);
      setSpokenSubtitle(
        `Thầy đang ở phần ${currentRef.index + 1}/${currentRef.queue.parts.length} của ${currentRef.queue.shortTitle}: ${part?.title || ''}.`
      );
      return;
    }

    if (isStopRecitationIntent(clean) && sutraQueueRef.current) {
      clearRecitationQueue();
      liveCtrlRef.current?.interruptPlayback();
      stopHttpAudio();
      stopSpeaking();
      setLastUserText(clean);
      setSpokenSubtitle('Thầy tạm dừng đọc rồi. Khi nào con muốn nghe tiếp chương mới hoặc tâm sự gì, cứ nói nhé.');
      setVoicePhase(engineRef.current === 'live' ? 'listening' : 'idle');
      return;
    }

    if (handleDirectSayCommand(clean, targetMode)) {
      return;
    }

    if (isReadNextPartIntent(clean) && stepRecitationRelative(1, targetMode)) {
      setLastUserText(clean);
      return;
    }

    if (isReadPrevPartIntent(clean) && stepRecitationRelative(-1, targetMode)) {
      setLastUserText(clean);
      return;
    }

    if (isRepeatCurrentPartIntent(clean) && stepRecitationRelative(0, targetMode)) {
      setLastUserText(clean);
      return;
    }

    const explicitPartJump = extractRequestedPartIndex(clean);
    if (isRecitationIntent(clean) || (explicitPartJump !== null && currentRef)) {
      lastUserFinalTextRef.current = clean;
      void resolveQueueWithContext(clean).then((queue) => {
        if (!isOpenRef.current) return;
        if (queue) {
          if (
            sutraQueueRef.current &&
            sutraQueueRef.current.queue.chapterId === queue.chapterId &&
            explicitPartJump === null &&
            !isRestartFromBeginningIntent(clean)
          ) {
            stepRecitationRelative(1, targetMode);
            return;
          }
          setLastUserText(clean);
          onAppendTurnRef.current?.('user', clean);
          startFullRecitation(queue, targetMode === 'http' ? 'local' : targetMode);
          return;
        }
        if (targetMode === 'live' && liveCtrlRef.current) {
          setLastUserText(clean);
          onAppendTurnRef.current?.('user', clean);
          liveAiDraftRef.current = '';
          isFollowingSubtitleRef.current = true;
          setSpokenSubtitle('Thầy đang lắng nghe điều con vừa nói...');
          setVoicePhase('thinking');
          liveCtrlRef.current.sendText(clean);
        } else if (targetMode === 'http') {
          void callHttpTurn({ text: clean });
        } else {
          void handleLocalUserQuery(clean);
        }
      });
      return;
    }

    clearRecitationQueue();

    if (engineRef.current === 'live' && liveCtrlRef.current) {
      setLastUserText(clean);
      onAppendTurnRef.current?.('user', clean);
      liveAiDraftRef.current = '';
      isFollowingSubtitleRef.current = true;
      setSpokenSubtitle('Thầy đang lắng nghe điều con vừa nói...');
      setVoicePhase('thinking');
      liveCtrlRef.current.sendText(clean);
      return;
    }

    if (engineRef.current === 'http') {
      void callHttpTurn({ text: clean });
      return;
    }

    if (micGrantedRef.current) {
      isPausedRef.current = false;
      setIsPaused(false);
      localSessionActiveRef.current = true;
    }
    void handleLocalUserQuery(clean);
  };

  const handleClose = () => {
    stopAll();
    onClose();
  };

  if (!isOpen) return null;

  const statusText =
    phase === 'connecting'
      ? isReconnectingRef.current
        ? 'Đang tự nối lại với Thầy...'
        : 'Đang kết nối trực tiếp với Thầy...'
      : phase === 'listening'
      ? wasInterrupted
        ? 'Thầy dừng lại lắng nghe con...'
        : engine === 'live'
        ? 'Trò chuyện trực tiếp (giọng nam Charon) · Đang nghe'
        : engine === 'http'
        ? 'Trò chuyện AI trực tiếp · Đang nghe'
        : 'Đang mở micro · Thầy đang lắng nghe con'
      : phase === 'thinking'
      ? 'Thầy đang nghĩ câu trả lời...'
      : phase === 'speaking'
      ? 'Thầy đang nói — con cứ nói chen vào để ngắt lời'
      : liveDisconnected
      ? 'Kết nối tạm gián đoạn — bấm Kết nối lại'
      : isPaused
      ? 'Đã tạm dừng micro'
      : 'Nhập lời tâm sự bên dưới để nói cùng Thầy';

  const statusBadgeClass =
    phase === 'listening'
      ? 'bg-emerald-900/60 border-emerald-400/50 text-emerald-100'
      : phase === 'thinking' || phase === 'connecting'
      ? 'bg-amber-900/60 border-amber-400/50 text-amber-100'
      : phase === 'speaking'
      ? 'bg-[#5D4037]/80 border-[#C5A059]/70 text-[#FFF5DC]'
      : 'bg-[#2C1E17]/70 border-[#C5A059]/40 text-[#EFE6D8]';

  const bargeScale = phase === 'speaking' ? 1 + micLevel * 0.08 : 1;
  const canPauseMic =
    engine === 'live' ||
    engine === 'http' ||
    (engine === 'local' && isVoiceInputSupported());

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#231812] via-[#2F2018] to-[#1D140F] text-[#FAF7F2] animate-fade-in overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Trò Chuyện Trực Tiếp cùng Nhà Sư Khai Tâm"
    >
      {/* Subtle Ambient Warm Temple Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(197, 160, 89, 0.34) 0%, rgba(197, 160, 89, 0.08) 38%, transparent 68%)',
        }}
      />

      {/* Top Bar (No Bell Button) */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-[#C5A059]/20 bg-[#1D140F]/60 backdrop-blur-xs shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-[#C5A059] shadow-[0_0_8px_rgba(197,160,89,0.9)] shrink-0" />
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-sm sm:text-base tracking-wide text-[#F6E8C8] leading-tight truncate">
              Trò Chuyện Trực Tiếp · Thầy Khai Tâm
            </h2>
            <p className="text-[10.5px] text-[#C8B79E] truncate">
              Chuyên đề: {FOCUS_LABELS[focusArea]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !isVoiceOutEnabled;
              setIsVoiceOutEnabled(next);
              if (!next) {
                stopBargeIn();
                stopSpeaking();
                stopHttpAudio();
                liveCtrlRef.current?.interruptPlayback();
              }
            }}
            title={isVoiceOutEnabled ? 'Tắt giọng đọc của Thầy' : 'Bật giọng đọc của Thầy'}
            className={`p-1.5 sm:p-2 rounded-full border transition-all cursor-pointer ${
              isVoiceOutEnabled
                ? 'border-[#C5A059]/35 bg-[#3E2723]/60 hover:bg-[#5D4037]/80 text-[#E8CFA0]'
                : 'border-red-300/40 bg-red-950/60 text-red-200'
            }`}
          >
            {isVoiceOutEnabled ? (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            title="Quay lại Vấn Đạo"
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full border border-[#C5A059]/35 bg-[#3E2723]/70 hover:bg-[#5D4037] text-[#FAF7F2] text-xs font-medium transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Đóng</span>
          </button>
        </div>
      </div>

      {/* Main Centerpiece — Pure Hands-Free AI Teacher Engine with Meditating Monk Portrait */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-4 py-2.5 gap-3">
        {/* Live Status Pill */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-all shrink-0 text-center ${statusBadgeClass}`}
        >
          {phase === 'thinking' || phase === 'connecting' ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-300 shrink-0" />
          ) : phase === 'listening' ? (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          ) : phase === 'speaking' ? (
            <span className="flex items-center gap-0.5 h-3 shrink-0">
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar" />
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar [animation-delay:150ms]" />
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar [animation-delay:300ms]" />
            </span>
          ) : (
            <span className="w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
          )}
          <span>{statusText}</span>
        </div>

        {/* Breathing Meditating Monk Portrait (optional tap to interrupt or resume) */}
        <button
          type="button"
          onClick={handlePortraitTap}
          disabled={phase === 'thinking' || phase === 'connecting'}
          className="relative flex items-center justify-center shrink-0 cursor-pointer focus:outline-hidden disabled:cursor-default"
          title={
            phase === 'speaking'
              ? 'Nói chen vào hoặc chạm nhẹ để ngắt lời Thầy'
              : isPaused
              ? 'Chạm nhẹ để tiếp tục lắng nghe'
              : 'Thầy Khai Tâm đang tĩnh tọa lắng nghe con'
          }
        >
          {(phase === 'listening' || phase === 'speaking') && (
            <>
              <div
                className={`absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 ${
                  phase === 'listening' ? 'border-emerald-400/50' : 'border-[#C5A059]/60'
                } animate-halo-ripple pointer-events-none`}
              />
              <div
                className={`absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border ${
                  phase === 'listening' ? 'border-emerald-300/40' : 'border-[#E8CFA0]/45'
                } animate-halo-ripple-delayed pointer-events-none`}
              />
            </>
          )}

          {phase === 'speaking' && micLevel > 0.12 && (
            <div
              className="absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 border-emerald-400/70 pointer-events-none transition-transform duration-100"
              style={{
                transform: `scale(${bargeScale})`,
                opacity: Math.min(0.85, micLevel * 1.1),
              }}
            />
          )}

          <div
            className={`relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-1.5 bg-gradient-to-b from-[#E5C687] via-[#C5A059] to-[#6E4F28] shadow-2xl transition-all duration-700 ${
              phase === 'speaking' || phase === 'thinking' || phase === 'connecting'
                ? 'animate-subtle-glow'
                : phase === 'listening'
                ? 'shadow-[0_0_36px_rgba(52,211,153,0.35)]'
                : 'shadow-[0_0_28px_rgba(197,160,89,0.22)]'
            }`}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#231812] ring-2 ring-[#1D140F]/80">
              <img
                src="/master-meditating.jpg"
                alt="Nhà sư Khai Tâm đang nhắm mắt ngồi thiền"
                className={`w-full h-full object-cover object-center transition-transform duration-1000 ${
                  phase === 'speaking' || phase === 'idle' || phase === 'thinking'
                    ? 'animate-master-breathe'
                    : 'scale-[1.02]'
                }`}
              />
            </div>
          </div>
        </button>

        {/* Spoken Dialogue Subtitle Panel */}
        <div className="w-full max-w-2xl space-y-2 text-center shrink-0">
          {activeRecitation && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-[#2A1E15]/92 border border-[#C5A059]/45 px-2.5 sm:px-3 py-1.5 text-xs text-[#F5E4C3] shadow-sm">
              <BookOpen className="w-3.5 h-3.5 text-[#D8B56A] shrink-0 hidden sm:inline" />
              {sutraQueueRef.current && sutraQueueRef.current.queue.parts.length > 1 ? (
                <select
                  aria-label="Chọn phẩm hoặc phần cần đọc"
                  value={activeRecitation.current - 1}
                  onChange={(e) => {
                    const nextIdx = Number(e.target.value);
                    if (sutraQueueRef.current && Number.isFinite(nextIdx)) {
                      playRecitationPartRef.current(nextIdx);
                    }
                  }}
                  className="bg-[#1B130E] border border-[#C5A059]/40 rounded-lg px-2 py-0.5 text-xs font-semibold text-[#FCEFCC] max-w-[200px] sm:max-w-[280px] truncate cursor-pointer focus:outline-hidden"
                >
                  {sutraQueueRef.current.queue.parts.map((p, idx) => (
                    <option key={p.index} value={idx} className="bg-[#1B130E] text-[#FCEFCC]">
                      {idx + 1}/{activeRecitation.total} · {p.title}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="font-semibold truncate max-w-[220px] sm:max-w-[300px]">
                  {activeRecitation.shortTitle} · {activeRecitation.current}/{activeRecitation.total}
                </span>
              )}
              {activeRecitation.current > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (sutraQueueRef.current) {
                      playRecitationPartRef.current(Math.max(0, sutraQueueRef.current.currentIndex - 1));
                    }
                  }}
                  title="Quay lại phần trước"
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#C5A059]/15 hover:bg-[#C5A059]/30 border border-[#C5A059]/40 text-[#FCEFCC] transition-colors cursor-pointer"
                >
                  <SkipBack className="w-3 h-3" />
                  <span className="hidden sm:inline">Trước</span>
                </button>
              )}
              {activeRecitation.current < activeRecitation.total && (
                <button
                  type="button"
                  onClick={() => {
                    if (sutraQueueRef.current) {
                      playRecitationPartRef.current(sutraQueueRef.current.currentIndex + 1);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C5A059]/20 hover:bg-[#C5A059]/35 border border-[#C5A059]/45 text-[#FCEFCC] transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3 h-3" />
                  <span>Phần tiếp</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  clearRecitationQueue();
                  liveCtrlRef.current?.interruptPlayback();
                  stopHttpAudio();
                  stopSpeaking();
                  setVoicePhase(engineRef.current === 'live' ? 'listening' : 'idle');
                  setSpokenSubtitle('Thầy đã dừng đọc kinh. Con muốn nghe tiếp hay hỏi gì thì cứ nói nhé.');
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950/60 hover:bg-red-900/70 border border-red-400/40 text-red-100 transition-colors cursor-pointer"
              >
                <Square className="w-2.5 h-2.5 fill-current" />
                <span>Dừng đọc</span>
              </button>
            </div>
          )}

          {(transcript || lastUserText) && (
            <div className="inline-block max-w-full px-3.5 py-1 rounded-full bg-[#3E2723]/75 border border-[#C5A059]/30 text-xs text-[#F4E8D0] italic">
              {transcript ? `Con đang nói: "${transcript}"` : `Con vừa nói: "${lastUserText}"`}
            </div>
          )}

          <div
            ref={subtitleContainerRef}
            onScroll={() => {
              const el = subtitleContainerRef.current;
              if (!el) return;
              const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
              isFollowingSubtitleRef.current = distanceFromBottom < 56;
              setIsSubtitleOverflowTop(el.scrollTop > 8);
            }}
            style={
              isSubtitleOverflowTop
                ? {
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0px, black 22px, black 100%)',
                    maskImage:
                      'linear-gradient(to bottom, transparent 0px, black 22px, black 100%)',
                  }
                : undefined
            }
            className="rounded-2xl bg-[#1F1610]/78 border border-[#C5A059]/30 px-4 sm:px-6 py-3.5 backdrop-blur-xs shadow-lg max-h-56 sm:max-h-48 overflow-y-auto overscroll-contain"
          >
            <p className="font-serif text-[14px] sm:text-[15.5px] leading-relaxed text-[#FAF3E3] whitespace-pre-wrap">
              {spokenSubtitle}
            </p>
            <div ref={subtitleEndRef} className="h-1 shrink-0" />
          </div>

          {errorHint && (
            <div className="text-[11.5px] text-amber-200 bg-amber-950/60 border border-amber-400/35 rounded-xl px-3 py-1.5">
              {errorHint}
            </div>
          )}

          {voiceNotice && (
            <div className="text-[11px] leading-relaxed text-[#F5DEC0] bg-[#3E2723]/75 border border-[#C5A059]/35 rounded-xl px-3.5 py-1.5">
              {voiceNotice}
            </div>
          )}
        </div>

        {/* Quiet Minimal Secondary Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          {liveDisconnected && (
            <button
              type="button"
              onClick={() => {
                unlockSpeechAudio();
                isPausedRef.current = false;
                setIsPaused(false);
                scheduleLiveReconnect('manual');
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-b from-[#DFC07F] to-[#B98E43] text-[#231812] text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Kết nối lại</span>
            </button>
          )}

          {liveQuotaFallback && !liveDisconnected && (
            <button
              type="button"
              onClick={retryLiveAiFromFallback}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C5A059]/50 bg-[#3B281B]/90 hover:bg-[#4D3422] text-[#F5E1B5] text-xs font-semibold transition-all cursor-pointer"
              title="Thử kết nối lại giọng nam AI trực tiếp (Charon)"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E5C178]" />
              <span>Thử lại AI</span>
            </button>
          )}

          {canPauseMic && !liveDisconnected && (
            <button
              type="button"
              onClick={handleTogglePause}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C5A059]/30 bg-[#261A14]/75 hover:bg-[#3E2723] text-[#E6D6BC] text-xs font-medium transition-all cursor-pointer"
              title={isPaused ? 'Mở lại micro nghe tự do' : 'Tạm dừng micro'}
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Tiếp tục nghe</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Tạm dừng</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C5A059]/30 bg-[#261A14]/75 hover:bg-[#3E2723] text-[#E6D6BC] text-xs font-medium transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Xem toàn văn</span>
          </button>
        </div>
      </div>

      {/* Bottom Fallback Text Bar */}
      <div className="relative z-10 px-3 sm:px-5 pb-3 pt-2 border-t border-[#C5A059]/20 bg-[#1A120D]/85 backdrop-blur-xs shrink-0">
        <form
          onSubmit={handleManualSubmit}
          className="max-w-2xl mx-auto flex items-center gap-2 bg-[#2B1D16] border border-[#C5A059]/35 rounded-full p-1 pl-4 focus-within:ring-2 focus-within:ring-[#C5A059]/60"
        >
          <input
            ref={inputRef}
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Nhập lời tâm sự với Thầy..."
            disabled={phase === 'thinking'}
            className="flex-1 bg-transparent text-xs sm:text-sm text-[#FAF3E3] placeholder-[#A89680] focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!manualText.trim() || phase === 'thinking'}
            className="p-2 rounded-full bg-[#C5A059] hover:bg-[#D5B26B] text-[#231812] disabled:opacity-40 transition-all cursor-pointer shrink-0"
            title="Nói với Thầy"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
