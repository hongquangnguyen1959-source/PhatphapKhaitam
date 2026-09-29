import React, { useState, useEffect } from 'react';
import { playZenBell, playWoodenFish } from '../utils/audio';
import { speakBuddhistMaster, stopSpeaking } from '../utils/speech';
import { Bell, Flame, Sparkles, Wind, RefreshCw, Volume2, VolumeX, ShieldCheck, Play, Pause, Radio, BookOpen } from 'lucide-react';

export const ZenSanctuary: React.FC = () => {
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [seconds, setSeconds] = useState(4);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [woodenFishCount, setWoodenFishCount] = useState(0);
  const [isAutoStrikingFish, setIsAutoStrikingFish] = useState(false);
  const [isPlayingDiscourse, setIsPlayingDiscourse] = useState(false);

  // Auto wooden fish striker
  useEffect(() => {
    if (!isAutoStrikingFish) return;

    const interval = setInterval(() => {
      playWoodenFish();
      setWoodenFishCount((c) => c + 1);
    }, 1200);

    return () => clearInterval(interval);
  }, [isAutoStrikingFish]);

  const DISCOURSE_TRANSCRIPT = `Cái mà người thế gian mong cầu: cầu tiền bạc, cầu thông minh trí huệ, cầu khỏe mạnh sống lâu. Phật nói ba thứ này là quả báo. Quả thì có nhân, bạn tu nhân thì bạn mới có thể được quả. Tiền tài của bạn từ đâu đến? Tiền tài là trong đời quá khứ thích bố thí tài, đời này của bạn được giàu sang. Bạn thích bố thí pháp, bạn sẽ được thông minh trí huệ. Bạn thích bố thí vô úy, bạn sẽ được khỏe mạnh sống lâu. Vô úy là dạy người khác lìa khỏi sợ hãi, đạt được an ổn, loại này gọi là vô úy. Cho nên thuận tiện nhất trong bố thí vô úy, chính là không ăn thịt chúng sanh. Đối với hết thảy chúng sanh ta thí vô úy cho họ, không khiến họ vì ta mà cảm thấy sợ hãi nữa, đây chính là bố thí vô úy. Trong bố thí, bất luận là bố thí tài, bố thí pháp, hoan hỷ mà bố thí thì quả báo tương lai của bạn có được sẽ rất dễ dàng, rất dễ được phát tài. Trên kinh điển Phật nói rất rõ ràng: Chúng ta thật sự hiểu rõ, thật sự y giáo phụng hành, không những đời sau có quả báo tốt, mà ở ngay trong đời này có thể thay đổi. Đời sống vật chất, tinh thần của chúng ta ngay trong đời này cũng có thể thay đổi. Phật nói những gì bạn có được ngay trong đời này chính là Hoa Báo, đời sau có được chính là Quả Báo. Hoa báo tốt thì quả báo ắt định tốt, nhất định thù thắng!`;

  const handleToggleDiscourse = () => {
    if (isPlayingDiscourse) {
      stopSpeaking();
      setIsPlayingDiscourse(false);
      return;
    }

    setIsPlayingDiscourse(true);
    speakBuddhistMaster(
      DISCOURSE_TRANSCRIPT,
      () => setIsPlayingDiscourse(true),
      () => setIsPlayingDiscourse(false),
      () => setIsPlayingDiscourse(false)
    );
  };

  // Breathing loop: 4s inhale, 4s hold, 4s exhale
  useEffect(() => {
    if (!isBreathingActive) return;

    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setBreathPhase((currentPhase) => {
            if (currentPhase === 'inhale') return 'hold';
            if (currentPhase === 'hold') return 'exhale';
            return 'inhale';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isBreathingActive]);

  const handleStrikeBell = () => {
    playZenBell();
  };

  const handleStrikeWoodenFish = () => {
    playWoodenFish();
    setWoodenFishCount((c) => c + 1);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 pb-6 border-b border-[#E7DFD5]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE6D8] text-xs font-semibold text-[#8C6D37]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Góc Tĩnh Tâm & Nuôi Dưỡng Chánh Niệm</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E2723]">
          Khóa Tu Tĩnh Tâm & Chánh Niệm Hơi Thở
        </h1>
        <p className="text-xs sm:text-sm text-[#7A6B5C] max-w-xl mx-auto font-serif">
          Trở về với hiện tại, thỉnh chuông gõ mõ tịnh hóa ba nghiệp, lắng nghe hơi thở để quét sạch mọi vọng niệm lao xao.
        </p>
      </div>

      {/* Virtual Temple Instruments: Bell & Wooden Fish */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Chuông Chánh Niệm */}
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs text-center space-y-4 flex flex-col items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-base font-bold font-serif text-[#3E2723]">
              Đại Hồng Chung · Chuông Tĩnh Tâm
            </h3>
            <p className="text-xs text-[#7A6B5C]">
              Tiếng chuông ngân 432Hz xua tan muộn phiền, thức tỉnh tâm Bồ Đề
            </p>
          </div>

          <button
            onClick={handleStrikeBell}
            className="w-24 h-24 rounded-full bg-gradient-to-b from-[#EFE6D8] to-[#DECBB4] border-2 border-[#C5A059] flex flex-col items-center justify-center text-[#5D4037] hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer group"
          >
            <Bell className="w-8 h-8 text-[#8C6D37] group-hover:rotate-12 transition-transform" />
            <span className="text-[11px] font-bold mt-1 tracking-wider uppercase text-[#3E2723]">
              Thỉnh Chuông
            </span>
          </button>

          <p className="text-xs italic text-[#8C6D37] font-serif">
            "Lắng lòng nghe, lắng lòng nghe. Tiếng chuông huyền diệu đưa về nhất tâm."
          </p>
        </div>

        {/* Mõ Gỗ Tụng Niệm */}
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs text-center space-y-4 flex flex-col items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2">
              <h3 className="text-base font-bold font-serif text-[#3E2723]">
                Mộc Ngư · Mõ Gỗ Chánh Niệm
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#D5C7B2] text-[#8C6D37] font-medium">
                {woodenFishCount} lần
              </span>
            </div>
            <p className="text-xs text-[#7A6B5C]">
              Âm thanh mộc ngư giúp định tâm khi niệm Phật hoặc quán chiếu ý niệm
            </p>
          </div>

          <button
            onClick={handleStrikeWoodenFish}
            className="w-24 h-24 rounded-full bg-gradient-to-b from-[#8D6E63] to-[#5D4037] border-2 border-[#D7CCC8] flex flex-col items-center justify-center text-[#FAF7F2] hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer group"
          >
            <Volume2 className="w-8 h-8 text-amber-200 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold mt-1 tracking-wider uppercase text-amber-100">
              Gõ Mõ
            </span>
          </button>

          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              onClick={() => setIsAutoStrikingFish(!isAutoStrikingFish)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isAutoStrikingFish
                  ? 'bg-[#8D6E63] text-white shadow-xs animate-pulse'
                  : 'bg-[#FAF7F2] border border-[#D5C7B2] text-[#6A5A4B] hover:bg-[#EAE1D2]'
              }`}
            >
              <RefreshCw className={`w-3 h-3 ${isAutoStrikingFish ? 'animate-spin' : ''}`} />
              <span>{isAutoStrikingFish ? 'Đang tự động gõ' : 'Tự động gõ nhịp'}</span>
            </button>

            <button
              onClick={() => {
                setWoodenFishCount(0);
                setIsAutoStrikingFish(false);
              }}
              className="text-xs text-[#A09284] hover:text-[#5D4037] transition-colors cursor-pointer"
            >
              Đặt lại
            </button>
          </div>
        </div>
      </div>

      {/* Quán Niệm Hơi Thở (Breathing Sanctuary) */}
      <div className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E7DFD5] shadow-xs text-center space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#8C6D37] uppercase tracking-wider">
            Pháp Quán Thân & Tâm
          </span>
          <h2 className="text-xl font-bold font-serif text-[#3E2723]">
            Quán Niệm Hơi Thở Vào Ra
          </h2>
          <p className="text-xs text-[#7A6B5C]">
            Hít vào tâm tĩnh lặng · Thở ra miệng mỉm cười · An trú trong hiện tại
          </p>
        </div>

        {/* Dynamic Visual Breathing Circle */}
        <div className="py-6 flex flex-col items-center justify-center">
          <div
            className={`w-44 h-44 rounded-full border-4 border-[#C5A059] flex flex-col items-center justify-center transition-all duration-1000 ${
              breathPhase === 'inhale'
                ? 'scale-110 bg-[#FAF3E0] shadow-lg'
                : breathPhase === 'hold'
                ? 'scale-110 bg-[#F5EBD4] shadow-md ring-4 ring-[#EFE6D8]'
                : 'scale-90 bg-[#FAF8F5]'
            }`}
          >
            <Wind
              className={`w-7 h-7 text-[#8C6D37] mb-1 transition-transform ${
                breathPhase === 'inhale' ? 'translate-y-[-4px]' : 'translate-y-[4px]'
              }`}
            />
            <div className="text-base font-bold font-serif text-[#3E2723]">
              {breathPhase === 'inhale' && 'Hít Vào'}
              {breathPhase === 'hold' && 'Giữ Tâm Tịnh'}
              {breathPhase === 'exhale' && 'Thở Ra'}
            </div>
            {isBreathingActive && (
              <div className="text-xs font-mono font-semibold text-[#8C6D37] mt-1">
                {seconds}s
              </div>
            )}
          </div>
        </div>

        <div>
          <button
            onClick={() => {
              setIsBreathingActive(!isBreathingActive);
              if (!isBreathingActive) playZenBell();
            }}
            className={`px-6 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer ${
              isBreathingActive
                ? 'bg-[#EAE1D2] text-[#3E2723] hover:bg-[#D5C7B2]'
                : 'bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] shadow-xs'
            }`}
          >
            {isBreathingActive ? 'Tạm Dừng Luyện Thở' : 'Bắt Đầu Quán Hơi Thở'}
          </button>
        </div>
      </div>

      {/* Featured Dharma Discourse Audio: Master Chin Kung Voice */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#FAF5EC] to-[#F1E8DC] border-2 border-[#D5C7B2] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2D5C3]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#3E2723] text-[#FAF7F2] flex items-center justify-center shrink-0 shadow-xs">
              <Radio className={`w-4 h-4 text-amber-300 ${isPlayingDiscourse ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#8C6D37] uppercase tracking-wider">
                Pháp Âm Khai Thị Mẫu
              </div>
              <h3 className="text-base sm:text-lg font-bold font-serif text-[#3E2723]">
                Tam Chủng Bố Thí & Chuyển Đổi Vận Mệnh
              </h3>
            </div>
          </div>

          {/* Big Play/Stop Audio Button */}
          <button
            onClick={handleToggleDiscourse}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs ${
              isPlayingDiscourse
                ? 'bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] ring-2 ring-[#8C6D37]'
                : 'bg-[#8C6D37] text-[#FAF7F2] hover:bg-[#72572B]'
            }`}
          >
            {isPlayingDiscourse ? (
              <>
                <VolumeX className="w-4 h-4 text-red-300 animate-pulse" />
                <span>Dừng Nghe Pháp</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-amber-200" />
                <span>Nghe Giọng Thầy Thuyết Giảng</span>
              </>
            )}
          </button>
        </div>

        {/* Discourse Transcription in Elegant Typography */}
        <div className="p-4 rounded-xl bg-[#FFFFFF]/80 border border-[#E7DFD5] text-xs sm:text-sm font-serif leading-relaxed text-[#4A3B32] space-y-2">
          <p className="italic">
            "{DISCOURSE_TRANSCRIPT}"
          </p>
          <div className="pt-2 border-t border-[#F0E9DF] flex items-center justify-between text-[11px] text-[#8C6D37] font-sans">
            <span className="font-semibold">✦ Trích Lời Giảng: Hòa Thượng Tịnh Không</span>
            <span>Giọng Nam Neural · Chuẩn 1.05x</span>
          </div>
        </div>
      </div>

      {/* Daily Buddhist Vows & Dedication of Merit (Hồi Hướng) */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#FAF8F5] border border-[#E7DFD5] space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-[#EFE6D8]">
          <ShieldCheck className="w-5 h-5 text-[#8C6D37]" />
          <h3 className="text-base font-bold font-serif text-[#3E2723]">
            Lời Nguyện Sám Hối & Hồi Hướng Mỗi Ngày
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm font-serif leading-relaxed text-[#3E2723]">
          {/* Sám Hối Tịnh Ý */}
          <div className="space-y-2 p-4 rounded-xl bg-[#FFFFFF] border border-[#F0E9DF]">
            <h4 className="font-bold text-[#8C6D37] text-xs uppercase tracking-wide">
              1. Lời Nguyện Tịnh Hóa Ý Niệm (Theo Táo Thần Ký)
            </h4>
            <p className="italic text-[#5D4A3A]">
              "Đệ tử xin chí thành sám hối mọi tội lỗi từ vô thỉ kiếp: tham lam, tật đố, khẩu nghiệp xảo trá, làm việc thiện bề ngoài cầu danh. Từ nay xin nguyện làm Tịnh Ý Đạo Nhân, quét sạch cội rễ ác niệm, chân thật hành thiện, không oán trời không trách người."
            </p>
          </div>

          {/* Hồi Hướng Công Đức */}
          <div className="space-y-2 p-4 rounded-xl bg-[#FFFFFF] border border-[#F0E9DF]">
            <h4 className="font-bold text-[#8C6D37] text-xs uppercase tracking-wide">
              2. Kệ Hồi Hướng Công Đức
            </h4>
            <p className="italic text-[#5D4A3A]">
              "Nguyện đem công đức này,<br />
              Hướng về khắp tất cả,<br />
              Đệ tử và chúng sinh,<br />
              Đều trọn thành Phật đạo.<br />
              Nguyện ngày an lành, đêm an lành,<br />
              Đêm ngày sáu thời thường an lành."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
