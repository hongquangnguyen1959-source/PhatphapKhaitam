import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FocusArea } from '../types';
import { playZenBell } from '../utils/audio';
import {
  BargeInController,
  requestMicrophonePermission,
  startBargeInDetector,
} from '../utils/bargeInDetector';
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
  /** Runs the natural conversational monk engine, saves to chat history, and returns spoken text. */
  onAskQuestion: (question: string) => Promise<string>;
}

const FOCUS_LABELS: Record<FocusArea, string> = {
  all: 'Toàn Thể Phật Pháp',
  lieu_pham: 'Liễu Phàm Tứ Huấn',
  du_tinh_y: 'Du Tịnh Ý Công',
  a_di_da: 'Tịnh Độ & A Di Đà',
  kinh_dien: 'Kinh Điển Căn Bản',
};

const GREETING_TEXT =
  'A Di Đà Phật, con ngồi xuống đây nghỉ một chút đi. Hôm nay trong lòng có chuyện gì, cứ nói tự nhiên cho Thầy nghe nhé.';

const MAX_SILENT_RETRIES = 3;

export const LiveVoiceSanctuary: React.FC<LiveVoiceSanctuaryProps> = ({
  isOpen,
  focusArea,
  onClose,
  onAskQuestion,
}) => {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [autoContinue, setAutoContinue] = useState(true);
  const [isVoiceOutEnabled, setIsVoiceOutEnabled] = useState(true);
  const [bargeInArmed, setBargeInArmed] = useState(false);
  const [bargeLevel, setBargeLevel] = useState(0);
  const [wasInterrupted, setWasInterrupted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [spokenSubtitle, setSpokenSubtitle] = useState(GREETING_TEXT);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [manualText, setManualText] = useState('');
  const [voiceSupported] = useState(() => isVoiceInputSupported());

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const bargeInRef = useRef<BargeInController | null>(null);
  const autoListenTimerRef = useRef<number | null>(null);
  const isOpenRef = useRef(isOpen);
  const autoContinueRef = useRef(autoContinue);
  const voiceOutRef = useRef(isVoiceOutEnabled);
  const sessionActiveRef = useRef(false);
  const hasGreetedRef = useRef(false);
  const micGrantedRef = useRef(false);
  const silentRetryRef = useRef(0);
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

  const stopBargeIn = useCallback(() => {
    if (bargeInRef.current) {
      bargeInRef.current.stop();
      bargeInRef.current = null;
    }
    setBargeInArmed(false);
    setBargeLevel(0);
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
    hasGreetedRef.current = false;
    silentRetryRef.current = 0;
    stopBargeIn();
    stopListening();
    stopSpeaking();
    setWasInterrupted(false);
    setPhase('idle');
  }, [stopBargeIn, stopListening]);

  useEffect(() => {
    if (!isOpen) {
      stopAll();
    }
    return () => {
      stopAll();
    };
  }, [isOpen, stopAll]);

  const handleUserQueryRef = useRef<(q: string) => Promise<void>>(async () => {});

  const beginListening = useCallback(
    (fromInterrupt = false) => {
      if (!isOpenRef.current) return;
      stopBargeIn();
      stopSpeaking();
      stopListening();
      setErrorHint(null);
      setTranscript('');
      setWasInterrupted(fromInterrupt);

      if (fromInterrupt) {
        setSpokenSubtitle('Ừ, con cứ nói đi, Thầy dừng lại lắng nghe con đây.');
      }

      if (!isVoiceInputSupported()) {
        setErrorHint(
          'Trình duyệt này chưa hỗ trợ thu micro. Đạo hữu có thể gõ câu nói bên dưới — Thầy vẫn trả lời bằng giọng nói trực tiếp.'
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
          silentRetryRef.current = 0;
          setTranscript(text);
        },
        onFinal: (finalText) => {
          recognitionRef.current = null;
          if (!isOpenRef.current) return;
          silentRetryRef.current = 0;
          setWasInterrupted(false);
          setTranscript('');
          handleUserQueryRef.current(finalText);
        },
        onError: (code, message) => {
          recognitionRef.current = null;
          if (!isOpenRef.current) return;

          // Keep live hands-free conversation smooth on brief silence without flashing errors
          if (
            code === 'no-speech' &&
            sessionActiveRef.current &&
            autoContinueRef.current &&
            silentRetryRef.current < MAX_SILENT_RETRIES
          ) {
            silentRetryRef.current += 1;
            clearAutoTimer();
            autoListenTimerRef.current = window.setTimeout(() => {
              if (isOpenRef.current && sessionActiveRef.current && autoContinueRef.current) {
                beginListening(false);
              }
            }, 350);
            return;
          }

          if (code === 'no-speech') {
            silentRetryRef.current = 0;
            setWasInterrupted(false);
            setPhase('idle');
            return;
          }

          setErrorHint(message);
          setWasInterrupted(false);
          setPhase('idle');
          if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'unsupported') {
            sessionActiveRef.current = false;
            micGrantedRef.current = false;
          }
        },
        onEnd: () => {
          if (recognitionRef.current === rec) {
            recognitionRef.current = null;
          }
          setPhase((prev) => (prev === 'listening' ? 'idle' : prev));
        },
      });
      recognitionRef.current = rec;
    },
    [clearAutoTimer, stopBargeIn, stopListening]
  );

  const scheduleNextListen = useCallback(() => {
    clearAutoTimer();
    stopBargeIn();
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
        beginListening(false);
      }
    }, 360);
  }, [beginListening, clearAutoTimer, stopBargeIn]);

  const armBargeIn = useCallback(() => {
    stopBargeIn();
    if (
      !isOpenRef.current ||
      !autoContinueRef.current ||
      !sessionActiveRef.current ||
      !micGrantedRef.current ||
      !isVoiceInputSupported()
    ) {
      return;
    }

    setBargeInArmed(true);
    bargeInRef.current = startBargeInDetector({
      graceMs: 450,
      sustainMs: 220,
      onLevel: (lvl) => {
        if (isOpenRef.current) setBargeLevel(lvl);
      },
      onSpeechDetected: () => {
        bargeInRef.current = null;
        if (!isOpenRef.current) return;
        // User spoke over Thầy: cut playback immediately and switch to listening!
        setBargeInArmed(false);
        setBargeLevel(0);
        clearAutoTimer();
        stopSpeaking();
        silentRetryRef.current = 0;
        setWasInterrupted(true);
        setPhase('listening');
        setSpokenSubtitle('Ừ, con cứ nói đi, Thầy dừng lại lắng nghe con đây.');

        // Tiny 80ms gap so speaker tail settles & Android mic lock releases cleanly
        autoListenTimerRef.current = window.setTimeout(() => {
          if (isOpenRef.current && sessionActiveRef.current) {
            beginListening(true);
          }
        }, 80);
      },
    });
  }, [beginListening, clearAutoTimer, stopBargeIn]);

  // Stop passive barge-in detector if user turns off autoContinue mid-sentence
  useEffect(() => {
    if (!autoContinue) {
      stopBargeIn();
    } else if (phase === 'speaking' && sessionActiveRef.current && micGrantedRef.current) {
      armBargeIn();
    }
  }, [armBargeIn, autoContinue, phase, stopBargeIn]);

  const speakNaturalLine = useCallback(
    (line: string, afterSpeakListen: boolean) => {
      if (!voiceOutRef.current) {
        if (afterSpeakListen) {
          scheduleNextListen();
        } else {
          setPhase('idle');
        }
        return;
      }

      setPhase('speaking');
      speakBuddhistMaster(
        line,
        () => {
          if (!isOpenRef.current) return;
          setPhase('speaking');
          if (afterSpeakListen) {
            armBargeIn();
          }
        },
        () => {
          if (!isOpenRef.current) return;
          stopBargeIn();
          if (afterSpeakListen) {
            scheduleNextListen();
          } else {
            setPhase('idle');
          }
        },
        () => {
          if (!isOpenRef.current) return;
          stopBargeIn();
          setErrorHint(
            'Thiết bị chưa hỗ trợ phát giọng nói tự động. Lời Thầy vẫn hiện rõ ngay trên màn hình.'
          );
          setPhase('idle');
        },
        {
          alreadySpoken: true,
          maxChars: 680,
        }
      );
    },
    [armBargeIn, scheduleNextListen, stopBargeIn]
  );

  const handleUserQuery = useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean || !isOpenRef.current) return;

      hasGreetedRef.current = true;
      stopBargeIn();
      stopListening();
      stopSpeaking();
      setErrorHint(null);
      setWasInterrupted(false);
      setLastUserText(clean);
      setPhase('thinking');
      setSpokenSubtitle('Thầy đang lắng nghe điều con vừa nói...');

      let spokenReply = '';
      try {
        spokenReply = await onAskQuestion(clean);
      } catch {
        spokenReply =
          'A Di Đà Phật, Thầy nghe chưa rõ lắm, con thong thả nói lại một lần nữa nhé.';
      }

      if (!isOpenRef.current) return;

      setSpokenSubtitle(spokenReply);
      speakNaturalLine(spokenReply, true);
    },
    [onAskQuestion, speakNaturalLine, stopBargeIn, stopListening]
  );

  useEffect(() => {
    handleUserQueryRef.current = handleUserQuery;
  }, [handleUserQuery]);

  const handlePrimaryAction = async () => {
    unlockSpeechAudio();

    if (phase === 'listening') {
      stopListening();
      stopBargeIn();
      setWasInterrupted(false);
      if (transcript.trim()) {
        sessionActiveRef.current = true;
        handleUserQuery(transcript.trim());
      } else {
        sessionActiveRef.current = false;
        setPhase('idle');
      }
      return;
    }

    if (phase === 'speaking') {
      stopBargeIn();
      stopSpeaking();
      beginListening(true);
      return;
    }

    if (phase === 'thinking') {
      return;
    }

    // Request mic permission once up front so barge-in & hands-free loop work smoothly
    if (isVoiceInputSupported() && !micGrantedRef.current) {
      micGrantedRef.current = await requestMicrophonePermission();
    }

    if (!isOpenRef.current) return;

    if (!hasGreetedRef.current && !lastUserText) {
      hasGreetedRef.current = true;
      sessionActiveRef.current = true;
      playZenBell();
      setSpokenSubtitle(GREETING_TEXT);
      setTimeout(() => {
        if (isOpenRef.current && sessionActiveRef.current) {
          speakNaturalLine(GREETING_TEXT, true);
        }
      }, 260);
      return;
    }

    beginListening(false);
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
      ? wasInterrupted
        ? 'Thầy dừng lại lắng nghe con...'
        : 'Thầy đang lắng nghe con...'
      : phase === 'thinking'
      ? 'Thầy đang nghĩ câu trả lời...'
      : phase === 'speaking'
      ? bargeInArmed
        ? 'Thầy đang nói — con cứ nói chen vào để ngắt lời'
        : 'Nhà sư đang trò chuyện cùng con...'
      : 'Ngồi xuống đây nói chuyện cùng Thầy nhé';

  const statusBadgeClass =
    phase === 'listening'
      ? 'bg-emerald-900/60 border-emerald-400/50 text-emerald-100'
      : phase === 'thinking'
      ? 'bg-amber-900/60 border-amber-400/50 text-amber-100'
      : phase === 'speaking'
      ? 'bg-[#5D4037]/80 border-[#C5A059]/70 text-[#FFF5DC]'
      : 'bg-[#2C1E17]/70 border-[#C5A059]/40 text-[#EFE6D8]';

  // Subtle ring scaling when user raises voice while Thầy speaks
  const bargeScale = phase === 'speaking' && bargeInArmed ? 1 + bargeLevel * 0.08 : 1;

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

      {/* Top Bar */}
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
            onClick={() => playZenBell()}
            title="Thỉnh chuông chánh niệm"
            className="p-1.5 sm:p-2 rounded-full border border-[#C5A059]/35 bg-[#3E2723]/60 hover:bg-[#5D4037]/80 text-[#E8CFA0] transition-all cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !isVoiceOutEnabled;
              setIsVoiceOutEnabled(next);
              if (!next) {
                stopBargeIn();
                stopSpeaking();
                setPhase((prev) => (prev === 'speaking' ? 'idle' : prev));
              }
            }}
            title={isVoiceOutEnabled ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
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

      {/* Main Centerpiece — Clean, serene, tappable monk portrait with full-duplex barge-in */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-4 py-4 gap-4">
        {/* Status Pill */}
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium tracking-wide transition-all shrink-0 text-center ${statusBadgeClass}`}
        >
          {phase === 'thinking' ? (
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

        {/* Tappable Meditating Monk Portrait with Living Halo & Barge-In Voice Level Ring */}
        <button
          type="button"
          onClick={handlePrimaryAction}
          disabled={phase === 'thinking'}
          className="relative flex items-center justify-center shrink-0 cursor-pointer focus:outline-hidden disabled:cursor-default"
          title={
            phase === 'speaking'
              ? 'Nói chen vào hoặc chạm hình Thầy để ngắt lời'
              : phase === 'listening'
              ? 'Chạm để gửi lời nói hoặc dừng nghe'
              : 'Chạm để bắt đầu trò chuyện trực tiếp'
          }
        >
          {(phase === 'listening' || phase === 'speaking') && (
            <>
              <div
                className={`absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border-2 ${
                  phase === 'listening' ? 'border-emerald-400/50' : 'border-[#C5A059]/60'
                } animate-halo-ripple pointer-events-none`}
              />
              <div
                className={`absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border ${
                  phase === 'listening' ? 'border-emerald-300/40' : 'border-[#E8CFA0]/45'
                } animate-halo-ripple-delayed pointer-events-none`}
              />
            </>
          )}

          {/* Subtle green voice-interrupt ring reacting to user's mic volume while Thầy speaks */}
          {phase === 'speaking' && bargeInArmed && bargeLevel > 0.12 && (
            <div
              className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border-2 border-emerald-400/70 pointer-events-none transition-transform duration-100"
              style={{
                transform: `scale(${bargeScale})`,
                opacity: Math.min(0.85, bargeLevel * 1.1),
              }}
            />
          )}

          <div
            className={`relative w-52 h-52 sm:w-60 sm:h-60 rounded-full p-1.5 bg-gradient-to-b from-[#E5C687] via-[#C5A059] to-[#6E4F28] shadow-2xl transition-all duration-700 ${
              phase === 'speaking' || phase === 'thinking'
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
          {(transcript || lastUserText) && (
            <div className="inline-block max-w-full px-3.5 py-1 rounded-full bg-[#3E2723]/75 border border-[#C5A059]/30 text-xs text-[#F4E8D0] italic">
              {transcript ? `Con đang nói: "${transcript}"` : `Con vừa hỏi: "${lastUserText}"`}
            </div>
          )}

          <div className="rounded-2xl bg-[#1F1610]/78 border border-[#C5A059]/30 px-4 sm:px-6 py-3.5 backdrop-blur-xs shadow-lg max-h-36 overflow-y-auto">
            <p className="font-serif text-[14px] sm:text-[15.5px] leading-relaxed text-[#FAF3E3]">
              {spokenSubtitle}
            </p>
          </div>

          {errorHint && (
            <div className="text-[11.5px] text-amber-200 bg-amber-950/60 border border-amber-400/35 rounded-xl px-3 py-1.5">
              {errorHint}
            </div>
          )}
        </div>

        {/* Primary Voice Control Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAutoContinue((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
              autoContinue
                ? 'border-[#C5A059]/60 bg-[#4A3222]/80 text-[#F6E8C8]'
                : 'border-[#C5A059]/25 bg-[#261A14]/70 text-[#B8A690]'
            }`}
            title="Bật đối thoại rảnh tay: có thể nói chen ngang ngắt lời và tự nghe tiếp"
          >
            <Repeat className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Đối thoại tự do: {autoContinue ? 'Bật' : 'Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrimaryAction}
            disabled={phase === 'thinking'}
            className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full font-semibold text-sm shadow-xl transition-all cursor-pointer disabled:opacity-60 ${
              phase === 'listening'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-4 ring-emerald-400/30'
                : phase === 'speaking'
                ? 'bg-[#C5A059] hover:bg-[#D4B06A] text-[#231812] ring-4 ring-[#C5A059]/30'
                : 'bg-gradient-to-b from-[#DFC07F] to-[#B98E43] hover:from-[#EAD092] hover:to-[#C89B4D] text-[#231812]'
            }`}
          >
            {phase === 'listening' ? (
              <>
                <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{transcript.trim() ? 'Gửi lời nói' : 'Dừng nghe'}</span>
              </>
            ) : phase === 'speaking' ? (
              <>
                <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Ngắt lời & Nói tiếp</span>
              </>
            ) : phase === 'thinking' ? (
              <>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                <span>Đang nghĩ...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{voiceSupported ? 'Bắt Đầu Trò Chuyện' : 'Gõ Nói Với Thầy'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#C5A059]/30 bg-[#261A14]/75 hover:bg-[#3E2723] text-[#E6D6BC] text-xs font-medium transition-all cursor-pointer"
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
