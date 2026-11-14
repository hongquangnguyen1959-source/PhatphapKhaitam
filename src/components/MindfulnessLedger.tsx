import React, { useState, useEffect } from 'react';
import { LedgerEntry } from '../types';
import { playZenBell } from '../utils/audio';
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
      const storedKey =
        localStorage.getItem('gemini_api_key') ||
        (import.meta.env.VITE_GEMINI_API_KEY as string) ||
        '';
      const response = await fetch('/api/reflect-ledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goodDeeds,
          mentalFaults,
          notes,
          clientApiKey: storedKey || undefined,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const reflection = await response.json();
        newEntry.aiReflection = reflection;
      } else {
        throw new Error('Fallback required for static host');
      }
    } catch {
      newEntry.aiReflection = {
        insight: `Đạo hữu đã có công phu tỉnh thức đáng quý khi nhận diện chân thật: việc lành "${goodDeeds.slice(0, 50) || 'hướng thiện'}" và chỗ vướng mắc nơi ý niệm "${mentalFaults.slice(0, 50) || 'tâm vi tế'}". Nhận diện được lỗi lầm chính là bước đầu của giác ngộ. Trong việc tu tâm, khó nhất không phải là tránh né điều ác lộ liễu bên ngoài, mà là soi thấu những tì vết vi tế đang ẩn nấp dưới lớp vỏ bọc thói quen thường nhật.`,
        storyParallel: `Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đau đớn nhất không phải là không làm việc thiện, mà là không nhìn ra tâm tật đố, khẩu nghiệp châm chọc và tâm cầu danh ngấm ngầm bên trong. Đạo hữu đã biết tự soi gương tâm thức, dám nhìn thẳng vào chỗ bất thiện của mình, chính là đang noi gương Tịnh Ý Đạo Nhân chuyển họa thành phúc vậy.`,
        multiAngleReview: {
          langNghiemLens: `Theo Kinh Lăng Nghiêm, ý niệm bất thiện chỉ là bụi trần (vọng niệm khách trần) chợt đến chợt đi, không phải là bản tánh thanh tịnh xưa nay của đạo hữu. Khi niệm ác dấy khởi, chỉ cần "biết mà không theo", không đồng hóa mình với cơn giận hay lòng đố kỵ thì tự nhiên mây tan trăng sáng.`,
          liaoFanLens: `Trong Liễu Phàm Tứ Huấn, Tiên sinh dạy ba tâm sửa lỗi: Sỉ tâm (hổ thẹn trước thánh hiền), Úy tâm (kính sợ quỷ thần) và Dũng tâm (dũng mãnh đoạn trừ). Đạo hữu đã phát khởi được cái mầm của Sỉ tâm khi dám ghi lại lỗi lầm này, hãy dùng thêm Dũng tâm để dứt khoát chuyển hóa.`,
          duJingyiLens: `Táo Thần Trương Nhất từng điểm hóa Du Đô: Đừng để ngoài miệng nói thiện mà trong tâm vẫn dung dưỡng ý niệm sân si, cầu danh. Hãy noi gương Tịnh Ý Đạo Nhân: mỗi khi niệm xấu manh nha, lập tức xưng niệm Phật hiệu Nam Mô A Di Đà Phật để tịnh hóa từ gốc rễ.`
        },
        practiceAdvice: [
          'Mỗi khi khởi tâm làm việc thiện, hãy tự hỏi: "Ta làm điều này vì lợi ích chân thật của người hay vì mong cầu được ghi nhận?". Giữ tâm vô cầu, tam luân không tịch.',
          'Khi ý niệm bất thiện (sân giận, tật đố, chán nản) manh nha xuất hiện, hãy dừng lại 3 giây, hít sâu và niệm thầm một câu Nam Mô A Di Đà Phật để cắt đứt dòng liên tưởng.',
          'Cuối ngày trước khi ngủ, tự vấn lương tâm theo pháp phản tỉnh của Liễu Phàm, tùy hỷ với việc thiện đã làm và sám hối thanh tịnh những sơ suất trong ngày.'
        ],
        encouragement: 'Tâm chuyển thì nghiệp chuyển; giữ tấc lòng thành kính trong từng việc nhỏ, phúc báo trời đất tự nhiên hồi đáp.'
      };
    } finally {
      setEntries([newEntry, ...entries]);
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#E7DFD5]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6D37] tracking-wider uppercase">
          <HeartHandshake className="w-4 h-4" />
          Phương Pháp Tu Trì Của Bậc Tiền Hiền
        </div>
        <h1 className="text-2xl font-bold font-serif text-[#3E2723] mt-1">
          Công Quá Cách · Sổ Phản Tỉnh Ý Niệm
        </h1>
        <p className="text-xs sm:text-sm text-[#7A6B5C] mt-1 leading-relaxed">
          Ghi nhận thiện hạnh và quán chiếu ý niệm vi tế mỗi ngày theo phương pháp của Viên Liễu Phàm và Du Tịnh Ý Công, để Thầy Khai Tâm soi sáng.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Form: Daily Entry */}
        <div className="lg:col-span-6 space-y-6">
          <form
            onSubmit={handleSaveAndReflect}
            className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0E9DF]">
              <span className="text-sm font-bold font-serif text-[#3E2723] flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#8C6D37]" />
                Ghi Chép Hôm Nay
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="text-xs text-[#5D4A3A] bg-[#FAF7F2] border border-[#D5C7B2] rounded-md px-2.5 py-1 focus:outline-none"
              />
            </div>

            {/* Good deeds field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Thiện Hạnh & Thiện Niệm Trong Ngày
              </label>
              <textarea
                rows={3}
                value={goodDeeds}
                onChange={(e) => setGoodDeeds(e.target.value)}
                placeholder="Ví dụ: Giúp đỡ người khó khăn, giữ tâm nhẫn nhịn, phóng sinh, nói lời từ ái, làm việc âm đức không mong ai biết..."
                className="w-full p-3 text-sm text-[#2C241D] bg-[#FAF7F2] border border-[#D5C7B2] rounded-xl focus:outline-none focus:border-[#8C6D37] resize-none"
              />
            </div>

            {/* Mental Faults field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Quá Thất & Ý Niệm Bất Thiện Nhận Diện Được
              </label>
              <textarea
                rows={3}
                value={mentalFaults}
                onChange={(e) => setMentalFaults(e.target.value)}
                placeholder="Ví dụ: Khởi tâm đố kỵ, thích châm chọc giễu cợt, nóng giận, thầm mong được người khen, than trách số phận..."
                className="w-full p-3 text-sm text-[#2C241D] bg-[#FAF7F2] border border-[#D5C7B2] rounded-xl focus:outline-none focus:border-[#8C6D37] resize-none"
              />
            </div>

            {/* Additional notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#6A5A4B]">
                Trăn Trở / Lời Thề Nguyện (Tùy chọn)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Điều con muốn buông xả hoặc phát nguyện cải biến..."
                className="w-full px-3 py-2 text-sm text-[#2C241D] bg-[#FAF7F2] border border-[#D5C7B2] rounded-xl focus:outline-none focus:border-[#8C6D37]"
              />
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || (!goodDeeds.trim() && !mentalFaults.trim())}
              className={`w-full py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isAnalyzing || (!goodDeeds.trim() && !mentalFaults.trim())
                  ? 'bg-[#EAE1D2] text-[#A09284] cursor-not-allowed'
                  : 'bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] shadow-xs'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>Thầy đang quán chiếu dòng tâm thức...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>Lưu Sổ & Thỉnh Thầy Soi Sáng</span>
                </>
              )}
            </button>
          </form>

          {/* Historical list of entries */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#8C6D37] tracking-wider uppercase">
              Nhật Ký Các Ngày Đã Qua ({entries.length})
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {entries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveEntryId(item.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    item.id === activeEntryId
                      ? 'bg-[#FFFFFF] border-[#C5A059] ring-1 ring-[#C5A059]'
                      : 'bg-[#FAF7F2] border-[#E7DFD5] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#3E2723]">
                      Ngày: {item.date}
                    </div>
                    <div className="text-xs text-[#7A6B5C] line-clamp-1 mt-0.5 font-serif">
                      {item.goodDeeds || item.mentalFaults}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    className="p-1 text-[#A09284] hover:text-red-600 transition-colors"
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
            <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#F0E9DF]">
                <div>
                  <span className="text-xs text-[#8C6D37] font-semibold uppercase">
                    Chi Tiết Phản Tỉnh
                  </span>
                  <h3 className="text-lg font-bold font-serif text-[#3E2723]">
                    Ngày {selectedEntry.date}
                  </h3>
                </div>
              </div>

              {/* Recorded details */}
              <div className="space-y-3 text-sm font-serif">
                {selectedEntry.goodDeeds && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-emerald-950">
                    <span className="font-semibold block text-xs text-emerald-800 mb-1">
                      Thiện Hạnh:
                    </span>
                    {selectedEntry.goodDeeds}
                  </div>
                )}

                {selectedEntry.mentalFaults && (
                  <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100 text-amber-950">
                    <span className="font-semibold block text-xs text-amber-800 mb-1">
                      Quá Thất Nhận Diện:
                    </span>
                    {selectedEntry.mentalFaults}
                  </div>
                )}
              </div>

              {/* AI Teacher's Deep Reflection */}
              {selectedEntry.aiReflection ? (
                <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7DFD5] space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-[#EFE6D8]">
                    <Sparkles className="w-4 h-4 text-[#8C6D37]" />
                    <span className="text-xs font-bold text-[#8C6D37] uppercase tracking-wider">
                      Lời Thầy Soi Sáng
                    </span>
                  </div>

                  {/* Insight */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#3E2723] block">
                      1. Quán chiếu tâm thức:
                    </span>
                    <p className="text-sm text-[#4A3B32] font-serif leading-relaxed">
                      {selectedEntry.aiReflection.insight}
                    </p>
                  </div>

                  {/* Story Parallel */}
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#3E2723] block">
                      2. Soi bóng tiền hiền (Liễu Phàm & Táo Thần):
                    </span>
                    <p className="text-sm text-[#4A3B32] font-serif leading-relaxed italic bg-[#FFFFFF] p-3 rounded-lg border border-[#F0E9DF]">
                      {selectedEntry.aiReflection.storyParallel}
                    </p>
                  </div>

                  {/* Multi-angle Review from Sutras if available */}
                  {selectedEntry.aiReflection.multiAngleReview && (
                    <div className="space-y-2 pt-1">
                      <span className="text-xs font-semibold text-[#8C6D37] block uppercase tracking-wide">
                        3. Đa Chiều Quán Chiếu Kinh Giáo:
                      </span>
                      <div className="grid grid-cols-1 gap-2 text-xs font-serif">
                        <div className="p-2.5 rounded-lg bg-[#FAF3E0] border border-[#E8DEC7] text-[#4A3B32]">
                          <strong className="text-[#8C6D37] block mb-0.5">Kinh Lăng Nghiêm (Chân Tâm vs Vọng Niệm):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.langNghiemLens}
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#F5EBD4] border border-[#E0D2B8] text-[#4A3B32]">
                          <strong className="text-[#8C6D37] block mb-0.5">Liễu Phàm Tứ Huấn (Lập Mệnh & 3 Tâm Sửa Lỗi):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.liaoFanLens}
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E7DFD5] text-[#4A3B32]">
                          <strong className="text-[#8C6D37] block mb-0.5">Du Tịnh Ý Công (Quét Sạch Ý Ác Vi Tế):</strong>
                          {selectedEntry.aiReflection.multiAngleReview.duJingyiLens}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Practice Advice */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#3E2723] block">
                      4. Phương pháp tu sửa ngày mai:
                    </span>
                    <ul className="space-y-1 text-sm text-[#4A3B32] font-serif">
                      {selectedEntry.aiReflection.practiceAdvice.map((adv, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-[#8C6D37] shrink-0 mt-1" />
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Encouragement */}
                  <div className="pt-2 border-t border-[#EFE6D8] text-xs text-[#8C6D37] italic font-serif">
                    "{selectedEntry.aiReflection.encouragement}"
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#FAF7F2] text-xs text-[#7A6B5C] text-center font-serif">
                  Bản ghi này chưa có lời soi sáng từ giảng sư.
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] text-[#8C7B6D] font-serif">
              Chọn hoặc tạo một nhật ký tâm niệm để bắt đầu phản tỉnh.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
