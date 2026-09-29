import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FocusArea, SuggestedQuestionItem } from '../types';
import { getQuestionsForFocusArea } from '../data/scriptures';
import { playZenBell } from '../utils/audio';
import { getTailoredDiscourse } from '../utils/fallbackDiscourse';
import { speakBuddhistMaster, stopSpeaking } from '../utils/speech';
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
  Eye, 
  EyeOff,
  BookOpen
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
      content: `Nam Mô A Di Đà Phật.\n\nChào mừng thiện tri thức đã hữu duyên ghé bước đến không gian vấn đạo Khai Tâm.\n\nĐức Phật từng dạy trong Kinh Pháp Cú:\n> *"Ý dẫn đầu các pháp, ý làm chủ, ý tạo. Với ý niệm thanh tịnh, an lạc bước theo sau như bóng không rời hình."*\n\nVà nơi các pháp bảo thù thắng:\n- Liễu Phàm Tứ Huấn: Khai thị đạo lý "Mệnh do ngã tác, phúc tự kỷ cầu", ba tâm sửa lỗi, ba bậc cải quá và mười phương tích thiện chuyển hóa vận mạng.\n- Du Tịnh Ý Công Ngộ Táo Thần Ký: Bóc trần cội rễ của "ý ác thâm căn" và thói giả thiện cầu danh bề ngoài, chỉ lối trở về với Tịnh Ý chí thành thuần khiết.\n- Tịnh Độ & Đức Phật A Di Đà: Bổn nguyện tiếp dẫn vãng sinh Tây Phương Cực Lạc, lấy việc đoạn ác tu thiện làm nền tảng tịnh nghiệp trang nghiêm.\n\nHôm nay nơi tâm đạo hữu đang có điều trăn trở về cuộc sống, nhân duyên, hay mối nghi nào về kinh điển giáo lý cần bần đạo cùng chia sẻ, đàm đạo?`,
      timestamp: Date.now(),
    },
  ]);

  const [input, setInput] = useState('');
  const [focusArea, setFocusArea] = useState<FocusArea>(selectedFocus);
  const [includePracticalSteps, setIncludePracticalSteps] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showAllQuestions, setShowAllQuestions] = useState(true); // Default to showing full rich list
  const [isQuestionsVisible, setIsQuestionsVisible] = useState(false); // Default clean view, expandable anytime

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);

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

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('text/event-stream')) {
        throw new Error('Static host or unsupported stream');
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
      console.warn('Network/Server stream fallback activated:', err);
      // Instant graceful streaming of tailored Buddhist master wisdom discourse
      const fallbackDiscourse = getTailoredDiscourse(text, focusArea);
      const words = fallbackDiscourse.split(' ');
      let currentOutput = '';
      
      for (let i = 0; i < words.length; i += 4) {
        currentOutput += (i === 0 ? '' : ' ') + words.slice(i, i + 4).join(' ');
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: currentOutput } : msg
          )
        );
        // Subtle natural typing pacing
        await new Promise((r) => setTimeout(r, 20));
      }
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

  const resetChat = () => {
    stopSpeaking();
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
        return 'Du Tịnh Ý Công';
      case 'a_di_da':
        return 'A Di Đà & Tịnh Độ';
      case 'kinh_dien':
        return 'Kinh Điển Căn Bản';
      default:
        return 'Toàn Thể Phật Pháp';
    }
  }

  const displayedQuestions = showAllQuestions
    ? currentSuggestedQuestions
    : currentSuggestedQuestions.slice(0, 6);

  return (
    <div className="flex flex-col h-full max-h-full w-full px-1.5 sm:px-4 py-1.5 overflow-hidden">
      {/* Unified Single-Row Toolbar (Logically organized & space-efficient) */}
      <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-[#E7DFD5] shrink-0 w-full">
        {/* Horizontal Scrollable Focus Filters (Single Row) */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 max-w-[calc(100%-85px)] sm:max-w-[calc(100%-140px)]">
          <button
            onClick={() => setFocusArea('all')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap ${
              focusArea === 'all'
                ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-xs'
                : 'bg-[#EFE8DC] text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Toàn Thể
          </button>
          <button
            onClick={() => setFocusArea('lieu_pham')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap ${
              focusArea === 'lieu_pham'
                ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-xs'
                : 'bg-[#EFE8DC] text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Liễu Phàm
          </button>
          <button
            onClick={() => setFocusArea('du_tinh_y')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap ${
              focusArea === 'du_tinh_y'
                ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-xs'
                : 'bg-[#EFE8DC] text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Du Tịnh Ý
          </button>
          <button
            onClick={() => setFocusArea('a_di_da')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap ${
              focusArea === 'a_di_da'
                ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-xs'
                : 'bg-[#EFE8DC] text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            A Di Đà
          </button>
          <button
            onClick={() => setFocusArea('kinh_dien')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer text-xs whitespace-nowrap ${
              focusArea === 'kinh_dien'
                ? 'bg-[#3E2723] text-[#FAF7F2] font-semibold shadow-xs'
                : 'bg-[#EFE8DC] text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Kinh Căn Bản
          </button>
        </div>

        {/* Right Action Icons (In-line, no 2nd row) */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setIsQuestionsVisible(!isQuestionsVisible)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
              isQuestionsVisible
                ? 'bg-[#FAF7F2] border-[#C5A059] text-[#8C6D37]'
                : 'bg-[#EFE8DC] border-[#D5C7B2] text-[#5D4A3A] hover:bg-[#E2D6C5]'
            }`}
            title="Xem toàn bộ gợi ý mối nghi thường gặp"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8C6D37]" />
            <span className="text-[11px] font-medium">Gợi ý ({currentSuggestedQuestions.length})</span>
          </button>

          <button
            onClick={resetChat}
            title="Làm mới cuộc đàm đạo"
            className="p-1 rounded-md text-[#7A6B5C] hover:text-[#3E2723] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Suggested Inquiries (EXPANDABLE/COLLAPSIBLE DRAWER - Displaying 5+ Questions at once) */}
      {isQuestionsVisible && (
        <div className="py-2.5 px-2.5 sm:px-3 rounded-xl bg-[#FAF8F5] border border-[#E7DFD5] my-1 shadow-md shrink-0 transition-all w-full z-20">
          <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#7A6B5C] mb-2 pb-1 border-b border-[#F0E9DF]">
            <div className="flex items-center gap-1.5 font-medium text-[#3E2723]">
              <Sparkles className="w-3.5 h-3.5 text-[#8C6D37]" />
              <span className="truncate">
                Danh sách mối nghi trong <strong className="text-[#8C6D37]">{getFocusAreaTitle(focusArea)}</strong> ({currentSuggestedQuestions.length} câu hỏi):
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setIsQuestionsVisible(false)}
                className="text-[11px] text-[#A09284] hover:text-[#3E2723] px-2 py-0.5 rounded hover:bg-[#EFE6D8] transition-colors cursor-pointer flex items-center gap-0.5 font-medium"
                title="Đóng khung gợi ý"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Đóng</span>
              </button>
            </div>
          </div>

          {/* Expanded Scrollable Grid (High enough to show 5-6 questions comfortably) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[52vh] sm:max-h-80 overflow-y-auto pr-1">
            {currentSuggestedQuestions.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  handleSend(item.question);
                  setIsQuestionsVisible(false);
                }}
                className="text-left p-2.5 rounded-lg border border-[#E7DFD5] bg-[#FFFFFF] hover:border-[#C5A059] hover:bg-[#FDFBF7] transition-all text-xs group cursor-pointer shadow-2xs hover:shadow-xs flex flex-col justify-between gap-1"
              >
                <div className="flex items-center justify-between text-[10px] text-[#8C6D37] font-semibold">
                  <span className="flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#EFE8DC] text-[#3E2723] text-[9px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate">{item.category}</span>
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#FAF7F2] border border-[#E8DFC9] text-[#7A6B5C] shrink-0 ml-1">
                    {item.badge}
                  </span>
                </div>
                <div className="text-[#2C241D] text-xs font-serif leading-snug group-hover:text-[#1F1914] pt-0.5">
                  {item.question}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Stream Container: Full Screen Edge-to-Edge Utilization */}
      <div className="flex-1 min-h-0 overflow-y-auto py-2 space-y-3 px-0.5 w-full">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`w-full flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {isUser ? (
                /* User Message Bubble */
                <div className="max-w-[94%] sm:max-w-[80%] rounded-2xl px-3.5 py-2.5 bg-[#3E2723] text-[#FAF7F2] shadow-xs text-sm">
                  <div className="whitespace-pre-line font-serif leading-relaxed">
                    {message.content}
                  </div>
                  <div className="text-[9px] text-[#D7CCC8] mt-1 text-right">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ) : (
                /* Full-Width Assistant Message (Sát 2 bên lề để tối đa diện tích đọc) */
                <div className="w-full rounded-xl sm:rounded-2xl p-3 sm:p-4 bg-[#FFFFFF] border border-[#E9E1D5] text-[#2C241D] shadow-2xs">
                  {/* Master Header with actions */}
                  <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#F0E9DF] text-xs text-[#8C6D37]">
                    <div className="flex items-center gap-1.5 font-semibold text-[11px] sm:text-xs">
                      <div className="w-5 h-5 rounded-full bg-[#EAE1D2] text-[#8C6D37] border border-[#D5C7B2] flex items-center justify-center">
                        <Compass className="w-3 h-3" />
                      </div>
                      <span>THẦY KHAI TÂM · {getFocusAreaTitle(focusArea)}</span>
                    </div>

                    <div className="flex items-center gap-1">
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

                  {/* Render Full-Width Markdown Content with Refined Typography */}
                  <div className="space-y-2.5 leading-relaxed text-[13.5px] sm:text-[14.5px] font-normal font-serif text-[#2C241D]">
                    {message.content ? (
                      message.content.split('\n\n').map((paragraph, pIdx) => {
                        const trimmedP = paragraph.trim();

                        // 1. Dòng xưng niệm Nam Mô A Di Đà Phật -> In đậm trang trọng
                        if (/^(\*\*|\*|)?Nam\s+Mô\s+A\s+Di\s+Đà\s+Phật[\.\!\*]*$/i.test(trimmedP)) {
                          return (
                            <div
                              key={pIdx}
                              className="font-bold text-[#8C6D37] text-[15px] sm:text-[16px] tracking-wide py-0.5"
                            >
                              Nam Mô A Di Đà Phật.
                            </div>
                          );
                        }

                        // 2. Trích dẫn Blockquote
                        if (paragraph.startsWith('>')) {
                          return (
                            <blockquote
                              key={pIdx}
                              className="pl-3 py-1.5 border-l-2 border-[#C5A059] italic text-[#4A3B32] bg-[#FAF8F5] my-1 text-xs sm:text-[13.5px] rounded-r-md"
                            >
                              {paragraph.replace(/^>\s*/, '')}
                            </blockquote>
                          );
                        }

                        // 3. Tiêu đề Markdown ### hoặc ##
                        if (paragraph.startsWith('###') || paragraph.startsWith('##')) {
                          return (
                            <h4
                              key={pIdx}
                              className="font-bold text-[#3E2723] pt-2 pb-0.5 text-[14px] sm:text-[15px] font-serif tracking-wide border-b border-[#F0E9DF]/60"
                            >
                              {paragraph.replace(/^#+\s*/, '')}
                            </h4>
                          );
                        }

                        // 4. Đoạn văn thông thường hoặc các dòng mục số 1, 2, 3...
                        const lines = paragraph.split('\n');
                        return (
                          <div key={pIdx} className="space-y-1">
                            {lines.map((line, lIdx) => {
                              const trimmedLine = line.trim();

                              // Kiểm tra dòng chào Nam Mô A Di Đà Phật
                              if (/^(\*\*|\*|)?Nam\s+Mô\s+A\s+Di\s+Đà\s+Phật[\.\!\*]*$/i.test(trimmedLine)) {
                                return (
                                  <div
                                    key={lIdx}
                                    className="font-bold text-[#8C6D37] text-[15px] sm:text-[16px] tracking-wide py-0.5"
                                  >
                                    Nam Mô A Di Đà Phật.
                                  </div>
                                );
                              }

                              // Kiểm tra dòng mục số 1, 2, 3, 4, 5... -> In đậm
                              const numberedMatch = trimmedLine.match(/^(\*\*|\*|)?(\d+[\.\)]\s+.*?)([\*]{0,2})$/);
                              if (numberedMatch && numberedMatch[2].length < 130 && !trimmedLine.includes('hộc') && !trimmedLine.includes('đổi thành')) {
                                return (
                                  <div
                                    key={lIdx}
                                    className="font-bold text-[#3E2723] pt-2.5 pb-0.5 text-[14px] sm:text-[15px] tracking-wide"
                                  >
                                    {numberedMatch[2].replace(/[\*]/g, '')}
                                  </div>
                                );
                              }

                              // Dòng nội dung bình thường, hỗ trợ thẻ **...** in đậm
                              return (
                                <p key={lIdx} className="leading-relaxed">
                                  {line.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                                    if (part.startsWith('**') && part.endsWith('**')) {
                                      return (
                                        <strong
                                          key={i}
                                          className="font-bold text-[#2C241D]"
                                        >
                                          {part.slice(2, -2)}
                                        </strong>
                                      );
                                    }
                                    return part;
                                  })}
                                </p>
                              );
                            })}
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-[#8C6D37] py-2">
                        <span className="w-2 h-2 rounded-full bg-[#8C6D37] animate-ping" />
                        <span>Thầy đang lắng tâm quán chiếu và khai thị...</span>
                      </div>
                    )}
                  </div>

                  <div className="text-[9px] sm:text-[10px] mt-2 pt-1 border-t border-[#F5EFE6] text-[#A09284] flex justify-end">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Field (Full Width, Zero Text Cutoff) */}
      <div className="pt-1.5 border-t border-[#E7DFD5] shrink-0 w-full">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center bg-[#FFFFFF] border border-[#D5C7B2] rounded-xl shadow-xs focus-within:border-[#8C6D37] focus-within:ring-1 focus-within:ring-[#8C6D37] transition-all w-full"
        >
          <input
            ref={textareaRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Hỏi thầy về ${getFocusAreaTitle(focusArea)}...`}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm text-[#2C241D] placeholder-[#A09284] bg-transparent focus:outline-none"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`m-1 p-1.5 sm:p-2 rounded-lg transition-all flex items-center justify-center shrink-0 ${
              input.trim() && !isLoading
                ? 'bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] cursor-pointer'
                : 'bg-[#EAE1D2] text-[#A09284] cursor-not-allowed'
            }`}
          >
            <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </form>
        <div className="flex items-center justify-between text-[10px] text-[#8C7B6D] mt-1 px-1">
          <span className="truncate">
            Chuyên đề: <strong>{getFocusAreaTitle(focusArea)}</strong>
          </span>
          <span className="text-[10px] text-[#A09284] truncate">
            Khai Tâm AI · Thấu suốt vạn pháp
          </span>
        </div>
      </div>
    </div>
  );
};
