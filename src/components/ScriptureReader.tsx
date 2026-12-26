import React, { useRef, useState } from 'react';
import { SCRIPTURES_DATA } from '../data/scriptures';
import { FullSutraEntry, getFullSutrasForChapter, loadFullSutra } from '../data/fullSutras';
import { BookId } from '../types';
import { speakBuddhistMaster, stopSpeaking } from '../utils/speech';
import { BookOpen, MessageSquare, Quote, Sparkles, ChevronRight, Bookmark, Volume2, VolumeX, Play, Square, SkipForward } from 'lucide-react';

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
  const [activeFullSutra, setActiveFullSutra] = useState<FullSutraEntry | null>(null);
  const [activeFullPartIndex, setActiveFullPartIndex] = useState<number | null>(null);
  const [isAutoReadingChapter, setIsAutoReadingChapter] = useState(false);
  const [isLoadingSutra, setIsLoadingSutra] = useState(false);
  const autoReadRunIdRef = useRef(0);
  const fullPartRefs = useRef<Array<HTMLElement | null>>([]);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);

  const stopAllReading = () => {
    autoReadRunIdRef.current += 1;
    stopSpeaking();
    setSpeakingIndex(null);
    setActiveFullPartIndex(null);
    setIsAutoReadingChapter(false);
  };

  React.useEffect(() => {
    if (initialBook) {
      stopAllReading();
      setActiveFullSutra(null);
      setSelectedBook(initialBook);
    }
  }, [initialBook]);

  React.useEffect(() => {
    if (initialChapterId) {
      stopAllReading();
      setActiveFullSutra(null);
      setActiveChapterId(initialChapterId);
    }
  }, [initialChapterId]);

  // Filter chapters based on active book
  const chaptersForBook = SCRIPTURES_DATA.filter((c) => c.bookId === selectedBook);

  // Active chapter
  const currentChapter =
    chaptersForBook.find((c) => c.id === activeChapterId) || chaptersForBook[0] || SCRIPTURES_DATA[0];

  const availableFullSutras = getFullSutrasForChapter(currentChapter.id);

  React.useEffect(() => {
    autoReadRunIdRef.current += 1;
    stopSpeaking();
    setSpeakingIndex(null);
    setActiveFullPartIndex(null);
    setIsAutoReadingChapter(false);

    if (currentChapter.bookId === 'kinh_tung') {
      const metas = getFullSutrasForChapter(currentChapter.id);
      if (metas.length > 0) {
        let cancelled = false;
        void loadFullSutra(metas[0].id)
          .then((entry) => {
            if (!cancelled && entry) setActiveFullSutra(entry);
          })
          .catch(() => {
            if (!cancelled) setActiveFullSutra(null);
          });
        return () => {
          cancelled = true;
        };
      }
    }
    setActiveFullSutra(null);
  }, [currentChapter.id, currentChapter.bookId]);

  React.useEffect(() => {
    return () => {
      autoReadRunIdRef.current += 1;
      stopSpeaking();
    };
  }, []);

  const handleAskQuestion = (heading: string, content: string, quote?: string) => {
    const quoteSnippet = quote ? ` Lời vàng kinh sách: "${quote}".` : '';
    const prompt = `Thưa Thầy, con vừa đọc đoạn "${heading}" trong kinh ${currentChapter.title} (${currentChapter.subTitle}). Kinh văn chép: "${content.slice(0, 180)}...".${quoteSnippet} Kính xin Thầy trích dẫn thêm những trích đoạn kinh điển liên quan và dẫn giải sâu sắc ý nghĩa này để soi sáng cho con cách tu sửa tâm tánh trong đời sống hôm nay?`;
    onAskAboutSection(prompt);
  };

  const handleSpeakSection = (idx: number, heading: string, content: string, quote?: string) => {
    if (speakingIndex === idx && !isAutoReadingChapter) {
      stopAllReading();
      return;
    }

    stopAllReading();
    const runId = autoReadRunIdRef.current;
    const fullTextToRead = `${heading}. ${content}. ${quote ? `Lời vàng khai thị: ${quote}` : ''}`;
    setSpeakingIndex(idx);
    speakBuddhistMaster(
      fullTextToRead,
      () => {
        if (autoReadRunIdRef.current === runId) setSpeakingIndex(idx);
      },
      () => {
        if (autoReadRunIdRef.current === runId) setSpeakingIndex(null);
      },
      () => {
        if (autoReadRunIdRef.current === runId) setSpeakingIndex(null);
      },
      { maxChars: Math.max(fullTextToRead.length + 100, 12000) }
    );
  };

  const readChapterFromSection = (startIdx: number) => {
    stopAllReading();
    const runId = autoReadRunIdRef.current;
    setIsAutoReadingChapter(true);

    const playNext = (idx: number) => {
      if (autoReadRunIdRef.current !== runId) return;
      if (idx >= currentChapter.sections.length) {
        setSpeakingIndex(null);
        setIsAutoReadingChapter(false);
        return;
      }
      const sec = currentChapter.sections[idx];
      const text = `${sec.heading}. ${sec.content}. ${sec.quote ? `Lời vàng: ${sec.quote}` : ''}`;
      setSpeakingIndex(idx);
      sectionRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      speakBuddhistMaster(
        text,
        () => {
          if (autoReadRunIdRef.current === runId) setSpeakingIndex(idx);
        },
        () => {
          if (autoReadRunIdRef.current === runId) {
            window.setTimeout(() => playNext(idx + 1), 500);
          }
        },
        () => {
          if (autoReadRunIdRef.current === runId) {
            setSpeakingIndex(null);
            setIsAutoReadingChapter(false);
          }
        },
        { maxChars: Math.max(text.length + 100, 12000) }
      );
    };

    playNext(startIdx);
  };

  const playFullSutraPart = (entry: FullSutraEntry, partIdx: number, runId: number) => {
    if (autoReadRunIdRef.current !== runId) return;
    if (partIdx >= entry.parts.length) {
      setActiveFullPartIndex(null);
      return;
    }
    const part = entry.parts[partIdx];
    const spokenText = `${part.title}. ${part.content}`;
    setActiveFullPartIndex(partIdx);
    fullPartRefs.current[partIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    speakBuddhistMaster(
      spokenText,
      () => {
        if (autoReadRunIdRef.current === runId) setActiveFullPartIndex(partIdx);
      },
      () => {
        if (autoReadRunIdRef.current === runId) {
          window.setTimeout(() => playFullSutraPart(entry, partIdx + 1, runId), 650);
        }
      },
      () => {
        if (autoReadRunIdRef.current === runId) setActiveFullPartIndex(null);
      },
      { alreadySpoken: true, maxChars: Math.max(spokenText.length + 100, 12000) }
    );
  };

  const handleStartFullSutra = async (sutraId: string) => {
    if (activeFullSutra?.id === sutraId && activeFullPartIndex !== null) {
      stopAllReading();
      return;
    }
    stopAllReading();
    setIsLoadingSutra(true);
    try {
      const entry = await loadFullSutra(sutraId);
      if (!entry) return;
      setActiveFullSutra(entry);
      const runId = autoReadRunIdRef.current;
      window.setTimeout(() => playFullSutraPart(entry, 0, runId), 120);
    } finally {
      setIsLoadingSutra(false);
    }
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
                  onClick={() => {
                    stopAllReading();
                    setActiveFullSutra(null);
                    setActiveChapterId(ch.id);
                  }}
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
              Bảy tủ sách hội tụ tinh hoa Tam Giáo viên dung: Liễu Phàm &amp; Cảm Ứng Thiên dạy lập mệnh; Du Tịnh Ý soi sạch ý niệm; Kinh Điển Phật Pháp &amp; Tịnh Độ mở trí tuệ giải thoát; Kinh Tụng Hằng Ngày (Địa Tạng trọn 13 phẩm, Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Sám Hối) để đọc nghe liên tục không cắt ngắn; Lão Tử &amp; Trang Tử nuôi tâm nhu hòa tự tại; Khổng Tử (Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh) giữ nền tu thân và đại hiếu.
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

            {/* Full Continuous Reading Controls */}
            <div className="mt-4 pt-4 border-t border-[#C5A059]/15 flex flex-wrap items-center gap-2">
              {availableFullSutras.map((meta) => {
                const isReadingThis = activeFullSutra?.id === meta.id && activeFullPartIndex !== null;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    disabled={isLoadingSutra}
                    onClick={() => void handleStartFullSutra(meta.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer disabled:opacity-60 ${
                      isReadingThis
                        ? 'bg-red-950/70 border-red-400/50 text-red-100 hover:bg-red-900/75'
                        : 'bg-gradient-to-r from-[#8E6B32] to-[#B78D44] border-[#E0BE78]/60 text-[#FFF8EA] hover:brightness-110 shadow-sm'
                    }`}
                  >
                    {isReadingThis ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Dừng đọc ({activeFullPartIndex + 1}/{meta.partCount})</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Đọc Hết Trọn Bộ: {meta.shortTitle}</span>
                      </>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (isAutoReadingChapter) {
                    stopAllReading();
                  } else {
                    readChapterFromSection(0);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                  isAutoReadingChapter
                    ? 'bg-red-950/60 border-red-400/45 text-red-100'
                    : 'bg-[#19120D] border-[#C5A059]/35 text-[#E8CFA0] hover:bg-[#2E2219]'
                }`}
              >
                {isAutoReadingChapter ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Dừng đọc chương</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Đọc hết chương này ({currentChapter.sections.length} phần)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Expanded Full Multi-Part Sutra Reader (e.g. All 13 Phẩm Kinh Địa Tạng) */}
          {activeFullSutra && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl bg-[#2A1F16] border border-[#C5A059]/45">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#E4C27A]">
                    Bản Đọc Liên Tục Trọn Bộ ({activeFullSutra.parts.length} phần)
                  </div>
                  <h2 className="text-lg font-bold font-serif text-[#F8E9C5]">
                    {activeFullSutra.title}
                  </h2>
                  <p className="text-xs text-[#CBB89D] mt-0.5">{activeFullSutra.editionNote}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {activeFullPartIndex !== null && activeFullPartIndex < activeFullSutra.parts.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        stopAllReading();
                        const runId = autoReadRunIdRef.current;
                        playFullSutraPart(activeFullSutra, activeFullPartIndex + 1, runId);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#C5A059]/45 bg-[#1C140F] text-[#FCEFCC] text-xs font-medium hover:bg-[#33261C] cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span>Phần tiếp</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      stopAllReading();
                      setActiveFullSutra(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C5A059]/30 bg-[#19120D] text-[#D8C7AE] text-xs hover:text-white cursor-pointer"
                  >
                    Đóng bản đầy đủ
                  </button>
                </div>
              </div>

              {activeFullSutra.parts.map((part, pIdx) => {
                const isActivePart = activeFullPartIndex === pIdx;
                return (
                  <article
                    key={part.index}
                    ref={(el) => {
                      fullPartRefs.current[pIdx] = el;
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border transition-all space-y-3 ${
                      isActivePart
                        ? 'bg-[#2E2116] border-[#DFB968]/80 ring-1 ring-[#DFB968]/45 shadow-lg'
                        : 'bg-[#1F1610] border-[#C5A059]/22'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 pb-2 border-b border-[#C5A059]/15">
                      <h3 className="text-base sm:text-lg font-bold font-serif text-[#F6E8C8]">
                        {part.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (isActivePart) {
                            stopAllReading();
                          } else {
                            stopAllReading();
                            const runId = autoReadRunIdRef.current;
                            playFullSutraPart(activeFullSutra, pIdx, runId);
                          }
                        }}
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                          isActivePart
                            ? 'bg-red-950/60 border-red-400/50 text-red-100'
                            : 'bg-[#18110C] border-[#C5A059]/30 text-[#E5CA94] hover:bg-[#2E2219]'
                        }`}
                      >
                        {isActivePart ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            <span>Dừng</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" />
                            <span>Đọc từ đây</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-[14.5px] sm:text-[15.5px] font-serif leading-relaxed text-[#EDE0C9] whitespace-pre-line">
                      {part.content}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Chapter Sections */}
          <div className="space-y-6">
            {currentChapter.sections.map((section, idx) => (
              <article
                key={idx}
                ref={(el) => {
                  sectionRefs.current[idx] = el;
                }}
                className={`p-6 rounded-2xl border shadow-md space-y-4 transition-all ${
                  speakingIndex === idx
                    ? 'bg-[#2B1F15] border-[#DFB968]/75 ring-1 ring-[#DFB968]/40'
                    : 'bg-[#201711] border-[#C5A059]/22'
                }`}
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
