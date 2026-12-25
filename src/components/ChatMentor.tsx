import React, { useState, useRef, useEffect } from 'react';
import { BookId, ChatMessage, FocusArea } from '../types';
import { getQuestionsForFocusArea } from '../data/scriptures';
import { getTailoredDiscourse } from '../utils/fallbackDiscourse';
import { generateNaturalMonkReply } from '../utils/naturalMonkReply';
import { getChapterForCitation } from '../utils/scriptureMatcher';
import { speakBuddhistMaster, stopSpeaking, unlockSpeechAudio } from '../utils/speech';
import { LiveVoiceSanctuary } from './LiveVoiceSanctuary';
import { 
  Mic,
  Send, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Compass, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  Key,
  BookOpen,
  Quote,
  ExternalLink,
  SlidersHorizontal,
  X
} from 'lucide-react';

interface ChatMentorProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  selectedFocus?: FocusArea;
  onOpenApiKeyModal?: () => void;
  onNavigateToLibrary?: (bookId: BookId, chapterId: string) => void;
}

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, thấu suốt tâm lý chúng sinh, từ bi vô lượng, am tường Tam Tạng Kinh Điển và các bộ sách báu chuyển mệnh tu tâm (Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Tịnh Độ Tông, Kinh Pháp Cú, Tứ Diệu Đế, Bát Chánh Đạo).

YÊU CẦU CỐT LÕI (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):
1. CÂU TRẢ LỜI PHẢI BÁM SÁT 100% CÂU HỎI CỦA NGƯỜI HỎI:
   - Đi thẳng vào khúc mắc cụ thể mà đạo hữu đang trải qua (thiền định, gia đình, nóng giận, sự nghiệp, bệnh tật, niệm Phật, kinh điển...).
   - Tuyệt đối KHÔNG trả lời rập khuôn, chung chung, sáo rỗng hay áp đặt cùng một khuôn mẫu cho mọi câu hỏi.
   - Thể hiện sự lắng nghe sâu sắc, ấm áp, thấu cảm chân thành nỗi niềm của người hỏi.

2. ĐẶT TIÊU ĐỀ TỪNG MỤC PHẢI GẮN LIỀN VỚI CHÍNH NỘI DUNG CÂU HỎI:
   - Tuyệt đối KHÔNG dùng các tiêu đề xơ cứng lặp lại như nhau.
   - Các tiêu đề phải in đậm và phản ánh đúng bản chất chủ đề người hỏi (Ví dụ khi hỏi thiền: **1. Vì Sao Ngồi Thiền Nhiều Mà Lòng Vẫn Khổ Não?**, **2. Bản Chất Thật Sự Của Thiền Định: Buông Bỏ Mong Cầu**, **3. Những Sai Lầm Vi Tế Thường Gặp Trên Bồ Đoàn**, **4. Lộ Trình Chuyển Hóa Tâm Thức Từng Bước**).

3. ĐỐI CHIẾU ĐIỂN TÍCH & GIÁO LÝ PHÙ HỢP TỰ NHIÊN:
   - Chỉ dẫn chứng Liễu Phàm Tứ Huấn hoặc Du Tịnh Ý Công khi câu hỏi liên quan đến cải mệnh, sửa đổi thói quen, khẩu nghiệp, tâm giả thiện, tích đức.
   - Nếu hỏi về thiền định: trích dẫn kinh điển Thiền, Tứ Niệm Xứ, lời dạy Tổ sư Thiền tông.
   - Nếu hỏi về niệm Phật, sinh tử: trích dẫn kinh Tịnh Độ, 48 đại nguyện Phật A Di Đà, lời dạy Tổ Ấn Quang.
   - Nếu hỏi về đời sống gia đình/công việc: dùng lăng kính Duyên Khởi, Nhân Quả và phương pháp thực tế đời thường.

4. HƯỚNG DẪN BƯỚC HÀNH TRÌ RÕ RÀNG, KHẢ THI:
   - Cung cấp giải pháp cụ thể để người hỏi có thể áp dụng tu tập, sửa mình ngay lập tức trong đời sống thường nhật.

