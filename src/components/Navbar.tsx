import React from 'react';
import { playZenBell } from '../utils/audio';
import { Bell, BookOpen, MessageSquareText, Sparkles, ScrollText } from 'lucide-react';

interface NavbarProps {
  activeTab: 'chat' | 'library' | 'ledger' | 'sanctuary';
  setActiveTab: (tab: 'chat' | 'library' | 'ledger' | 'sanctuary') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD5] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
        {/* Brand identity */}
        <div 
          onClick={() => setActiveTab('chat')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-full bg-[#EFE6D8] border border-[#D5C7B2] flex items-center justify-center text-[#8C6D37] shadow-xs group-hover:bg-[#E8DFC9] transition-all">
            {/* Elegant Lotus SVG */}
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c-1.5 3-4 6-8 7 3.5 1.5 6 4.5 7 9 1-4.5 3.5-7.5 7-9-4-1-6.5-4-8-7z" />
              <path d="M12 12c-2-2-4-2.5-6-2 1.5 2 2.5 4 3 6" />
              <path d="M12 12c2-2 4-2.5 6-2-1.5 2-2.5 4-3 6" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-['Cinzel'] tracking-wider text-lg font-bold text-[#3E2723]">
                KHAI TÂM
              </span>
              <span className="text-xs text-[#8C6D37] font-medium hidden sm:inline">
                · Phật Pháp Khai Thị
              </span>
            </div>
            <p className="text-xs text-[#7A6B5C] hidden md:block">
              Liễu Phàm Tứ Huấn & Du Tịnh Ý Công Ngộ Táo Thần Ký
            </p>
          </div>
        </div>

        {/* Tab navigation controls */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
              activeTab === 'chat'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <MessageSquareText className="w-4 h-4" />
            <span>Vấn Đạo</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
              activeTab === 'library'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Tủ Sách</span>
            <span className="sm:hidden">Kinh Điển</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
              activeTab === 'ledger'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <ScrollText className="w-4 h-4" />
            <span className="hidden sm:inline">Công Quá Cách</span>
            <span className="sm:hidden">Sổ Tâm</span>
          </button>

          <button
            onClick={() => setActiveTab('sanctuary')}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
              activeTab === 'sanctuary'
                ? 'bg-[#3E2723] text-[#FAF7F2] shadow-xs'
                : 'text-[#5D4A3A] hover:bg-[#EFE6D8] hover:text-[#2C241D]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#8C6D37]" />
            <span className="hidden sm:inline">Tĩnh Tâm</span>
            <span className="sm:hidden">Thiền</span>
          </button>

          {/* Quick Bell Button */}
          <div className="h-6 w-px bg-[#E2D6C5] mx-1 hidden sm:block" />

          <button
            onClick={playZenBell}
            title="Thỉnh Chuông Tĩnh Tâm (Chuông Chánh Niệm)"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D5C7B2] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#EFE6D8] hover:text-[#5D4037] transition-all text-xs font-medium cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden md:inline">Thỉnh Chuông</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
