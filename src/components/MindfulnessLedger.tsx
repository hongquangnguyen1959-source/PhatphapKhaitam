import React, { useState, useEffect } from 'react';
import { LedgerEntry } from '../types';
import { playZenBell } from '../utils/audio';
import { generateLocalLedgerReflection } from '../utils/localReflection';
import { ScrollText, Sparkles, Plus, Trash2, CheckCircle2, AlertTriangle, ArrowRight, HeartHandshake } from 'lucide-react';

export const MindfulnessLedger: React.FC = () => {
  const [entries, setEntries] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem('khaitam_ledger_entries');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'sample-1',
        date: new Date().toISOString().split('T')[0],
        goodDeeds: 'Giữ lời ăn tiếng nói hòa nhã với gia đình; mua phóng sinh mấy con ốc ở chợ; nhắc đồng nghiệp giữ tâm an khi gặp dự án khó.',
        mentalFaults: 'Khi thấy bạn cũ khoe nhà mới trên mạng, thoáng chốc trong lòng khởi lên tâm đố kỵ và so sánh, sau đó liền niệm Phật dẹp trừ.',
        notes: 'Con nhận ra tâm tật đố của mình còn vi tế, học theo gương Du Tịnh Ý Công phải quét sạch cội rễ.',
        aiReflection: {
          insight: 'Đạo hữu đã có sự tiến bộ rất quý báu: Đã nhận diện được tâm đố kỵ ngay khi nó vừa manh nha. Phần lớn thế gian để cho đố kỵ dẫn dắt mà không hay biết.',
          storyParallel: 'Năm xưa Táo Thần quở trách Du Đô tiên sinh chính vì tội "thấy người khác vinh hiển thì trong lòng ấm ức ghen ghét". Nay đạo hữu đã biết hổ thẹn và niệm Phật dẹp trừ, chính là đang thực hành "Tùy tâm nhi cải" của Viên Liễu Phàm.',
          practiceAdvice: [
            'Khi thấy người khác thành công, hãy thầm khởi tâm tùy hỷ: "Nguyện cho họ mãi an lạc và thành tựu".',
            'Mỗi tối dành 5 phút hồi hướng công đức lành cho tất cả chúng sinh, mở rộng tâm lượng.'
          ],
          encouragement: 'Tâm đố kỵ như lửa đốt củi công đức; tùy hỷ tán thán như tưới nước cam lồ. Chúc đạo hữu ngày một an định.'
        },
        createdAt: Date.now() - 86400000,
      }
    ];
  });

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [goodDeeds, setGoodDeeds] = useState('');
  const [mentalFaults, setMentalFaults] = useState('');
  const [notes, setNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(entries[0]?.id || null);

  useEffect(() => {
    localStorage.setItem('khaitam_ledger_entries', JSON.stringify(entries));
  }, [entries]);

  const handleSaveAndReflect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goodDeeds.trim() && !mentalFaults.trim()) return;

    playZenBell();
    setIsAnalyzing(true);

    const newId = `entry-${Date.now()}`;
    const newEntry: LedgerEntry = {
      id: newId,
      date,
      goodDeeds,
      mentalFaults,
      notes,
      createdAt: Date.now(),
    };

    try {
      const storedKey = (
        localStorage.getItem('gemini_api_key') ||
        (import.meta.env.VITE_GEMINI_API_KEY as string) ||
        ''
      ).trim();

      if (storedKey.length > 10) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);
        const response = await fetch('/api/reflect-ledger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            goodDeeds,
            mentalFaults,
            notes,
            clientApiKey: storedKey,
          }),
        });
        clearTimeout(timeoutId);

        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
          const reflection = await response.json();
          if (
            reflection &&
            typeof reflection.insight === 'string' &&
            Array.isArray(reflection.practiceAdvice) &&
            typeof reflection.encouragement === 'string'
          ) {
            newEntry.aiReflection = reflection;
          }
        }
      }
    } catch {
      // Silently fall back to built-in scripture-grounded reflection
    } finally {
      if (!newEntry.aiReflection) {
        newEntry.aiReflection = generateLocalLedgerReflection({
          goodDeeds,
          mentalFaults,
          notes,
        });
      }
      setEntries((prev) => [newEntry, ...prev]);
      setActiveEntryId(newId);
      setGoodDeeds('');
      setMentalFaults('');
      setNotes('');
      setIsAnalyzing(false);
    }
  };

  const handleDelete = (id: string) => {
    const filtered = entries.filter((e) => e.id !== id);
    setEntries(filtered);
    if (activeEntryId === id) {
      setActiveEntryId(filtered[0]?.id || null);
    }
  };

  const selectedEntry = entries.find((e) => e.id === activeEntryId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-[#F4EAD7]">
      {/* Header */}
      <div className="pb-6 border-b border-[#C5A059]/20">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#D8B56A] tracking-wider uppercase">
          <HeartHandshake className="w-4 h-4" />
          Phương Pháp Tu Trì Của Bậc Tiền Hiền
        </div>
        <h1 className="text-2xl font-bold font-serif text-[#F6E8C8] mt-1">
          Công Quá Cách · Sổ Phản Tỉnh Ý Niệm
        </h1>
        <p className="text-xs sm:text-sm text-[#BBA78C] mt-1 leading-relaxed">
          Ghi nhận thiện hạnh và quán chiếu ý niệm vi tế mỗi ngày theo phương pháp của Viên Liễu Phàm và Du Tịnh Ý Công, để Thầy Khai Tâm soi sáng.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Form: Daily Entry */}
        <div className="lg:col-span-6 space-y-6">
          <form
            onSubmit={handleSaveAndReflect}
            className="p-6 rounded-2xl bg-[#211812] border border-[#C5A059]/25 shadow-md space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#C5A059]/15">
              <span className="text-sm font-bold font-serif text-[#F6E8C8] flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#D8B56A]" />
                Ghi Chép Hôm Nay
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-xs text-[#F4EAD7] bg-[#16100C] border border-[#C5A059]/30 rounded-md px-2.5 py-1 focus:outline-none"
              />
            </div>

            {/* Good deeds field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Thiện Hạnh &amp; Thiện Niệm Trong Ngày
              </label>
              <textarea
                rows={3}
                value={goodDeeds}
                onChange={(e) => setGoodDeeds(e.target.value)}
                placeholder="Ví dụ: Giúp đỡ người khó khăn, giữ tâm nhẫn nhịn, phóng sinh, nói lời từ ái, làm việc âm đức không mong ai biết..."
                className="w-full p-3 text-sm text-[#F4EAD7] placeholder-[#8E7B64] bg-[#16100C] border border-[#C5A059]/28 rounded-xl focus:outline-none focus:border-[#C5A059] resize-none"
              />
            </div>

            {/* Mental Faults field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Quá Thất &amp; Ý Niệm Bất Thiện Nhận Diện Được
              </label>
              <textarea
                rows={3}
                value={mentalFaults}
                onChange={(e) => setMentalFaults(e.target.value)}
                placeholder="Ví dụ: Khởi tâm đố kỵ, thích châm chọc giễu cợt, nóng giận, thầm mong được người khen, than trách số phận..."
                className="w-full p-3 text-sm text-[#F4EAD7] placeholder-[#8E7B64] bg-[#16100C] border border-[#C5A059]/28 rounded-xl focus:outline-none focus:border-[#C5A059] resize-none"
              />
            </div>

            {/* Additional notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#D6C6AE]">
                Trăn Trở / Lời Thề Nguyện (Tùy chọn)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Điều con muốn buông xả hoặc phát nguyện cải biến..."
                className="w-full px-3 py-2 text-sm text-[#F4EAD7] placeholder-[#8E7B64] bg-[#16100C] border border-[#C5A059]/28 rounded-xl focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || (!goodDeeds.trim() && !mentalFaults.trim())}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isAnalyzing || (!goodDeeds.trim() && !mentalFaults.trim())
                  ? 'bg-[#2C2119] text-[#7D6C58] cursor-not-allowed'
                  : 'bg-gradient-to-b from-[#DFC07F] to-[#B98E43] text-[#231812] hover:from-[#EAD092] hover:to-[#C89B4D] shadow-md'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Thầy đang quán chiếu dòng tâm thức...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Lưu Sổ &amp; Thỉnh Thầy Soi Sáng</span>
                </>
              )}
            </button>
          </form>

          {/* Historical list of entries */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#D8B56A] tracking-wider uppercase">
              Nhật Ký Các Ngày Đã Qua ({entries.length})
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {entries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveEntryId(item.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    item.id === activeEntryId
                      ? 'bg-[#2B1F17] border-[#C5A059]/70 ring-1 ring-[#C5A059]/40'
                      : 'bg-[#1D1510] border-[#C5A059]/18 hover:bg-[#261C15]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#F6E8C8]">
                      Ngày: {item.date}
                    </div>
                    <div className="text-xs text-[#BCA88E] line-clamp-1 mt-0.5 font-serif">
                      {item.goodDeeds || item.mentalFaults}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    className="p-1 text-[#9C8A73] hover:text-red-300 transition-colors cursor-pointer"
                    title="Xóa bản ghi này"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section: AI Reflection & Detailed View */}
        <div className="lg:col-span-6 space-y-6">
          {selectedEntry ? (
            <div className="p-6 rounded-2xl bg-[#211812] border border-[#C5A059]/25 shadow-md space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#C5A059]/15">
                <div>
                  <span className="text-xs text-[#D8B56A] font-semibold uppercase">
                    Chi Tiết Phản Tỉnh
                  </span>
                  <h3 className="text-lg font-bold font-serif text-[#F6E8C8]">
                    Ngày {selectedEntry.date}
                  </h3>
                </div>
              </div>

              {/* Recorded details */}
              <div className="space-y-3 text-sm font-serif">
                {selectedEntry.goodDeeds && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/45 border border-emerald-500/30 text-emerald-100">
                    <span className="font-semibold block text-xs text-emerald-300 mb-1">
                      Thiện Hạnh:
                    </span>
                    {selectedEntry.goodDeeds}
                  </div>
                )}

                {selectedEntry.mentalFaults && (
                  <div className="p-3.5 rounded-xl bg-amber-950/45 border border-amber-500/30 text-amber-100">
                    <span className="font-semibold block text-xs text-amber-300 mb-1">
                      Quá Thất Nhận Diện:
                    </span>
                    {selectedEntry.mentalFaults}
                  </div>
                )}
              </div>

              {/* AI Teacher's Deep Reflection */}
              {selectedEntry.aiReflection ? (
                <div className="p-5 rounded-2xl bg-[#19120D] border border-[#C5A059]/25 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#C5A059]/15">
                    <Sparkles className="w-4 h-4 text-[#D8B56A]" />
                    <span className="text-xs font-bold text-[#D8B56A] uppercase tracking-wider">
                      Lời Thầy Soi Sáng
                    </span>
                  </div>

                  {/* Insight */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#F6E8C8] block">
                      1. Quán chiếu tâm thức:
                    </span>
                    <p className="text-sm text-[#DFD0B9] font-serif leading-relaxed">
                      {selectedEntry.aiReflection.insight}
                    </p>
                  </div>

                  {/* Story Parallel */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#F6E8C8] block">
                      2. Soi bóng tiền hiền (Liễu Phàm &amp; Táo Thần):
                    </span>
                    <p className="text-sm text-[#E9DAC1] font-serif leading-relaxed italic bg-[#221912] p-3 rounded-lg border border-[#C5A059]/20">
                      {selectedEntry.aiReflection.storyParallel}
                    </p>
                  </div>

                  {/* Multi-angle Review from Sutras if available */}
                  {selectedEntry.aiReflection.multiAngleReview && (
                    <div className="space-y-2 pt-1">
                      <span className="text-xs font-semibold text-[#D8B56A] block uppercase tracking-wide">
                        3. Đa Chiều Quán Chiếu Kinh Giáo:
                      </span>
                      <div className="grid grid-cols-1 gap-2 text-xs font-serif">
                        <div className="p-2.5 rounded-lg bg-[#241B13] border border-[#C5A059]/25 text-[#DFD0B9]">
                          <strong className="text-[#E0BE78] block mb-0.5">Kinh Lăng Nghiêm (Chân Tâm vs Vọng Niệm):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.langNghiemLens}
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#281E15] border border-[#C5A059]/25 text-[#DFD0B9]">
                          <strong className="text-[#E0BE78] block mb-0.5">Liễu Phàm Tứ Huấn (Lập Mệnh &amp; 3 Tâm Sửa Lỗi):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.liaoFanLens}
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#221912] border border-[#C5A059]/20 text-[#DFD0B9]">
                          <strong className="text-[#E0BE78] block mb-0.5">Du Tịnh Ý Công (Quét Sạch Ý Ác Vi Tế):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.duJingyiLens}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Practice Advice */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#F6E8C8] block">
                      4. Phương pháp tu sửa ngày mai:
                    </span>
                    <ul className="space-y-1 text-sm text-[#DFD0B9] font-serif">
                      {selectedEntry.aiReflection.practiceAdvice.map((adv, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-[#D8B56A] shrink-0 mt-1" />
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Encouragement */}
                  <div className="pt-2 border-t border-[#C5A059]/15 text-xs text-[#DFC07F] italic font-serif">
                    "{selectedEntry.aiReflection.encouragement}"
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#1A130E] text-xs text-[#A8967D] text-center font-serif">
                  Bản ghi này chưa có lời soi sáng từ giảng sư.
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-[#211812] border border-[#C5A059]/25 text-[#BCA88E] font-serif">
              Chọn hoặc tạo một nhật ký tâm niệm để bắt đầu phản tỉnh.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
