import React, { useState } from 'react';
import { SCRIPTURES_DATA } from '../data/scriptures';
import { BookId, ScriptureChapter } from '../types';
import { speakBuddhistMaster, stopSpeaking } from '../utils/speech';
import { BookOpen, Search, MessageSquare, Quote, Sparkles, ChevronRight, Bookmark, Volume2, VolumeX } from 'lucide-react';

interface ScriptureReaderProps {
  onAskAboutSection: (prompt: string) => void;
  initialBook?: BookId;
  initialChapterId?: string;
}

export const ScriptureReader: React.FC<ScriptureReaderProps> = ({
  onAskAboutSection,
  initialBook,
  initialChapterId,
}) => {
  const [selectedBook, setSelectedBook] = useState<BookId>(
    initialBook || 'lieu_pham'
  );
  const [activeChapterId, setActiveChapterId] = useState<string>(initialChapterId || 'lieu-pham-1');
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  React.useEffect(() => {
    if (initialBook) setSelectedBook(initialBook);
  }, [initialBook]);

  React.useEffect(() => {
    if (initialChapterId) setActiveChapterId(initialChapterId);
  }, [initialChapterId]);

  // Filter chapters based on active book
  const chaptersForBook = SCRIPTURES_DATA.filter((c) => c.bookId === selectedBook);

  // Active chapter
  const currentChapter =
    chaptersForBook.find((c) => c.id === activeChapterId) || chaptersForBook[0] || SCRIPTURES_DATA[0];

  const handleAskQuestion = (heading: string, content: string, quote?: string) => {
    const quoteSnippet = quote ? ` Lời vàng kinh sách: "${quote}".` : '';
    const prompt = `Thưa Thầy, con vừa đọc đoạn "${heading}" trong kinh ${currentChapter.title} (${currentChapter.subTitle}). Kinh văn chép: "${content.slice(0, 180)}...".${quoteSnippet} Kính xin Thầy trích dẫn thêm những trích đoạn kinh điển liên quan và dẫn giải sâu sắc ý nghĩa này để soi sáng cho con cách tu sửa tâm tánh trong đời sống hôm nay?`;
    onAskAboutSection(prompt);
  };

  const handleSpeakSection = (idx: number, heading: string, content: string, quote?: string) => {
    if (speakingIndex === idx) {
      stopSpeaking();
      setSpeakingIndex(null);
      return;
    }

    const fullTextToRead = `${heading}. ${content}. ${quote ? `Lời vàng khai thị: ${quote}` : ''}`;
    setSpeakingIndex(idx);
    speakBuddhistMaster(
      fullTextToRead,
      () => setSpeakingIndex(idx),
      () => setSpeakingIndex(null),
      () => setSpeakingIndex(null)
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-[#F4EAD7]">
      {/* Book Tabs Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#C5A059]/20">
        <div>
          <h2 className="text-2xl font-bold font-['Cinzel'] text-[#F6E8C8] tracking-wide flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#D8B56A]" />
            Tủ Sách Kinh Điển &amp; Đạo Học
          </h2>
          <p className="text-xs sm:text-sm text-[#BBA78C] mt-1">
            {SCRIPTURES_DATA.length} chương kinh sách Phật pháp &amp; Đạo học cổ điển — đọc, nghe giảng và hỏi Thầy trực tiếp
          </p>
        </div>

        {/* Functional Segmented Book Selector */}
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-[#221913] border border-[#C5A059]/20 rounded-xl self-start md:self-auto text-xs sm:text-sm font-medium">
          <button
            onClick={() => {
              setSelectedBook('lieu_pham');
              setActiveChapterId('lieu-pham-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'lieu_pham'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Liễu Phàm Tứ Huấn
          </button>
          <button
            onClick={() => {
              setSelectedBook('du_tinh_y');
              setActiveChapterId('du-tinh-y-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'du_tinh_y'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Du Tịnh Ý Công
          </button>
          <button
            onClick={() => {
              setSelectedBook('a_di_da');
              setActiveChapterId('a-di-da-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'a_di_da'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            A Di Đà &amp; Tịnh Độ
          </button>
          <button
            onClick={() => {
              setSelectedBook('kinh_dien');
              setActiveChapterId('kinh-dien-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'kinh_dien'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Kinh Điển Phật Pháp
          </button>
          <button
            onClick={() => {
              setSelectedBook('kinh_tung');
              setActiveChapterId('kinh-tung-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'kinh_tung'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Kinh Tụng Hằng Ngày
          </button>
          <button
            onClick={() => {
              setSelectedBook('dao_hoc');
              setActiveChapterId('dao-hoc-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'dao_hoc'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Lão Tử &amp; Đạo Học
          </button>
          <button
            onClick={() => {
              setSelectedBook('khong_tu');
              setActiveChapterId('khong-tu-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'khong_tu'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/45 font-semibold shadow-xs'
                : 'text-[#C2B097] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            Khổng Tử &amp; Nho Học
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Sidebar: Chapters List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-semibold text-[#D8B56A] tracking-wider uppercase">
            Mục Lục Chương Hồi
          </div>

          <div className="space-y-2">
            {chaptersForBook.map((ch) => {
              const isSelected = ch.id === currentChapter.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#2B1F17] border-[#C5A059]/70 shadow-xs ring-1 ring-[#C5A059]/40'
                      : 'bg-[#1E1610] border-[#C5A059]/18 hover:bg-[#271D15] hover:border-[#C5A059]/35'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#D8B56A] font-medium mb-1">
                    <span>{ch.title.split(':')[0]}</span>
                    {isSelected && <ChevronRight className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-sm font-semibold text-[#F6E8C8] line-clamp-1">
                    {ch.title.includes(':') ? ch.title.split(':')[1] : ch.title}
                  </div>
                  <div className="text-xs text-[#BCA88E] line-clamp-2 mt-1 font-serif leading-relaxed">
                    {ch.subTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Study Note */}
          <div className="p-4 rounded-xl bg-[#1D150F] border border-[#C5A059]/20 text-xs text-[#CFC0AA] space-y-2">
            <div className="font-semibold text-[#F3E4C2] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D8B56A]" />
              Yếu Chỉ Tu Học
            </div>
            <p className="leading-relaxed">
              Bảy tủ sách hội tụ tinh hoa Tam Giáo viên dung: Liễu Phàm &amp; Cảm Ứng Thiên dạy lập mệnh; Du Tịnh Ý soi sạch ý niệm; Kinh Điển Phật Pháp &amp; Tịnh Độ mở trí tuệ giải thoát; Kinh Tụng Hằng Ngày (Địa Tạng, Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Sám Hối) để lắng nghe an lành; Lão Tử &amp; Trang Tử nuôi tâm nhu hòa tự tại; Khổng Tử (Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh) giữ nền tu thân và đại hiếu.
            </p>
          </div>
        </div>

        {/* Right Main Content: Chapter Reading View */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chapter Banner */}
          <div className="p-6 rounded-2xl bg-[#221912] border border-[#C5A059]/28 shadow-md">
            <div className="text-xs text-[#D8B56A] font-semibold tracking-wide uppercase">
              {currentChapter.title.split(':')[0]}
            </div>
            <h1 className="text-2xl font-bold font-serif text-[#F6E8C8] mt-1 mb-2">
              {currentChapter.title}
            </h1>
            <p className="text-sm text-[#DFC07F] font-medium italic">
              {currentChapter.subTitle}
            </p>
            <p className="text-sm text-[#D6C6AE] mt-3 pt-3 border-t border-[#C5A059]/15 leading-relaxed">
              {currentChapter.summary}
            </p>
          </div>

          {/* Chapter Sections */}
          <div className="space-y-6">
            {currentChapter.sections.map((section, idx) => (
              <article
                key={idx}
                className="p-6 rounded-2xl bg-[#201711] border border-[#C5A059]/22 shadow-md space-y-4"
              >
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-[#C5A059]/15">
                  <h3 className="text-lg font-bold font-serif text-[#F6E8C8]">
                    {section.heading}
                  </h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleSpeakSection(idx, section.heading, section.content, section.quote)}
                      title={speakingIndex === idx ? 'Dừng đọc' : 'Nghe Thầy đọc đoạn kinh này'}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        speakingIndex === idx
                          ? 'bg-[#C5A059]/25 text-[#F8E9C5] border-[#C5A059]/60'
                          : 'border-[#C5A059]/30 bg-[#19120D] text-[#DFC592] hover:bg-[#2E2219]'
                      }`}
                    >
                      {speakingIndex === idx ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-red-300 animate-pulse" />
                          <span>Dừng</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Nghe Đọc</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleAskQuestion(section.heading, section.content, section.quote)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C5A059]/30 bg-[#19120D] text-xs font-medium text-[#DFC592] hover:bg-[#C5A059]/25 hover:text-[#F8E9C5] hover:border-[#C5A059]/60 transition-all cursor-pointer shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Hỏi Thầy</span>
                    </button>
                  </div>
                </div>

                {/* Original Story Box if present */}
                {section.originalStory && (
                  <div className="p-4 rounded-xl bg-[#18110D] border-l-3 border-[#C5A059] text-sm text-[#DFD0B9] space-y-1.5">
                    <div className="text-xs font-semibold text-[#D8B56A] uppercase tracking-wide">
                      Điển Tích Câu Chuyện:
                    </div>
                    <p className="leading-relaxed whitespace-pre-line font-serif">
                      {section.originalStory}
                    </p>
                  </div>
                )}

                {/* Main Content Body */}
                <div className="text-sm sm:text-base text-[#EFE3CE] leading-relaxed font-serif whitespace-pre-line space-y-3">
                  {section.content}
                </div>

                {/* Golden Quote */}
                {section.quote && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#1A120D] border border-[#C5A059]/30 text-xs sm:text-sm text-[#F3DFB4] italic font-serif">
                    <Quote className="w-4 h-4 text-[#D8B56A] shrink-0 mt-0.5" />
                    <div>"{section.quote}"</div>
                  </div>
                )}

                {/* Practical Takeaway Lesson */}
                <div className="p-3.5 rounded-xl bg-[#271C14] border border-[#C5A059]/20 text-xs sm:text-sm text-[#EFE3CE]">
                  <strong className="text-[#E0BE78] font-semibold block mb-0.5">
                    Bài Học Thực Hành:
                  </strong>
                  <span>{section.practicalLesson}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
