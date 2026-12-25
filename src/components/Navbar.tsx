import React, { useState, useEffect } from 'react';
import { playZenBell } from '../utils/audio';
import { Bell, BookOpen, MessageSquareText, Sparkles, ScrollText, Key } from 'lucide-react';

interface NavbarProps {
  activeTab: 'chat' | 'library' | 'ledger' | 'sanctuary';
  setActiveTab: (tab: 'chat' | 'library' | 'ledger' | 'sanctuary') => void;
  onOpenApiKeyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenApiKeyModal }) => {
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const checkKey = () => {
      const localKey = (localStorage.getItem('gemini_api_key') || '').trim();
      setHasKey(localKey.length > 10);
    };
    checkKey();
    window.addEventListener('storage', checkKey);
    return () => window.removeEventListener('storage', checkKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#18110D]/92 backdrop-blur-md border-b border-[#C5A059]/20 transition-colors shrink-0">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand identity */}
        <div
          onClick={() => setActiveTab('chat')}
          className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#2A1E16] border border-[#C5A059]/45 flex items-center justify-center text-[#E0BE78] shadow-2xs group-hover:bg-[#36271D] transition-all">
            {/* Elegant Lotus SVG */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4 6-8 7 3.5 1.5 6 4.5 7 9 1-4.5 3.5-7.5 7-9-4-1-6.5-4-8-7z" />
              <path d="M12 12c-2-2-4-2.5-6-2 1.5 2 2.5 4 3 6" />
              <path d="M12 12c2-2 4-2.5 6-2-1.5 2-2.5 4-3 6" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-serif tracking-wide text-base sm:text-lg font-bold text-[#F3E4C2] leading-none whitespace-nowrap">
              KHAI TÂM
            </span>
            <span className="text-[10px] text-[#C5A059] font-medium hidden sm:inline leading-tight">
              Phật Pháp &amp; Đạo Học
            </span>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/50 shadow-xs'
                : 'text-[#C6B39A] hover:bg-[#2B1F17] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Vấn Đạo</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/50 shadow-xs'
                : 'text-[#C6B39A] hover:bg-[#2B1F17] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Kinh Điển</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/50 shadow-xs'
                : 'text-[#C6B39A] hover:bg-[#2B1F17] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Công Quá Cách</span>
            <span className="sm:hidden">Sổ Tâm</span>
          </button>

          <button
            onClick={() => setActiveTab('sanctuary')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'sanctuary'
                ? 'bg-[#C5A059]/22 text-[#F8E9C5] border border-[#C5A059]/50 shadow-xs'
                : 'text-[#C6B39A] hover:bg-[#2B1F17] hover:text-[#F4EAD7] border border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D8B56A]" />
            <span>Thiền Định</span>
          </button>

          {/* AI Engine Mode / Optional API Key Button */}
          <button
            onClick={onOpenApiKeyModal}
            title={hasKey ? 'Đã cấu hình khóa Gemini API tùy chọn (tự động dự phòng về kinh điển nội tại)' : 'Đang chạy chế độ AI Nội Tại từ kinh điển trong app (không cần API Key)'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all text-xs font-semibold cursor-pointer shrink-0 ml-0.5 ${
              hasKey
                ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/60 shadow-2xs'
                : 'border-[#C5A059]/40 bg-[#261B14] text-[#DFC592] hover:bg-[#32241B]'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-[#D8B56A]" />
            <span className="hidden sm:inline">
              {hasKey ? 'Gemini AI' : 'AI Nội Tại'}
            </span>
            <span className="sm:hidden">
              {hasKey ? 'Gemini' : 'Nội Tại'}
            </span>
          </button>

          {/* Quick Bell Button */}
          <button
            onClick={playZenBell}
            title="Thỉnh Chuông Chánh Niệm"
            className="flex items-center justify-center p-1.5 rounded-lg border border-[#C5A059]/30 bg-[#261B14] text-[#D8B56A] hover:bg-[#34251B] hover:text-[#F3E4C2] transition-all text-xs font-medium cursor-pointer shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>
        </nav>
      </div>
    </header>
  );
};
