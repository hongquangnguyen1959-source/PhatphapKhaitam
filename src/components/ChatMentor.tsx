import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FocusArea } from '../types';
import { getQuestionsForFocusArea } from '../data/scriptures';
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
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  Key
} from 'lucide-react';

interface ChatMentorProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  selectedFocus?: FocusArea;
  onOpenApiKeyModal?: () => void;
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

export const ChatMentor: React.FC<ChatMentorProps> = ({
  initialPrompt,
  onClearInitialPrompt,
  selectedFocus = 'all',
  onOpenApiKeyModal,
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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const key = localStorage.getItem('gemini_api_key');
    setHasCustomKey(!!key);
  }, []);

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

  // Direct client-side fetch to Gemini REST API without heavy Node dependencies
  const directFetchGemini = async (
    apiKey: string,
    allMessages: ChatMessage[],
    userQuery: string
  ): Promise<string | null> => {
    const candidateModels = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];
    const contents = allMessages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const systemInstructionText = `${BUDDHIST_MASTER_SYSTEM_INSTRUCTION}\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${userQuery}".
[CHỈ DẪN QUAN TRỌNG]:
- Hãy giải quyết TRỰC DIỆN vấn đề này. Câu trả lời phải bám sát 100% câu hỏi của người hỏi, tuyệt đối không trả lời rập khuôn.
- ĐẶT TIÊU ĐỀ TỪNG MỤC PHẢI GẮN LIỀN VỚI CHÍNH NỘI DUNG CÂU HỎI (Ví dụ: bàn về thiền thì tiêu đề về thiền định, bàn về gia đình thì tiêu đề về gia đạo, bàn về nóng giận thì tiêu đề về chuyển hóa sân hận).
- Phân tích cặn kẽ cội nguồn tâm lý, nhân quả, bài học kinh điển tương ứng và đưa ra 3-4 bước thực hành giải quyết bế tắc thực tế.`;

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents,
            systemInstruction: {
              parts: [{ text: systemInstructionText }],
            },
            generationConfig: {
              temperature: 0.65,
              topP: 0.95,
            },
          }),
        });

        if (resp.ok) {
          const data = await resp.json();
          const candidate = data.candidates?.[0];
          const text = candidate?.content?.parts?.[0]?.text;
          if (text) return text;
        }
      } catch {
        continue;
      }
    }
    return null;
  };

  const streamTextGradually = async (text: string, assistantId: string) => {
    const words = text.split(' ');
    let currentOutput = '';
    for (let i = 0; i < words.length; i += 4) {
      currentOutput += (i === 0 ? '' : ' ') + words.slice(i, i + 4).join(' ');
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, content: currentOutput } : msg
        )
      );
      await new Promise((r) => setTimeout(r, 20));
    }
  };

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

    const storedKey =
      localStorage.getItem('gemini_api_key') ||
      (import.meta.env.VITE_GEMINI_API_KEY as string) ||
      '';

    // Priority 1: Direct Client REST Gemini Call if API Key is configured
    if (storedKey) {
      const generatedText = await directFetchGemini(storedKey, newMessages, text);
      if (generatedText) {
        await streamTextGradually(generatedText, assistantId);
        setIsLoading(false);
        return;
      }
    }

    // Priority 2: Server-side streaming endpoint /api/chat
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          focusArea,
          clientApiKey: storedKey || undefined,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('text/event-stream') && response.body) {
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
              if (dataContent === '[DONE]') break;
              try {
                const parsed = JSON.parse(dataContent);
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantId ? { ...msg, content: accumulatedText } : msg
                    )
                  );
                }
              } catch {
                // Ignore parse errors
              }
            }
          }
        }
        setIsLoading(false);
        return;
      }
    } catch {
      // Graceful fallback to offline discourse engine
    }

    // Priority 3: High-Fidelity Master Knowledge Base
    const fallbackDiscourse = getTailoredDiscourse(text, focusArea);
    await streamTextGradually(fallbackDiscourse, assistantId);
    setIsLoading(false);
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
          {/* API Key Modal Button */}
          {onOpenApiKeyModal && (
            <button
              onClick={onOpenApiKeyModal}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
                hasCustomKey
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-[#F3ECE0] border-[#D5C7B2] text-[#8C6D37] hover:bg-[#EFE6D8]'
              }`}
              title="Cài đặt khóa AI cá nhân"
            >
              <Key className="w-3 h-3 text-[#8C6D37]" />
              <span className="font-medium text-[11px]">
                {hasCustomKey ? 'AI Đã Kích Hoạt' : 'Cài Khóa AI'}
              </span>
            </button>
          )}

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
                  <div className="flex items-center gap-1.5 font-semibold font-serif">
                    <Compass className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>THẦY KHAI TÂM</span>
                    <span className="text-[10px] font-sans font-normal opacity-80">
                      • {focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Phật A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Căn Bản' : 'Toàn Thể Phật Pháp'}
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
                      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
                        return (
                          <h4 key={idx} className="font-serif font-bold text-base sm:text-lg text-[#3E2723] mt-3.5 mb-1.5 first:mt-0">
                            {trimmed.slice(2, -2)}
                          </h4>
                        );
                      }
                      if (trimmed.startsWith('- ')) {
                        return (
                          <div key={idx} className="pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-[#8C6D37] text-[#3E2723] my-1 leading-relaxed">
                            {trimmed.slice(2)}
                          </div>
                        );
                      }
                      if (trimmed.startsWith('>')) {
                        return (
                          <blockquote key={idx} className="border-l-3 border-[#C5A059] pl-3 py-1 my-2 bg-[#F3ECE0]/50 rounded-r-md italic text-[#5D4037]">
                            {trimmed.replace(/^>\s*/, '')}
                          </blockquote>
                        );
                      }
                      return (
                        <p key={idx} className={line.trim() === '' ? 'h-1.5' : 'my-0.5'}>
                          {line}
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

      {/* Input Message Form */}
      <div className="pt-2 shrink-0">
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
            placeholder={`Hỏi thầy về ${focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Phật A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Căn Bản' : 'Toàn Thể Phật Pháp'}...`}
            disabled={isLoading}
            className="flex-1 bg-transparent px-3 py-1.5 sm:py-2 text-sm text-[#2C241D] placeholder-[#9E8E81] focus:outline-hidden disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 sm:p-2.5 rounded-xl bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C241D] disabled:opacity-40 transition-all cursor-pointer shrink-0 shadow-2xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[10px] text-[#8C7A6B] px-2 pt-1.5">
          <span>Chuyên đề: <strong className="text-[#5D4037]">{focusArea === 'lieu_pham' ? 'Liễu Phàm Tứ Huấn' : focusArea === 'du_tinh_y' ? 'Du Tịnh Ý Công' : focusArea === 'a_di_da' ? 'Tịnh Độ & A Di Đà' : focusArea === 'kinh_dien' ? 'Kinh Điển Căn Bản' : 'Toàn Thể Phật Pháp'}</strong></span>
          <span className="flex items-center gap-1">
            <span>Khai Tâm AI • Thấu suốt vạn pháp</span>
          </span>
        </div>
      </div>
    </div>
  );
};
