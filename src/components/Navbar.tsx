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
    const checkKey = async () => {
      const localKey = localStorage.getItem('gemini_api_key');
      if (localKey) {
        setHasKey(true);
        return;
      }
      try {
        const res = await fetch('/api/config-key');
        if (res.ok) {
          const data = await res.json();
          setHasKey(Boolean(data.hasServerKey));
        }
      } catch {
        setHasKey(false);
      }
    };
    checkKey();
    window.addEventListener('storage', checkKey);
    return () => window.removeEventListener('storage', checkKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/98 backdrop-blur-md border-b border-[#E7DFD5] transition-colors shrink-0">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand identity */}
        <div 
          onClick={() => setActiveTab('chat')}
          className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#EFE6D8] border border-[#D5C7B2] flex items-center justify-center text-[#8C6D37] shadow-2xs group-hover:bg-[#E8DFC9] transition-all">
            {/* Elegant Lotus SVG */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4 6-8 7 3.5 1.5 6 4.5 7 9 1-4.5 3.5-7.5 7-9-4-1-6.5-4-8-7z" />
              <path d="M12 12c-2-2-4-2.5-6-2 1.5 2 2.5 4 3 6" />
              <path d="M12 12c2-2 4-2.5 6-2-1.5 2-2.5 4-3 6" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-serif tracking-wide text-base sm:text-lg font-bold text-[#3E2723] leading-none whitespace-nowrap">
              KHAI TÂM
            </span>
            <span className="text-[10px] text-[#8C6D37] font-medium hidden sm:inline leading-tight">
              Phật Pháp Khai Thị
            </span>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Vấn Đạo</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Kinh Điển</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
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
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Thiền Định</span>
          </button>

          {/* Quick API Key Setup Button */}
          <button
            onClick={onOpenApiKeyModal}
            title={hasKey ? 'Khóa Gemini API đã lưu & kích hoạt' : 'Nhập mã khóa Google Gemini API'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all text-xs font-semibold cursor-pointer shrink-0 ml-0.5 ${
              hasKey
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 shadow-2xs'
                : 'border-[#D5C7B2] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#EFE6D8]'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-[#C5A059]" />
            <span className="hidden sm:inline">
              {hasKey ? 'Khóa API Đã Lưu' : 'Nhập API Key'}
            </span>
            <span className="sm:hidden">
              {hasKey ? 'API Đã Lưu' : 'Nhập API'}
            </span>
          </button>

          {/* Quick Bell Button */}
          <button
            onClick={playZenBell}
            title="Thỉnh Chuông Chánh Niệm"
            className="flex items-center justify-center p-1.5 rounded-lg border border-[#D5C7B2] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#EFE6D8] hover:text-[#5D4037] transition-all text-xs font-medium cursor-pointer shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
          </button>
        </nav>
      </div>
    </header>
  );
};
