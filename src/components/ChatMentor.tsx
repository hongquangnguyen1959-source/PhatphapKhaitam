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
  ExternalLink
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `**Nam Mô A Di Đà Phật.**\n\nChào mừng thiện tri thức đã hữu duyên ghé bước đến không gian vấn đạo Khai Tâm.\n\nĐức Phật từng dạy trong Kinh Pháp Cú:\n> *"Ý dẫn đầu các pháp, ý làm chủ, ý tạo. Với ý niệm thanh tịnh, an lạc bước theo sau như bóng không rời hình."*\n\nVà nơi các pháp bảo thù thắng:\n- Liễu Phàm Tứ Huấn: Khai thị đạo lý "Mệnh do ngã tác, phúc tự kỷ cầu", ba tâm sửa lỗi, ba bậc cải quá và mười phương tích thiện chuyển hóa vận mạng.\n- Du Tịnh Ý Công Ngộ Táo Thần Ký: Bóc trần cội rễ của "ý ác thâm căn" và thói giả thiện cầu danh bề ngoài, chỉ lối trở về với Tịnh Ý chí thành thuần khiết.\n- Tịnh Độ & Đức Phật A Di Đà: Bổn nguyện tiếp dẫn vãng sinh Tây Phương Cực Lạc, lấy việc đoạn ác tu thiện làm nền tảng tịnh nghiệp trang nghiêm.\n\nHôm nay nơi tâm đạo hữu đang có điều trăn trở về cuộc sống, nhân duyên, hay mối nghi nào về kinh điển giáo lý cần bần đạo cùng chia sẻ, đàm đạo?`,
      timestamp: Date.now(),
    },
  ]);

  const [input, setInput] = useState('');
  const [focusArea, setFocusArea] = useState<FocusArea>(selectedFocus);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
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
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `**Nam Mô A Di Đà Phật.**\n\nBần đạo đã lắng lòng thanh tịnh, sẵn sàng cùng đạo hữu đàm đạo và tháo gỡ mọi thắc mắc mới. Xin mời đạo hữu khởi xướng câu hỏi.`,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full px-2 sm:px-4 py-2 sm:py-3">
      {/* Top Header & Context Selection Bar */}
      <div className="bg-[#FAF7F2] border border-[#E7DFD5] rounded-xl p-2.5 mb-2 shadow-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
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
              onClick={() => setFocusArea(tab.id as FocusArea)}
              className={`px-2.5 py-1 text-xs rounded-md transition-all whitespace-nowrap cursor-pointer ${
                focusArea === tab.id
                  ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-2xs'
                  : 'bg-[#EFE6D8]/60 text-[#6D5A4A] hover:bg-[#EFE6D8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Direct Voice Conversation Button */}
          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#3E2723] text-[#FAF3E3] hover:bg-[#5D4037] border border-[#C5A059]/60 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
            title="Mở phòng đàm đạo bằng giọng nói trực tiếp cùng Thầy Khai Tâm"
          >
            <Mic className="w-3.5 h-3.5 text-[#E5C687]" />
            <span className="hidden sm:inline">Nói chuyện trực tiếp</span>
            <span className="sm:hidden">Đàm đạo</span>
          </button>

          {/* Inline API Key Toggle Button */}
          <button
            onClick={() => setIsApiKeyInputOpen(!isApiKeyInputOpen)}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
              hasCustomKey
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                : isApiKeyInputOpen
                ? 'bg-[#E8DFC9] border-[#C5A059] text-[#3E2723] font-semibold'
                : 'bg-[#F3ECE0] border-[#D5C7B2] text-[#8C6D37] hover:bg-[#EFE6D8]'
            }`}
            title="Chế độ AI Nội Tại (không cần API) — nhấn để tùy chọn kết nối Gemini"
          >
            <Key className="w-3.5 h-3.5 text-[#C5A059]" />
            <span className="font-semibold text-[11px]">
              {hasCustomKey ? 'Gemini AI + Nội Tại' : 'AI Nội Tại · Sẵn Sàng'}
            </span>
            {isApiKeyInputOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {/* Suggested Questions Drawer Button */}
          <button
            onClick={() => setIsQuestionsVisible(!isQuestionsVisible)}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
              isQuestionsVisible
                ? 'bg-[#E8DFC9] border-[#C5A059] text-[#3E2723]'
                : 'bg-[#FAF7F2] border-[#D5C7B2] text-[#6D5A4A] hover:bg-[#EFE6D8]'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#C5A059]" />
            <span>Gợi ý ({currentSuggestedQuestions.length})</span>
            {isQuestionsVisible ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            onClick={handleResetChat}
            title="Làm mới cuộc đàm đạo"
            className="p-1 rounded-lg hover:bg-[#EFE6D8] text-[#8C6D37] transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dedicated Inline API Key Input Drawer */}
      {isApiKeyInputOpen && (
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
      {isQuestionsVisible && (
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

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 pr-1 sm:pr-2 rounded-xl">
        {/* Serene Meditating Monk Presence Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[#2D1F17] via-[#3B291E] to-[#2D1F17] border border-[#C5A059]/45 p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 text-[#FAF3E3]">
          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            className="relative shrink-0 group cursor-pointer focus:outline-hidden"
            title="Nhấn để nói chuyện trực tiếp với Thầy Khai Tâm"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-0.5 bg-gradient-to-b from-[#E5C687] via-[#C5A059] to-[#6E4F28] animate-subtle-glow">
              <img
                src="/master-meditating.jpg"
                alt="Thầy Khai Tâm đang nhắm mắt ngồi thiền"
                className="w-full h-full rounded-full object-cover object-center animate-master-breathe"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#C5A059] text-[#231812] flex items-center justify-center shadow-md ring-2 ring-[#2D1F17] group-hover:scale-105 transition-transform">
              <Mic className="w-3.5 h-3.5" />
            </span>
          </button>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h3 className="font-serif font-bold text-sm sm:text-base text-[#F6E8C8] tracking-wide">
                Thầy Khai Tâm · Tĩnh Tọa Lắng Nghe
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-900/55 border border-emerald-400/40 text-[10px] text-emerald-100 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Sẵn sàng
              </span>
            </div>
            <p className="text-xs text-[#DFCFAF] mt-1 leading-relaxed">
              Đạo hữu có thể trò chuyện trực tiếp bằng giọng nói hai chiều hoặc nhắn tin cùng Thầy — mọi lời khai thị đều nương vào kinh điển nội tại trong ứng dụng.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-b from-[#DFC07F] to-[#B98E43] hover:from-[#EAD092] hover:to-[#C89B4D] text-[#231812] text-xs font-bold shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <Mic className="w-4 h-4" />
            <span>Nói chuyện với Thầy</span>
          </button>
        </div>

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
                    <span className="text-[10px] font-sans font-normal opacity-80">
                      • {focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Phật A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Phật Pháp' : focusArea === 'dao_hoc' ? 'Đạo Đức Kinh & Đạo Học' : 'Toàn Thể Phật Pháp & Đạo Học'}
                    </span>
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

      {/* Quick Question Chips */}
      {currentSuggestedQuestions.length > 0 && !isLoading && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 shrink-0">
          <span className="text-[10px] text-[#8C6D37] font-semibold flex items-center gap-1 shrink-0">
            <Sparkles className="w-3 h-3 text-[#C5A059]" />
            Gợi ý:
          </span>
          {currentSuggestedQuestions.slice(0, 6).map((q) => (
            <button
              key={q.id}
              onClick={() => handleSend(q.question)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#EFE6D8] border border-[#E7DFD5] text-[#5D4A3A] transition-all whitespace-nowrap cursor-pointer shrink-0 shadow-2xs hover:border-[#C5A059]"
            >
              {q.badge ? `[${q.badge}] ` : ''}{q.question.length > 40 ? q.question.slice(0, 38) + '...' : q.question}
            </button>
          ))}
        </div>
      )}

      {/* Input Message Form */}
      <div className="pt-1 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center bg-[#FAF7F2] border border-[#D5C7B2] rounded-2xl shadow-xs focus-within:ring-2 focus-within:ring-[#8C6D37] focus-within:border-transparent transition-all p-1.5 sm:p-2"
        >
          <input
            ref={textareaRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Hỏi thầy về ${focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Phật A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Phật Pháp' : focusArea === 'dao_hoc' ? 'Đạo Đức Kinh & Đạo Học' : 'Toàn Thể Phật Pháp & Đạo Học'}...`}
            disabled={isLoading}
            className="flex-1 bg-transparent px-3 py-1.5 sm:py-2 text-sm text-[#2C241D] placeholder-[#9E8E81] focus:outline-hidden disabled:opacity-50"
          />

          <button
            type="button"
            onClick={() => {
              unlockSpeechAudio();
              stopSpeaking();
              setSpeakingId(null);
              setIsVoiceModalOpen(true);
            }}
            title="Nói chuyện trực tiếp bằng giọng nói với Thầy Khai Tâm"
            className="p-2 sm:p-2.5 mr-1 rounded-xl bg-[#EFE6D8] text-[#5D4037] hover:bg-[#E5D5BA] border border-[#C5A059]/45 transition-all cursor-pointer shrink-0"
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 sm:p-2.5 rounded-xl bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C241D] disabled:opacity-40 transition-all cursor-pointer shrink-0 shadow-2xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-[#8C7A6B] px-2 pt-1.5">
          <span>Chuyên đề: <strong className="text-[#5D4037]">{focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Tịnh Độ & A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Phật Pháp' : focusArea === 'dao_hoc' ? 'Đạo Đức Kinh & Đạo Học' : 'Toàn Thể Phật Pháp & Đạo Học'}</strong></span>
          <span className="flex items-center gap-1">
            <span>Khai Tâm AI • Dựa trên kinh điển nội tại, không cần API</span>
          </span>
        </div>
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