5. QUY CÁCH HÌNH THỨC:
   - Mở đầu bằng lời xưng niệm in đậm: **Nam Mô A Di Đà Phật.**
   - Tiêu đề từng phần luôn in đậm.
   - Lời văn trang nghiêm, thanh thoát, đượm nhuần đạo vị, xưng "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu" hoặc "Thiện tri thức".
`;

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      parts.push(<strong key={key++} className="font-semibold text-[#3E2723]">{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      parts.push(<em key={key++} className="italic">{match[2]}</em>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

export const ChatMentor: React.FC<ChatMentorProps> = ({
  initialPrompt,
  onClearInitialPrompt,
  selectedFocus = 'all',
  onOpenApiKeyModal,
  onNavigateToLibrary,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState('');
  const [focusArea, setFocusArea] = useState<FocusArea>(selectedFocus);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isQuestionsVisible, setIsQuestionsVisible] = useState(false);
  const [hasCustomKey, setHasCustomKey] = useState(false);
  const [isApiKeyInputOpen, setIsApiKeyInputOpen] = useState(false);
  const [apiKeyInputValue, setApiKeyInputValue] = useState('');
  const [apiKeyToast, setApiKeyToast] = useState<string | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const messagesRef = useRef<ChatMessage[]>(messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const checkKeyStatus = () => {
      const key = (localStorage.getItem('gemini_api_key') || '').trim();
      setHasCustomKey(key.length > 10);
      setApiKeyInputValue(key);
    };

    checkKeyStatus();
    window.addEventListener('storage', checkKeyStatus);
    return () => window.removeEventListener('storage', checkKeyStatus);
  }, []);

  const handleSaveApiKeyInline = () => {
    const trimmed = apiKeyInputValue.trim();
    if (trimmed) {
      localStorage.setItem('gemini_api_key', trimmed);
      setHasCustomKey(trimmed.length > 10);
      window.dispatchEvent(new Event('storage'));
      setApiKeyToast('Đã lưu khóa Gemini tùy chọn. Nếu API lỗi, app vẫn tự trả lời từ kinh điển nội tại.');
      setTimeout(() => setApiKeyToast(null), 3500);
    } else {
      localStorage.removeItem('gemini_api_key');
      setHasCustomKey(false);
      window.dispatchEvent(new Event('storage'));
      setApiKeyToast('Đã chuyển về chế độ AI Nội Tại (100% từ kinh điển trong app).');
      setTimeout(() => setApiKeyToast(null), 3000);
    }
  };

  const handleClearApiKeyInline = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKeyInputValue('');
    setHasCustomKey(false);
    window.dispatchEvent(new Event('storage'));
    setApiKeyToast('Đã xóa khóa API — app tiếp tục trả lời 100% từ kinh điển nội tại.');
    setTimeout(() => setApiKeyToast(null), 3000);
  };

  const currentSuggestedQuestions = getQuestionsForFocusArea(focusArea);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialPrompt) {
      handleSend(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  const streamTextGradually = async (text: string, assistantId: string) => {
    const words = text.split(' ');
    let currentOutput = '';
    for (let i = 0; i < words.length; i += 5) {
      currentOutput += (i === 0 ? '' : ' ') + words.slice(i, i + 5).join(' ');
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: currentOutput } : msg
        )
      );
      await new Promise((r) => setTimeout(r, 15));
    }
  };

  const handleSend = async (
    textToSend?: string,
    options?: { skipStream?: boolean }
  ): Promise<string> => {
    const text = (textToSend || input).trim();
    if (!text) return '';
    if (isLoading && !options?.skipStream) return '';

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const cleanHistory = messagesRef.current.filter((m) => m.content && m.content.trim().length > 0);
    const newMessages = [...cleanHistory, userMessage];
    messagesRef.current = newMessages;
    setMessages(newMessages);
    if (!options?.skipStream) setInput('');
    setIsLoading(true);

    const assistantId = `assistant-${Date.now()}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    const withPlaceholder = [...newMessages, assistantPlaceholder];
    messagesRef.current = withPlaceholder;
    setMessages(withPlaceholder);

    const storedKey = (
      localStorage.getItem('gemini_api_key') ||
      (import.meta.env.VITE_GEMINI_API_KEY as string) ||
      ''
    ).trim();

    const cleanConversationHistory = newMessages
      .filter((m) => m.id !== 'welcome' && m.content.trim().length > 0)
      .map((m) => ({ id: m.id, role: m.role, content: m.content }));

    // Only call external /api/chat if the user explicitly configured a Gemini API key.
    // Otherwise run 100% inside the app with zero network errors or timeouts.
    if (storedKey.length > 10) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: cleanConversationHistory,
            focusArea,
            clientApiKey: storedKey,
          }),
        });

        clearTimeout(timeoutId);

        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('text/event-stream') && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder('utf-8');
          let accumulatedText = '';
          let sseBuffer = '';
          let smoothFallbackText = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            sseBuffer += decoder.decode(value, { stream: true });
            const lines = sseBuffer.split('\n');
            sseBuffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed.startsWith('data: ')) {
                const dataContent = trimmed.slice(6).trim();
                if (dataContent === '[DONE]') break;
                try {
                  const parsed = JSON.parse(dataContent);
                  if (parsed.smoothStream && parsed.text) {
                    smoothFallbackText = parsed.text;
                  } else if (parsed.text) {
                    accumulatedText += parsed.text;
                    setMessages((prev) =>
                      prev.map((msg) =>
                        msg.id === assistantId ? { ...msg, content: accumulatedText } : msg
                      )
                    );
                  }
                } catch {
                  // Ignore partial SSE chunk
                }
              }
            }
          }

          if (sseBuffer.trim().startsWith('data: ')) {
            const dataContent = sseBuffer.trim().slice(6).trim();
            if (dataContent !== '[DONE]') {
              try {
                const parsed = JSON.parse(dataContent);
                if (parsed.smoothStream && parsed.text) {
                  smoothFallbackText = parsed.text;
                } else if (parsed.text) {
                  accumulatedText += parsed.text;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantId ? { ...msg, content: accumulatedText } : msg
                    )
                  );
                }
              } catch {
                // Ignore
              }
            }
          }

          if (smoothFallbackText && accumulatedText.trim().length === 0) {
            if (options?.skipStream) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantId ? { ...msg, content: smoothFallbackText } : msg
                )
              );
            } else {
              await streamTextGradually(smoothFallbackText, assistantId);
            }
            setIsLoading(false);
            return smoothFallbackText;
          }

          if (accumulatedText.trim().length > 20) {
            setIsLoading(false);
            return accumulatedText;
          }
        }
      } catch {
        clearTimeout(timeoutId);
      }
    }

    // Built-in Scripture & Dharma Knowledge Engine — works 100% offline/in-app with zero errors
    const localDiscourse = getTailoredDiscourse(text, focusArea, cleanConversationHistory);
    if (options?.skipStream) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: localDiscourse } : msg
        )
      );
    } else {
      await streamTextGradually(localDiscourse, assistantId);
    }
    setIsLoading(false);
    return localDiscourse;
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleVoiceConversation = async (question: string): Promise<string> => {
    const clean = question.trim();
    if (!clean) return '';

    const cleanHistory = messagesRef.current
      .filter((m) => m.id !== 'welcome' && m.content.trim().length > 0)
      .map((m) => ({ id: m.id, role: m.role, content: m.content }));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: Date.now(),
    };

    const { spokenReply } = generateNaturalMonkReply(clean, focusArea, [
      ...cleanHistory,
      { id: userMsg.id, role: userMsg.role, content: userMsg.content },
    ]);

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now() + 1}`,
      role: 'assistant',
      content: spokenReply,
      timestamp: Date.now() + 1,
    };

    const nextMessages = [...messagesRef.current, userMsg, assistantMsg];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    return spokenReply;
  };

  const handleAppendVoiceTurn = (role: 'user' | 'assistant', text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const msg: ChatMessage = {
      id: `${role}-live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role,
      content: clean,
      timestamp: Date.now(),
    };
    const nextMessages = [...messagesRef.current, msg];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
  };

  const handleSpeech = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    setSpeakingId(id);
    speakBuddhistMaster(
      text,
      () => setSpeakingId(id),
      () => setSpeakingId(null),
      () => setSpeakingId(null)
    );
  };

  const handleResetChat = () => {
    setMessages([]);
    messagesRef.current = [];
    setIsOptionsOpen(false);
    setIsQuestionsVisible(false);
    setIsApiKeyInputOpen(false);
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto w-full px-3 sm:px-5 py-2 sm:py-3">
      {/* Ultra-minimal top action strip — book categories & settings stay hidden until opened */}
      <div className="flex items-center justify-between gap-2 pb-1.5 shrink-0">
        {hasMessages ? (
          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3E2723] text-[#FAF3E3] hover:bg-[#5D4037] border border-[#C5A059]/50 text-xs font-medium transition-all cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-[#E5C687]" />
            <span>Nói chuyện với Thầy</span>
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-1.5">
          {hasMessages && (
            <button
              type="button"
              onClick={handleResetChat}
              title="Làm mới cuộc trò chuyện"
              className="p-1.5 rounded-full border border-[#E7DFD5] bg-[#FAF7F2] hover:bg-[#EFE6D8] text-[#8C6D37] transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !isOptionsOpen;
              setIsOptionsOpen(next);
              if (!next) {
                setIsQuestionsVisible(false);
                setIsApiKeyInputOpen(false);
              }
            }}
            title={isOptionsOpen ? 'Ẩn tùy chọn' : 'Tùy chọn & chuyên đề'}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs transition-all cursor-pointer ${
              isOptionsOpen
                ? 'bg-[#3E2723] border-[#3E2723] text-[#FAF7F2]'
                : 'bg-[#FAF7F2] border-[#E7DFD5] text-[#6D5A4A] hover:bg-[#EFE6D8]'
            }`}
          >
            {isOptionsOpen ? (
              <X className="w-3.5 h-3.5" />
            ) : (
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C6D37]" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Options Drawer (hidden by default so opening screen stays completely serene) */}
      {isOptionsOpen && (
        <div className="bg-[#FAF7F2] border border-[#E7DFD5] rounded-2xl p-3 mb-2 shadow-sm shrink-0 space-y-2.5 animate-fade-in">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-semibold text-[#8C6D37] flex items-center gap-1 shrink-0 mr-1">
              <Compass className="w-3.5 h-3.5" />
              Chuyên đề:
            </span>
            {[
              { id: 'all', label: 'Toàn Thể' },
              { id: 'lieu_pham', label: 'Liễu Phàm' },
              { id: 'du_tinh_y', label: 'Du Tịnh Ý' },
              { id: 'a_di_da', label: 'A Di Đà' },
              { id: 'kinh_dien', label: 'Kinh Điển' },
              { id: 'dao_hoc', label: 'Đạo Học' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFocusArea(tab.id as FocusArea)}
                className={`px-2.5 py-1 text-xs rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  focusArea === tab.id
                    ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold'
                    : 'bg-[#EFE6D8]/60 text-[#6D5A4A] hover:bg-[#EFE6D8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsApiKeyInputOpen(!isApiKeyInputOpen)}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
                hasCustomKey
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                  : isApiKeyInputOpen
                  ? 'bg-[#E8DFC9] border-[#C5A059] text-[#3E2723] font-semibold'
                  : 'bg-[#F3ECE0] border-[#D5C7B2] text-[#8C6D37] hover:bg-[#EFE6D8]'
              }`}
            >
              <Key className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[11px]">
                {hasCustomKey ? 'Gemini AI + Nội Tại' : 'Khóa AI'}
              </span>
              {isApiKeyInputOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              type="button"
              onClick={() => setIsQuestionsVisible(!isQuestionsVisible)}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
                isQuestionsVisible
                  ? 'bg-[#E8DFC9] border-[#C5A059] text-[#3E2723]'
                  : 'bg-white border-[#D5C7B2] text-[#6D5A4A] hover:bg-[#EFE6D8]'
              }`}
            >
              <Sparkles className="w-3 h-3 text-[#C5A059]" />
              <span>Gợi ý ({currentSuggestedQuestions.length})</span>
              {isQuestionsVisible ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>
      )}

      {/* Dedicated Inline API Key Input Drawer */}
      {isOptionsOpen && isApiKeyInputOpen && (
        <div className="bg-[#FAF7F2] border border-[#E7DFD5] rounded-xl p-3 sm:p-4 mb-2 shadow-xs shrink-0 animate-fade-in text-[#3E2723]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#5D4037] flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#C5A059]" />
              Ô Nhập Khóa Google Gemini API Key
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-[#8C6D37] hover:text-[#5D4037] underline inline-flex items-center gap-0.5"
            >
              Lấy mã miễn phí tại Google AI Studio <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <input
                type="password"
                value={apiKeyInputValue}
                onChange={(e) => setApiKeyInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveApiKeyInline();
                  }
                }}
                placeholder="Dán mã khóa AIzaSy... vào đây"
                className="w-full bg-white border border-[#D5C7B2] rounded-lg pl-3 pr-8 py-2 text-xs sm:text-sm text-[#2C241D] font-mono focus:outline-hidden focus:ring-2 focus:ring-[#8C6D37] transition-all"
              />
              {apiKeyInputValue && (
                <button
                  type="button"
                  onClick={() => setApiKeyInputValue('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer p-0.5"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveApiKeyInline}
                className="px-3.5 py-2 bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C241D] rounded-lg text-xs font-semibold shadow-2xs transition-all cursor-pointer flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Lưu Khóa</span>
              </button>

              {hasCustomKey && (
                <button
                  type="button"
                  onClick={handleClearApiKeyInline}
                  className="px-3 py-2 border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-medium transition-all cursor-pointer"
                >
                  Xóa
                </button>
              )}

              {onOpenApiKeyModal && (
                <button
                  type="button"
                  onClick={onOpenApiKeyModal}
                  className="px-2.5 py-2 border border-[#D5C7B2] text-[#6D5A4A] hover:bg-[#EFE6D8] rounded-lg text-xs transition-all cursor-pointer"
                  title="Xem hướng dẫn chi tiết từng bước"
                >
                  Chi Tiết
                </button>
              )}
            </div>
          </div>

          {apiKeyToast ? (
            <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-md flex items-center gap-1.5 animate-fade-in font-medium">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{apiKeyToast}</span>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-[#8C7A6B]">
              {hasCustomKey
                ? '✓ Đang ưu tiên Gemini AI cá nhân của bạn, và tự động dự phòng về kinh điển nội tại nếu mất mạng hoặc API lỗi.'
                : '✓ Ứng dụng đang trả lời 100% từ kho kinh điển nội tại — hoàn toàn không cần API Key và không gặp lỗi.'}
            </p>
          )}
        </div>
      )}

      {/* Expandable Suggested Questions Drawer */}
      {isOptionsOpen && isQuestionsVisible && (
        <div className="bg-[#FAF7F2] border border-[#E7DFD5] rounded-xl p-3 mb-2 shadow-xs shrink-0 max-h-48 overflow-y-auto animate-fade-in text-[#3E2723]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#5D4037] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              Những Câu Hỏi Trọng Tâm Thường Gặp
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {currentSuggestedQuestions.map((q) => (
              <button
                key={q.id}
                onClick={() => {
                  handleSend(q.question);
                  setIsQuestionsVisible(false);
                  setIsOptionsOpen(false);
                }}
                className="text-left text-[11.5px] px-2.5 py-1.5 rounded-lg bg-white/80 hover:bg-[#EFE6D8] border border-[#E7DFD5] text-[#4A3B32] transition-all flex items-center justify-between group cursor-pointer"
              >
                <span className="line-clamp-1">{q.question}</span>
                <ChevronRight className="w-3 h-3 text-[#8C6D37] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area: Calm Centered Monk Sanctuary when empty, Clean Conversation when chatting */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto pr-1 sm:pr-2 ${
          hasMessages ? 'space-y-3 sm:space-y-4' : 'flex flex-col items-center justify-center'
        }`}
      >
        {!hasMessages && (
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#2D1F17] via-[#3B291E] to-[#261A13] border border-[#C5A059]/45 px-6 py-9 shadow-lg flex flex-col items-center text-center gap-5 text-[#FAF3E3]">
            <button
              type="button"
              onClick={() => {
                unlockSpeechAudio();
                stopSpeaking();
                setSpeakingId(null);
                setIsVoiceModalOpen(true);
              }}
              className="relative shrink-0 cursor-pointer focus:outline-hidden"
              title="Nhấn để nói chuyện trực tiếp với Thầy Khai Tâm"
            >
              <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-b from-[#E5C687] via-[#C5A059] to-[#6E4F28] animate-subtle-glow shadow-xl">
                <img
                  src="/master-meditating.jpg"
                  alt="Thầy Khai Tâm đang nhắm mắt ngồi thiền"
                  className="w-full h-full rounded-full object-cover object-center animate-master-breathe"
                />
              </div>
            </button>

            <h2 className="font-serif font-bold text-xl text-[#F6E8C8] tracking-wide">
              Thầy Khai Tâm
            </h2>

            <button
              type="button"
              onClick={() => {
                unlockSpeechAudio();
                stopSpeaking();
                setSpeakingId(null);
                setIsVoiceModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-b from-[#DFC07F] to-[#B98E43] hover:from-[#EAD092] hover:to-[#C89B4D] text-[#231812] text-sm font-bold shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-4 h-4" />
              <span>Nói chuyện với Thầy</span>
            </button>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[95%] sm:max-w-[88%] rounded-2xl p-3.5 sm:p-5 shadow-xs transition-all leading-relaxed text-sm ${
                msg.role === 'user'
                  ? 'bg-[#3E2723] text-[#FAF7F2] rounded-br-xs'
                  : 'bg-[#FAF7F2] border border-[#E7DFD5] text-[#2C241D] rounded-bl-xs'
              }`}
            >
              {/* Header meta */}
              {msg.role === 'assistant' && (
                <div className="flex items-center justify-between border-b border-[#E7DFD5]/80 pb-2 mb-3 text-xs text-[#8C6D37]">
                  <div className="flex items-center gap-2 font-semibold font-serif">
                    <img
                      src="/master-meditating.jpg"
                      alt="Thầy Khai Tâm"
                      className="w-6 h-6 rounded-full object-cover object-center ring-1 ring-[#C5A059]/70 shrink-0"
                    />
                    <span>THẦY KHAI TÂM</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleSpeech(msg.id, msg.content)}
                      title={speakingId === msg.id ? 'Dừng đọc' : 'Nghe Thầy đọc'}
                      className="p-1 rounded-md hover:bg-[#EFE6D8] text-[#8C6D37] transition-all cursor-pointer"
                    >
                      {speakingId === msg.id ? (
                        <VolumeX className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      title="Sao chép bài giảng"
                      className="p-1 rounded-md hover:bg-[#EFE6D8] text-[#8C6D37] transition-all cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Message Content with high-fidelity formatting */}
              {msg.role === 'user' ? (
                <div className="whitespace-pre-wrap font-sans text-[14px] sm:text-[15px] leading-relaxed text-[#FFFDF9] font-normal tracking-wide">
                  {msg.content}
                </div>
              ) : (
                <div className="space-y-2 whitespace-pre-wrap font-sans text-[13.5px] sm:text-[14.5px] leading-relaxed text-[#2C241D]">
                  {msg.content ? (
                    msg.content.split('\n').map((line, idx) => {
                      const trimmed = line.trim();
                      
                      // Section Headings
                      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
                        return (
                          <h4 key={idx} className="font-serif font-bold text-base sm:text-lg text-[#3E2723] mt-4 mb-2 first:mt-0 flex items-center gap-1.5 border-b border-[#EFE5D3]/60 pb-1">
                            <span>{trimmed.slice(2, -2)}</span>
                          </h4>
                        );
                      }
                      
                      // Scripture Citation Source lines: *(Trích: ...)* or (Trích: ...)
                      if (trimmed.startsWith('*(Trích:') || trimmed.startsWith('(Trích:')) {
                        const citationText = trimmed.replace(/^\*?\((Trích:[^)]+)\)\*?/, '$1');
                        const { bookId: targetBook, chapterId: targetChapter } = getChapterForCitation(citationText);

                        return (
                          <div key={idx} className="flex flex-wrap items-center gap-1.5 text-xs text-[#8C6D37] italic font-serif pl-4 -mt-1 mb-2 font-medium">
                            <BookOpen className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                            <span>({citationText})</span>
                            {onNavigateToLibrary && (
                              <button
                                onClick={() => onNavigateToLibrary(targetBook, targetChapter)}
                                className="ml-1.5 not-italic text-[10.5px] font-sans font-semibold text-[#8C6D37] hover:text-[#5D4037] underline underline-offset-2 cursor-pointer inline-flex items-center gap-0.5 transition-colors"
                                title="Xem kinh điển này trong Tủ Sách"
                              >
                                <span>Xem kinh văn</span>
                                <ChevronRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        );
                      }

                      // Scripture Quote Block: lines starting with >
                      if (trimmed.startsWith('>')) {
                        const quoteContent = trimmed.replace(/^>\s*/, '');
                        return (
                          <div key={idx} className="my-2.5 p-3 sm:p-4 rounded-xl bg-[#FAF5EB] border-l-4 border-[#C5A059] shadow-xs relative">
                            <div className="flex items-start gap-2.5">
                              <Quote className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5 opacity-90" />
                              <p className="font-serif italic text-[13.5px] sm:text-[14.5px] text-[#4A3B32] leading-relaxed">
                                {renderInlineMarkdown(quoteContent)}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      // Bullet list items
                      if (trimmed.startsWith('- ')) {
                        const itemContent = trimmed.slice(2);
                        return (
                          <div key={idx} className="pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-[#8C6D37] text-[#3E2723] my-1 leading-relaxed">
                            {renderInlineMarkdown(itemContent)}
                          </div>
                        );
                      }

                      // Numbered items (e.g. 1. 2. 3.)
                      if (/^\d+\.\s/.test(trimmed)) {
                        return (
                          <div key={idx} className="pl-1 text-[#3E2723] my-1.5 leading-relaxed font-serif font-normal">
                            {renderInlineMarkdown(trimmed)}
                          </div>
                        );
                      }

                      return (
                        <p key={idx} className={trimmed === '' ? 'h-1.5' : 'my-0.5'}>
                          {trimmed === '' ? null : renderInlineMarkdown(line)}
                        </p>
                      );
                    })
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-[#8C6D37] py-2 italic animate-pulse">
                      <Sparkles className="w-4 h-4 text-[#C5A059] animate-spin" />
                      <span>Thầy đang lắng lòng chiêm nghiệm kinh điển để hồi đáp đạo hữu...</span>
                    </div>
                  )}
                </div>
              )}

              {/* Timestamp */}
              <div className={`text-[10px] text-right mt-2 ${msg.role === 'user' ? 'text-[#D5C7B2]/90' : 'text-[#8C7A6B]/70'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Minimal Input Message Form */}
      <div className="pt-2 pb-1 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center bg-[#FAF7F2] border border-[#D5C7B2] rounded-full shadow-xs focus-within:ring-2 focus-within:ring-[#8C6D37] focus-within:border-transparent transition-all p-1.5 pl-4"
        >
          <input
            ref={textareaRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi Thầy..."
            disabled={isLoading}
            className="flex-1 bg-transparent py-1.5 text-sm text-[#2C241D] placeholder-[#9E8E81] focus:outline-hidden disabled:opacity-50"
          />

          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            title="Nói chuyện trực tiếp với Thầy"
            className="p-2 mr-1 rounded-full bg-[#EFE6D8] text-[#5D4037] hover:bg-[#E5D5BA] border border-[#C5A059]/45 transition-all cursor-pointer shrink-0"
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-full bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C241D] disabled:opacity-40 transition-all cursor-pointer shrink-0 shadow-2xs"
            title="Gửi câu hỏi"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Immersive Live Voice Meditation Sanctuary */}
      <LiveVoiceSanctuary
        isOpen={isVoiceModalOpen}
        focusArea={focusArea}
        onClose={() => setIsVoiceModalOpen(false)}
        onAskQuestion={handleVoiceConversation}
        onAppendTurn={handleAppendVoiceTurn}
      />
    </div>
  );
};
