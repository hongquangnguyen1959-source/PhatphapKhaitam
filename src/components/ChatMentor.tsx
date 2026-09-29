import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FocusArea, SuggestedQuestionItem } from '../types';
import { getQuestionsForFocusArea } from '../data/scriptures';
import { playZenBell } from '../utils/audio';
import { 
  Send, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Compass, 
  Feather, 
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Eye,
  EyeOff,
  HelpCircle
} from 'lucide-react';

interface ChatMentorProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  selectedFocus?: FocusArea;
}

export const ChatMentor: React.FC<ChatMentorProps> = ({
  initialPrompt,
  onClearInitialPrompt,
  selectedFocus = 'all',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `**Nam Mô A Di Đà Phật.**\n\nChào mừng thiện tri thức đã hữu duyên ghé bước đến không gian vấn đạo **Khai Tâm**.\n\nĐức Phật từng dạy trong Kinh Pháp Cú:\n> *"Ý dẫn đầu các pháp, ý làm chủ, ý tạo. Với ý niệm thanh tịnh, an lạc bước theo sau như bóng không rời hình."*\n\nVà nơi các pháp bảo thù thắng:\n- **Liễu Phàm Tứ Huấn**: Khai thị cho chúng ta đạo lý *"Mệnh do ngã tác, phúc tự kỷ cầu"*, 3 tâm sửa lỗi, 3 bậc cải quá và 10 phương tích thiện chuyển hóa vận mạng.\n- **Du Tịnh Ý Công Ngộ Táo Thần Ký**: Bóc trần cội rễ của *"Ý ác thâm căn"* và thói giả thiện cầu danh bề ngoài, chỉ lối trở về với Tịnh Ý chí thành.\n- **Tịnh Độ & Đức Phật A Di Đà**: Bổn nguyện tiếp dẫn vãng sinh Tây Phương Cực Lạc, lấy việc đoạn ác tu thiện của Liễu Phàm và Táo Thần Ký làm nền tảng tịnh nghiệp trang nghiêm.\n\nHôm nay nơi tâm đạo hữu đang có điều trăn trở về cuộc sống, nhân duyên, hay mối nghi nào về kinh điển giáo lý cần bần đạo cùng chia sẻ, đàm đạo?`,
      timestamp: Date.now(),
    },
  ]);

  const [input, setInput] = useState('');
  const [focusArea, setFocusArea] = useState<FocusArea>(selectedFocus);
  const [includePracticalSteps, setIncludePracticalSteps] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [isQuestionsVisible, setIsQuestionsVisible] = useState(true); // Toggle to show/hide the questions section

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Filtered suggested questions strictly matching active focus tab
  const currentSuggestedQuestions = getQuestionsForFocusArea(focusArea);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle incoming initial prompt from Library "Hỏi Thầy về đoạn này"
  useEffect(() => {
    if (initialPrompt) {
      handleSend(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const assistantId = `assistant-${Date.now()}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setMessages([...newMessages, assistantPlaceholder]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          focusArea,
          includePracticalSteps,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Lỗi máy chủ (${response.status})`);
      }

      if (!response.body) {
        throw new Error('Không thể khởi tạo đường truyền dữ liệu');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunkStr = decoder.decode(value, { stream: true });
        const lines = chunkStr.split('\n');

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const dataContent = trimmed.slice(6);
            if (dataContent === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(dataContent);
              if (parsed.text) {
                accumulatedText += parsed.text;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId ? { ...msg, content: accumulatedText } : msg
                  )
                );
              } else if (parsed.error) {
                accumulatedText += `\n\n*[Lỗi: ${parsed.error}]*`;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId ? { ...msg, content: accumulatedText } : msg
                  )
                );
              }
            } catch {
              // Non-JSON chunk, ignore
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                content: `*A Di Đà Phật. Có sự gián đoạn trong đường truyền: ${err.message || 'Xin đạo hữu hoan hỷ thử lại trong giây lát.'}*`,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeech = (id: string, text: string) => {
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown characters for pleasant speech synthesis
    const cleanText = text
      .replace(/[#*`_>~]/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\n+/g, '. ');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'vi-VN';
    utterance.rate = 0.92; // Serene, calm pace
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const resetChat = () => {
    window.speechSynthesis.cancel();
    setSpeakingId(null);
    playZenBell();
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: `**Nam Mô A Di Đà Phật.**\n\nTâm niệm đã trở về trạng thái an tĩnh ban đầu. Đạo hữu có trăn trở hay điều gì muốn cùng bần đạo đàm đạo tiếp theo trong chuyên đề **${getFocusAreaTitle(focusArea)}**?`,
        timestamp: Date.now(),
      },
    ]);
  };

  function getFocusAreaTitle(area: FocusArea): string {
    switch (area) {
      case 'lieu_pham':
        return 'Liễu Phàm Tứ Huấn';
      case 'du_tinh_y':
        return 'Du Tịnh Ý Công Ngộ Táo Thần Ký';
      case 'a_di_da':
        return 'Tịnh Độ & Đức Phật A Di Đà';
      case 'kinh_dien':
        return 'Kinh Điển Căn Bản';
      default:
        return 'Toàn Thể Phật Pháp';
    }
  }

  // Display limited or full questions
  const displayedQuestions = showAllQuestions
    ? currentSuggestedQuestions
    : currentSuggestedQuestions.slice(0, 4);

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] max-w-5xl mx-auto px-3 sm:px-6 py-3">
      {/* Top Filter Bar: Focus Areas (Accessible Functional Segmented Buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#E7DFD5]">
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-[#EFE8DC] rounded-lg text-xs font-medium">
          <button
            onClick={() => setFocusArea('all')}
            className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
              focusArea === 'all'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Toàn Thể Giáo Lý
          </button>
          <button
            onClick={() => setFocusArea('lieu_pham')}
            className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
              focusArea === 'lieu_pham'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Liễu Phàm Tứ Huấn
          </button>
          <button
            onClick={() => setFocusArea('du_tinh_y')}
            className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
              focusArea === 'du_tinh_y'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Du Tịnh Ý Công
          </button>
          <button
            onClick={() => setFocusArea('a_di_da')}
            className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
              focusArea === 'a_di_da'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            A Di Đà & Tịnh Độ
          </button>
          <button
            onClick={() => setFocusArea('kinh_dien')}
            className={`px-2.5 py-1.5 rounded-md transition-all cursor-pointer ${
              focusArea === 'kinh_dien'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Kinh Điển Căn Bản
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Toggle Suggested Questions View */}
          <button
            onClick={() => setIsQuestionsVisible(!isQuestionsVisible)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-all cursor-pointer ${
              isQuestionsVisible
                ? 'bg-[#FAF7F2] border-[#D5C7B2] text-[#8C6D37] hover:bg-[#EFE6D8]'
                : 'bg-[#EFE8DC] border-[#D5C7B2] text-[#5D4A3A] hover:bg-[#E2D6C5]'
            }`}
            title={isQuestionsVisible ? 'Ẩn mục gợi ý mối nghi để màn hình rộng hơn' : 'Hiện mục gợi ý mối nghi'}
          >
            {isQuestionsVisible ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ẩn gợi ý</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#8C6D37]" />
                <span className="hidden sm:inline">Hiện gợi ý ({currentSuggestedQuestions.length})</span>
                <span className="sm:hidden">Gợi ý</span>
              </>
            )}
          </button>

          <label className="flex items-center gap-1.5 text-xs text-[#6A5A4B] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includePracticalSteps}
              onChange={(e) => setIncludePracticalSteps(e.target.checked)}
              className="rounded text-[#8C6D37] focus:ring-[#8C6D37] w-3.5 h-3.5"
            />
            <span className="hidden sm:inline">Kèm 2-3 việc hành trì</span>
          </label>

          <button
            onClick={resetChat}
            title="Làm mới cuộc đàm đạo"
            className="p-1.5 rounded-md text-[#7A6B5C] hover:text-[#3E2723] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                  isUser
                    ? 'bg-[#4A554A] text-[#FAF7F2] border-[#3B443B]'
                    : 'bg-[#EAE1D2] text-[#8C6D37] border-[#D5C7B2]'
                }`}
              >
                {isUser ? (
                  <Feather className="w-4 h-4" />
                ) : (
                  <Compass className="w-4.5 h-4.5" />
                )}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 sm:p-5 shadow-xs transition-all ${
                  isUser
                    ? 'bg-[#3E2723] text-[#FAF7F2] rounded-tr-xs'
                    : 'bg-[#FFFFFF] border border-[#E9E1D5] text-[#2C241D] rounded-tl-xs'
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0E9DF] text-xs text-[#8C6D37]">
                    <span className="font-semibold tracking-wide flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5" />
                      THẦY KHAI TÂM · {getFocusAreaTitle(focusArea)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSpeech(message.id, message.content)}
                        title={speakingId === message.id ? 'Dừng đọc' : 'Nghe thầy giảng'}
                        className="p-1 text-[#7A6B5C] hover:text-[#3E2723] hover:bg-[#FAF7F2] rounded transition-colors cursor-pointer"
                      >
                        {speakingId === message.id ? (
                          <VolumeX className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleCopy(message.id, message.content)}
                        title="Sao chép lời khai thị"
                        className="p-1 text-[#7A6B5C] hover:text-[#3E2723] hover:bg-[#FAF7F2] rounded transition-colors cursor-pointer"
                      >
                        {copiedId === message.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Render Text with Markdown paragraphs and blockquotes */}
                <div className="space-y-3 leading-relaxed text-sm sm:text-base font-normal font-serif">
                  {message.content ? (
                    message.content.split('\n\n').map((paragraph, pIdx) => {
                      if (paragraph.startsWith('>')) {
                        return (
                          <blockquote
                            key={pIdx}
                            className="pl-3.5 py-1 border-l-3 border-[#C5A059] italic text-[#4A3B32] bg-[#FAF8F5] my-2"
                          >
                            {paragraph.replace(/^>\s*/, '')}
                          </blockquote>
                        );
                      }
                      if (paragraph.startsWith('###') || paragraph.startsWith('##')) {
                        return (
                          <h4
                            key={pIdx}
                            className="font-bold text-[#3E2723] pt-2 text-base font-sans"
                          >
                            {paragraph.replace(/^#+\s*/, '')}
                          </h4>
                        );
                      }
                      // Regular paragraph, process bold syntax **...**
                      return (
                        <p key={pIdx} className="whitespace-pre-line">
                          {paragraph.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return (
                                <strong
                                  key={i}
                                  className={isUser ? 'text-amber-200 font-semibold' : 'text-[#3E2723] font-semibold'}
                                >
                                  {part.slice(2, -2)}
                                </strong>
                              );
                            }
                            return part;
                          })}
                        </p>
                      );
                    })
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-[#8C6D37] py-2">
                      <span className="w-2 h-2 rounded-full bg-[#8C6D37] animate-ping" />
                      <span>Thầy đang lắng tâm quán chiếu và khai thị...</span>
                    </div>
                  )}
                </div>

                <div
                  className={`text-[10px] mt-2 pt-1 flex justify-end ${
                    isUser ? 'text-[#D7CCC8]' : 'text-[#A09284]'
                  }`}
                >
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Inquiries (CAN BE TOGGLED: EXPAND / COLLAPSE) */}
      {isQuestionsVisible ? (
        <div className="py-2.5 px-3 rounded-xl bg-[#FAF8F5] border border-[#E7DFD5] mb-2 shadow-2xs transition-all animate-fadeIn">
          <div className="flex items-center justify-between gap-2 text-xs text-[#7A6B5C] mb-2">
            <div className="flex items-center gap-1.5 font-medium text-[#3E2723]">
              <Sparkles className="w-3.5 h-3.5 text-[#8C6D37]" />
              <span>
                Mối nghi thường gặp trong <strong className="text-[#8C6D37]">{getFocusAreaTitle(focusArea)}</strong>:
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {currentSuggestedQuestions.length > 4 && (
                <button
                  onClick={() => setShowAllQuestions(!showAllQuestions)}
                  className="text-[11px] text-[#8C6D37] hover:text-[#3E2723] font-medium flex items-center gap-0.5 cursor-pointer"
                >
                  <span>{showAllQuestions ? 'Thu gọn' : `Xem tất cả (${currentSuggestedQuestions.length})`}</span>
                  <ChevronRight className={`w-3 h-3 transition-transform ${showAllQuestions ? 'rotate-90' : ''}`} />
                </button>
              )}
              
              <button
                onClick={() => setIsQuestionsVisible(false)}
                className="text-[11px] text-[#A09284] hover:text-[#3E2723] p-0.5 rounded hover:bg-[#EFE6D8] transition-colors cursor-pointer flex items-center gap-0.5"
                title="Ẩn khung gợi ý để mở rộng không gian xem tin nhắn"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ẩn</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
            {displayedQuestions.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSend(item.question)}
                className="text-left p-2 rounded-lg border border-[#E7DFD5] bg-[#FFFFFF] hover:border-[#C5A059] hover:bg-[#FDFBF7] transition-all text-xs group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between text-[11px] text-[#8C6D37] font-semibold mb-0.5">
                  <span>{item.category}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#FAF7F2] border border-[#E8DFC9] text-[#7A6B5C]">
                    {item.badge}
                  </span>
                </div>
                <div className="text-[#3E2723] line-clamp-2 leading-snug font-serif group-hover:text-[#1F1914]">
                  {item.question}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Compact Bar when Hidden */
        <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7DFD5] text-xs">
          <div className="flex items-center gap-1.5 text-[#7A6B5C]">
            <Sparkles className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span>Đang ẩn khung gợi ý ({currentSuggestedQuestions.length} câu hỏi chuyên sâu)</span>
          </div>
          <button
            onClick={() => setIsQuestionsVisible(true)}
            className="flex items-center gap-1 text-[#8C6D37] hover:text-[#3E2723] font-medium text-xs cursor-pointer hover:underline"
          >
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Bấm để hiện gợi ý</span>
          </button>
        </div>
      )}

      {/* Chat Input Field */}
      <div className="pt-1 border-t border-[#E7DFD5]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center bg-[#FFFFFF] border border-[#D5C7B2] rounded-xl shadow-xs focus-within:border-[#8C6D37] focus-within:ring-1 focus-within:ring-[#8C6D37] transition-all"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Hỏi thầy về ${getFocusAreaTitle(focusArea)}, hoặc chia sẻ nỗi niềm tâm sự...`}
            className="w-full px-4 py-3 text-sm text-[#2C241D] placeholder-[#A09284] bg-transparent resize-none focus:outline-none"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`m-2 p-2 rounded-lg transition-all flex items-center justify-center ${
              input.trim() && !isLoading
                ? 'bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] cursor-pointer'
                : 'bg-[#EAE1D2] text-[#A09284] cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[11px] text-center text-[#8C7B6D] mt-1">
          Chuyên đề: <strong>{getFocusAreaTitle(focusArea)}</strong> · Nhấn nút <strong>Ẩn/Hiện gợi ý</strong> ở thanh trên để tùy chỉnh không gian màn hình.
        </p>
      </div>
    </div>
  );
};
