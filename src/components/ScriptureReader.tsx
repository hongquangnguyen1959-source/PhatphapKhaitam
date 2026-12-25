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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Book Tabs Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E7DFD5]">
        <div>
          <h2 className="text-2xl font-bold font-['Cinzel'] text-[#3E2723] tracking-wide flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#8C6D37]" />
            Tủ Sách Kinh Điển & Đạo Học
          </h2>
          <p className="text-xs sm:text-sm text-[#7A6B5C] mt-1">
            {SCRIPTURES_DATA.length} chương kinh sách Phật pháp & Đạo học cổ điển — đọc, nghe giảng và hỏi Thầy trực tiếp
          </p>
        </div>

        {/* Functional Segmented Book Selector */}
        <div className="flex items-center flex-wrap gap-1.5 p-1 bg-[#EFE8DC] rounded-xl self-start md:self-auto text-xs sm:text-sm font-medium">
          <button
            onClick={() => {
              setSelectedBook('lieu_pham');
              setActiveChapterId('lieu-pham-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'lieu_pham'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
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
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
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
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            A Di Đà & Tịnh Độ
          </button>
          <button
            onClick={() => {
              setSelectedBook('kinh_dien');
              setActiveChapterId('kinh-dien-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'kinh_dien'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Kinh Điển Phật Pháp
          </button>
          <button
            onClick={() => {
              setSelectedBook('dao_hoc');
              setActiveChapterId('dao-hoc-1');
            }}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              selectedBook === 'dao_hoc'
                ? 'bg-[#FAF7F2] text-[#3E2723] font-semibold shadow-xs'
                : 'text-[#6A5A4B] hover:text-[#2C241D]'
            }`}
          >
            Đạo Đức & Đạo Học
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Sidebar: Chapters List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-semibold text-[#8C6D37] tracking-wider uppercase">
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
                      ? 'bg-[#FFFFFF] border-[#C5A059] shadow-xs ring-1 ring-[#C5A059]'
                      : 'bg-[#FAF7F2] border-[#E7DFD5] hover:bg-[#FFFFFF] hover:border-[#D5C7B2]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#8C6D37] font-medium mb-1">
                    <span>{ch.title.split(':')[0]}</span>
                    {isSelected && <ChevronRight className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-sm font-semibold text-[#3E2723] line-clamp-1">
                    {ch.title.includes(':') ? ch.title.split(':')[1] : ch.title}
                  </div>
                  <div className="text-xs text-[#7A6B5C] line-clamp-2 mt-1 font-serif leading-relaxed">
                    {ch.subTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Study Note */}
          <div className="p-4 rounded-xl bg-[#F4EFE6] border border-[#E2D6C5] text-xs text-[#5D4A3A] space-y-2">
            <div className="font-semibold text-[#3E2723] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8C6D37]" />
              Yếu Chỉ Tu Học
            </div>
            <p className="leading-relaxed">
              Kho tàng kinh sách tương trợ viên dung: Liễu Phàm và Cảm Ứng Thiên dạy tích thiện lập mệnh; Du Tịnh Ý soi sạch ý niệm sâu xa; Kinh Điển Phật Pháp mở trí tuệ Bát Nhã &amp; Bát Chánh Đạo; Tịnh Độ A Di Đà tiếp dẫn an lạc; Đạo Đức Kinh, Trang Tử và Đệ Tử Quy nuôi dưỡng tâm khiêm nhu, đạo hiếu giữa đời thường.
            </p>
          </div>
        </div>

        {/* Right Main Content: Chapter Reading View */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chapter Banner */}
          <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs">
            <div className="text-xs text-[#8C6D37] font-semibold tracking-wide uppercase">
              {currentChapter.title.split(':')[0]}
            </div>
            <h1 className="text-2xl font-bold font-serif text-[#3E2723] mt-1 mb-2">
              {currentChapter.title}
            </h1>
            <p className="text-sm text-[#8C6D37] font-medium italic">
              {currentChapter.subTitle}
            </p>
            <p className="text-sm text-[#5D4A3A] mt-3 pt-3 border-t border-[#F0E9DF] leading-relaxed">
              {currentChapter.summary}
            </p>
          </div>

          {/* Chapter Sections */}
          <div className="space-y-6">
            {currentChapter.sections.map((section, idx) => (
              <article
                key={idx}
                className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-4 pb-2 border-b border-[#F0E9DF]">
                  <h3 className="text-lg font-bold font-serif text-[#3E2723]">
                    {section.heading}
                  </h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleSpeakSection(idx, section.heading, section.content, section.quote)}
                      title={speakingIndex === idx ? 'Dừng đọc' : 'Nghe Thầy đọc đoạn kinh này'}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        speakingIndex === idx
                          ? 'bg-[#3E2723] text-[#FAF7F2] border-[#3E2723]'
                          : 'border-[#D5C7B2] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#EFE6D8]'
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
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D5C7B2] bg-[#FAF7F2] text-xs font-medium text-[#8C6D37] hover:bg-[#3E2723] hover:text-[#FAF7F2] hover:border-[#3E2723] transition-all cursor-pointer shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Hỏi Thầy</span>
                    </button>
                  </div>
                </div>

                {/* Original Story Box if present */}
                {section.originalStory && (
                  <div className="p-4 rounded-xl bg-[#FAF8F5] border-l-3 border-[#8C6D37] text-sm text-[#4A3B32] space-y-1.5">
                    <div className="text-xs font-semibold text-[#8C6D37] uppercase tracking-wide">
                      Điển Tích Câu Chuyện:
                    </div>
                    <p className="leading-relaxed whitespace-pre-line font-serif">
                      {section.originalStory}
                    </p>
                  </div>
                )}

                {/* Main Content Body */}
                <div className="text-sm sm:text-base text-[#2C241D] leading-relaxed font-serif whitespace-pre-line space-y-3">
                  {section.content}
                </div>

                {/* Golden Quote */}
                {section.quote && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FBF8F2] border border-[#EFE5D3] text-xs sm:text-sm text-[#5D4037] italic font-serif">
                    <Quote className="w-4 h-4 text-[#8C6D37] shrink-0 mt-0.5" />
                    <div>"{section.quote}"</div>
                  </div>
                )}

                {/* Practical Takeaway Lesson */}
                <div className="p-3.5 rounded-xl bg-[#F5F2EB] border border-[#E5DDD0] text-xs sm:text-sm text-[#3E2723]">
                  <strong className="text-[#8C6D37] font-semibold block mb-0.5">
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
