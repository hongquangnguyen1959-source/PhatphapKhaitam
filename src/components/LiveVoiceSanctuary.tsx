import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FocusArea } from '../types';
import { playZenBell } from '../utils/audio';
import {
  buildSpokenSummary,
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
  Bell,
  BookOpen,
  Mic,
  MicOff,
  Repeat,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking';

interface LiveVoiceSanctuaryProps {
  isOpen: boolean;
  focusArea: FocusArea;
  onClose: () => void;
  /** Sends the spoken/typed question into chat history and returns the full Markdown reply. */
  onAskQuestion: (question: string) => Promise<string>;
}

const FOCUS_LABELS: Record<FocusArea, string> = {
  all: 'Toàn Thể Phật Pháp',
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công',
  a_di_da: 'Tịnh Độ & A Di Đà',
  kinh_dien: 'Kinh Điển Căn Bản',
};

const QUICK_PROMPTS = [
  'Thưa thầy, làm sao giữ tâm bình an khi gặp nghịch cảnh?',
  'Làm sao để bớt nóng giận trong gia đình?',
  'Cách niệm Phật Thập Niệm Ký Số là gì?',
];

export const LiveVoiceSanctuary: React.FC<LiveVoiceSanctuaryProps> = ({
  isOpen,
  focusArea,
  onClose,
  onAskQuestion,
}) => {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [autoContinue, setAutoContinue] = useState(true);
  const [isVoiceOutEnabled, setIsVoiceOutEnabled] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [spokenSubtitle, setSpokenSubtitle] = useState(
    'Nam Mô A Di Đà Phật. Đạo hữu hãy thả lỏng, nhấn nút Micro và trò chuyện trực tiếp cùng Bần đạo.'
  );
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [manualText, setManualText] = useState('');
  const [voiceSupported] = useState(() => isVoiceInputSupported());

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const autoListenTimerRef = useRef<number | null>(null);
  const isOpenRef = useRef(isOpen);
  const autoContinueRef = useRef(autoContinue);
  const voiceOutRef = useRef(isVoiceOutEnabled);
  const sessionActiveRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    autoContinueRef.current = autoContinue;
  }, [autoContinue]);

  useEffect(() => {
    voiceOutRef.current = isVoiceOutEnabled;
  }, [isVoiceOutEnabled]);

  const clearAutoTimer = useCallback(() => {
    if (autoListenTimerRef.current !== null) {
      window.clearTimeout(autoListenTimerRef.current);
      autoListenTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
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
        // Ignore abort errors
      }
    }
  }, [clearAutoTimer]);

  const stopAll = useCallback(() => {
    sessionActiveRef.current = false;
    stopListening();
    stopSpeaking();
    setPhase('idle');
  }, [stopListening]);

  // Clean up when modal closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      stopAll();
    }
    return () => {
      stopAll();
    };
  }, [isOpen, stopAll]);

  // Keep stable ref to handleUserQuery for recognition callback
  const handleUserQueryRef = useRef<(q: string) => Promise<void>>(async () => {});

  const beginListening = useCallback(() => {
    if (!isOpenRef.current) return;
    stopSpeaking();
    stopListening();
    setErrorHint(null);
    setTranscript('');

    if (!isVoiceInputSupported()) {
      setErrorHint(
        'Trình duyệt này chưa hỗ trợ nhận giọng nói. Đạo hữu có thể gõ câu hỏi bên dưới — Thầy vẫn cất tiếng trả lời trực tiếp.'
      );
      setPhase('idle');
      inputRef.current?.focus();
      return;
    }

    sessionActiveRef.current = true;
    const rec = startVietnameseVoiceInput({
      onStart: () => {
        if (!isOpenRef.current) return;
        setPhase('listening');
      },
      onInterim: (text) => {
        if (!isOpenRef.current) return;
        setTranscript(text);
      },
      onFinal: (finalText) => {
        recognitionRef.current = null;
        if (!isOpenRef.current) return;
        setTranscript('');
        handleUserQueryRef.current(finalText);
      },
      onError: (code, message) => {
        recognitionRef.current = null;
        if (!isOpenRef.current) return;
        setErrorHint(message);
        setPhase('idle');
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'unsupported') {
          sessionActiveRef.current = false;
        }
      },
      onEnd: () => {
        if (recognitionRef.current === rec) {
          recognitionRef.current = null;
        }
        // Only drop back to idle if we didn't transition to thinking/speaking
        setPhase((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
    recognitionRef.current = rec;
  }, [stopListening]);

  const scheduleNextListen = useCallback(() => {
    clearAutoTimer();
    if (!isOpenRef.current || !autoContinueRef.current || !sessionActiveRef.current) {
      setPhase('idle');
      return;
    }
    if (!isVoiceInputSupported()) {
      setPhase('idle');
      return;
    }
    setPhase('idle');
    autoListenTimerRef.current = window.setTimeout(() => {
      if (isOpenRef.current && autoContinueRef.current && sessionActiveRef.current) {
        beginListening();
      }
    }, 650);
  }, [beginListening, clearAutoTimer]);

  const handleUserQuery = useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean || !isOpenRef.current) return;

      stopListening();
      stopSpeaking();
      setErrorHint(null);
      setLastUserText(clean);
      setPhase('thinking');
      setSpokenSubtitle('Thầy đang lắng lòng quán chiếu kinh điển để hồi đáp đạo hữu...');

      let reply = '';
      try {
        reply = await onAskQuestion(clean);
      } catch {
        reply =
          '**Nam Mô A Di Đà Phật.** Xin đạo hữu thả lỏng một hơi thở và hỏi lại câu hỏi một lần nữa nhé.';
      }

      if (!isOpenRef.current) return;

      const summary = buildSpokenSummary(reply, 560);
      setSpokenSubtitle(summary);

      if (!voiceOutRef.current) {
        setPhase('idle');
        return;
      }

      setPhase('speaking');
      speakBuddhistMaster(
        reply,
        () => {
          if (isOpenRef.current) setPhase('speaking');
        },
        () => {
          if (!isOpenRef.current) return;
          scheduleNextListen();
        },
        () => {
          if (!isOpenRef.current) return;
          setErrorHint(
            'Thiết bị chưa có giọng đọc tiếng Việt tự động. Lời khai thị của Thầy vẫn hiện đầy đủ trên màn hình.'
          );
          setPhase('idle');
        },
        { conversational: true, maxChars: 560 }
      );
    },
    [onAskQuestion, scheduleNextListen, stopListening]
  );

  useEffect(() => {
    handleUserQueryRef.current = handleUserQuery;
  }, [handleUserQuery]);

  const handlePrimaryAction = () => {
    unlockSpeechAudio();
    if (phase === 'listening') {
      sessionActiveRef.current = false;
      stopListening();
      if (transcript.trim()) {
        sessionActiveRef.current = true;
        handleUserQuery(transcript.trim());
      } else {
        setPhase('idle');
      }
      return;
    }

    if (phase === 'speaking') {
      // Interrupt Thầy smoothly and start listening to the next question
      stopSpeaking();
      beginListening();
      return;
    }

    if (phase === 'thinking') {
      return;
    }

    // Idle -> start listening (chime subtly on first turn)
    if (!sessionActiveRef.current) {
      playZenBell();
    }
    beginListening();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualText.trim();
    if (!clean || phase === 'thinking') return;
    unlockSpeechAudio();
    setManualText('');
    sessionActiveRef.current = true;
    handleUserQuery(clean);
  };

  const handleClose = () => {
    stopAll();
    onClose();
  };

  if (!isOpen) return null;

  const statusText =
    phase === 'listening'
      ? 'Đang lắng nghe đạo hữu...'
      : phase === 'thinking'
      ? 'Thầy đang quán chiếu kinh điển...'
      : phase === 'speaking'
      ? 'Thầy Khai Tâm đang khai thị...'
      : 'Tĩnh tâm chờ lời vấn đạo';

  const statusBadgeClass =
    phase === 'listening'
      ? 'bg-emerald-900/60 border-emerald-400/50 text-emerald-100'
      : phase === 'thinking'
      ? 'bg-amber-900/60 border-amber-400/50 text-amber-100'
      : phase === 'speaking'
      ? 'bg-[#5D4037]/80 border-[#C5A059]/70 text-[#FFF5DC]'
      : 'bg-[#2C1E17]/70 border-[#C5A059]/40 text-[#EFE6D8]';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[#231812] via-[#2F2018] to-[#1D140F] text-[#FAF7F2] animate-fade-in overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Phòng Đàm Đạo Trực Tiếp cùng Thầy Khai Tâm"
    >
      {/* Subtle Ambient Warm Temple Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(197, 160, 89, 0.34) 0%, rgba(197, 160, 89, 0.08) 38%, transparent 68%)',
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[#C5A059]/20 bg-[#1D140F]/50 backdrop-blur-xs shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#C5A059] shadow-[0_0_8px_rgba(197,160,89,0.9)]" />
          <div>
            <h2 className="font-serif font-bold text-sm sm:text-base tracking-wide text-[#F6E8C8] leading-tight">
              Đàm Đạo Trực Tiếp · Thầy Khai Tâm
            </h2>
            <p className="text-[11px] text-[#C8B79E]">
              Chuyên đề: {FOCUS_LABELS[focusArea]} • Dựa trên kinh điển nội tại
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playZenBell()}
            title="Thỉnh chuông chánh niệm"
            className="p-2 rounded-full border border-[#C5A059]/35 bg-[#3E2723]/60 hover:bg-[#5D4037]/80 text-[#E8CFA0] transition-all cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !isVoiceOutEnabled;
              setIsVoiceOutEnabled(next);
              if (!next) {
                stopSpeaking();
                setPhase((prev) => (prev === 'speaking' ? 'idle' : prev));
              }
            }}
            title={isVoiceOutEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
            className={`p-2 rounded-full border transition-all cursor-pointer ${
              isVoiceOutEnabled
                ? 'border-[#C5A059]/35 bg-[#3E2723]/60 hover:bg-[#5D4037]/80 text-[#E8CFA0]'
                : 'border-red-300/40 bg-red-950/60 text-red-200'
            }`}
          >
            {isVoiceOutEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleClose}
            title="Quay lại Vấn Đạo"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#C5A059]/35 bg-[#3E2723]/70 hover:bg-[#5D4037] text-[#FAF7F2] text-xs font-medium transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Đóng</span>
          </button>
        </div>
      </div>

      {/* Main Centerpiece: Meditating Monk Sanctuary */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-4 py-4 sm:py-6 gap-4 sm:gap-5">
        {/* Status Pill */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-all ${statusBadgeClass}`}
        >
          {phase === 'thinking' ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-300" />
          ) : phase === 'listening' ? (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          ) : phase === 'speaking' ? (
            <span className="flex items-center gap-0.5 h-3">
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar" />
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar [animation-delay:150ms]" />
              <span className="w-0.5 h-3 bg-[#E8CFA0] rounded-full animate-wave-bar [animation-delay:300ms]" />
            </span>
          ) : (
            <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
          )}
          <span>{statusText}</span>
        </div>

        {/* Meditating Monk Portrait with Living Halo */}
        <div className="relative flex items-center justify-center">
          {/* Outer ripples when listening or speaking */}
          {(phase === 'listening' || phase === 'speaking') && (
            <>
              <div
                className={`absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border-2 ${
                  phase === 'listening' ? 'border-emerald-400/50' : 'border-[#C5A059]/60'
                } animate-halo-ripple pointer-events-none`}
              />
              <div
                className={`absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border ${
                  phase === 'listening' ? 'border-emerald-300/40' : 'border-[#E8CFA0]/45'
                } animate-halo-ripple-delayed pointer-events-none`}
              />
            </>
          )}

          {/* Golden Circular Sanctuary Frame */}
          <div
            className={`relative w-52 h-52 sm:w-68 sm:h-68 rounded-full p-1.5 bg-gradient-to-b from-[#E5C687] via-[#C5A059] to-[#6E4F28] shadow-2xl transition-all duration-700 ${
              phase === 'speaking' || phase === 'thinking'
                ? 'animate-subtle-glow'
                : phase === 'listening'
                ? 'shadow-[0_0_40px_rgba(52,211,153,0.35)]'
                : 'shadow-[0_0_32px_rgba(197,160,89,0.22)]'
            }`}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#231812] ring-2 ring-[#1D140F]/80">
              <img
                src="/master-meditating.jpg"
                alt="Thầy Khai Tâm đang nhắm mắt ngồi thiền"
                className={`w-full h-full object-cover object-center transition-transform duration-1000 ${
                  phase === 'speaking' || phase === 'idle' || phase === 'thinking'
                    ? 'animate-master-breathe'
                    : 'scale-[1.02]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Spoken Waveform & Live Subtitle Panel */}
        <div className="w-full max-w-2xl space-y-2.5 text-center">
          {/* Show live user speech transcript or last asked question */}
          {(transcript || lastUserText) && (
            <div className="inline-block max-w-full px-4 py-1.5 rounded-full bg-[#3E2723]/75 border border-[#C5A059]/30 text-xs sm:text-sm text-[#F4E8D0] italic">
              {transcript ? `Đạo hữu đang nói: "${transcript}"` : `Câu hỏi vừa rồi: "${lastUserText}"`}
            </div>
          )}

          {/* Thầy's spoken caption card */}
          <div className="rounded-2xl bg-[#1F1610]/75 border border-[#C5A059]/30 px-4 sm:px-6 py-3.5 sm:py-4 backdrop-blur-xs shadow-lg max-h-40 overflow-y-auto">
            <p className="font-serif text-sm sm:text-[15.5px] leading-relaxed text-[#FAF3E3]">
              {spokenSubtitle}
            </p>
          </div>

          {errorHint && (
            <div className="text-xs text-amber-200 bg-amber-950/60 border border-amber-400/35 rounded-xl px-3.5 py-2">
              {errorHint}
            </div>
          )}

          {/* Quick prompts when idle */}
          {phase === 'idle' && !lastUserText && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => {
                    unlockSpeechAudio();
                    sessionActiveRef.current = true;
                    handleUserQuery(qp);
                  }}
                  className="text-[11px] px-3 py-1.5 rounded-full bg-[#3E2723]/65 hover:bg-[#5D4037] border border-[#C5A059]/30 text-[#EFE2C6] transition-all cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Primary Voice Control Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setAutoContinue((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
              autoContinue
                ? 'border-[#C5A059]/60 bg-[#4A3222]/80 text-[#F6E8C8]'
                : 'border-[#C5A059]/25 bg-[#261A14]/70 text-[#B8A690]'
            }`}
            title="Sau khi Thầy nói xong, tự động bật micro để nghe câu hỏi kế tiếp"
          >
            <Repeat className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Tự nghe tiếp: {autoContinue ? 'Bật' : 'Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={phase === 'thinking'}
            className={`flex items-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full font-semibold text-sm shadow-xl transition-all cursor-pointer disabled:opacity-60 ${
              phase === 'listening'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-4 ring-emerald-400/30'
                : phase === 'speaking'
                ? 'bg-[#C5A059] hover:bg-[#D4B06A] text-[#231812] ring-4 ring-[#C5A059]/30'
                : 'bg-gradient-to-b from-[#DFC07F] to-[#B98E43] hover:from-[#EAD092] hover:to-[#C89B4D] text-[#231812]'
            }`}
          >
            {phase === 'listening' ? (
              <>
                <MicOff className="w-5 h-5" />
                <span>{transcript.trim() ? 'Gửi lời hỏi' : 'Dừng nghe'}</span>
              </>
            ) : phase === 'speaking' ? (
              <>
                <Mic className="w-5 h-5" />
                <span>Ngắt lời & Hỏi tiếp</span>
              </>
            ) : phase === 'thinking' ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin" />
                <span>Đang quán chiếu...</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>{voiceSupported ? 'Bắt Đầu Nói Chuyện' : 'Gõ Hỏi Thầy'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C5A059]/30 bg-[#261A14]/75 hover:bg-[#3E2723] text-[#E6D6BC] text-xs font-medium transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Xem toàn văn</span>
          </button>
        </div>
      </div>

      {/* Bottom Fallback Text Bar (always works even without mic!) */}
      <div className="relative z-10 px-4 sm:px-6 pb-4 pt-2 border-t border-[#C5A059]/20 bg-[#1A120D]/80 backdrop-blur-xs shrink-0">
        <form
          onSubmit={handleManualSubmit}
          className="max-w-2xl mx-auto flex items-center gap-2 bg-[#2B1D16] border border-[#C5A059]/35 rounded-full p-1.5 pl-4 focus-within:ring-2 focus-within:ring-[#C5A059]/60"
        >
          <input
            ref={inputRef}
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Hoặc gõ câu hỏi tại đây để Thầy cất tiếng giải đáp..."
            disabled={phase === 'thinking'}
            className="flex-1 bg-transparent text-xs sm:text-sm text-[#FAF3E3] placeholder-[#A89680] focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!manualText.trim() || phase === 'thinking'}
            className="p-2 rounded-full bg-[#C5A059] hover:bg-[#D5B26B] text-[#231812] disabled:opacity-40 transition-all cursor-pointer shrink-0"
            title="Gửi câu hỏi cho Thầy"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
