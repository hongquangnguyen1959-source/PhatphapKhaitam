import React, { useState } from 'react';
import { playZenBell } from '../utils/audio';
import { Bell, BookOpen, MessageSquareText, Sparkles, ScrollText, Download } from 'lucide-react';
import { PWAInstallModal } from './PWAInstallModal';

interface NavbarProps {
  activeTab: 'chat' | 'library' | 'ledger' | 'sanctuary';
  setActiveTab: (tab: 'chat' | 'library' | 'ledger' | 'sanctuary') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  return (
    <>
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

            {/* In-App Install Button */}
            <button
              onClick={() => setIsInstallModalOpen(true)}
              title="Cài đặt ứng dụng Khai Tâm lên điện thoại"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-[#C5A059] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#3E2723] hover:text-[#FAF7F2] transition-all text-xs font-medium cursor-pointer shrink-0 ml-0.5 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cài Đặt</span>
            </button>

            {/* Quick Bell Button */}
            <button
              onClick={playZenBell}
              title="Thỉnh Chuông Chánh Niệm"
              className="flex items-center justify-center p-1.5 rounded-lg border border-[#D5C7B2] bg-[#FAF7F2] text-[#8C6D37] hover:bg-[#EFE6D8] hover:text-[#5D4037] transition-all text-xs font-medium cursor-pointer shrink-0 ml-0.5"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          </nav>
        </div>
      </header>

      {/* PWA Guided Install Modal */}
      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />
    </>
  );
};
