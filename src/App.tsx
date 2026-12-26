import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ChatMentor } from './components/ChatMentor';
import { ScriptureReader } from './components/ScriptureReader';
import { MindfulnessLedger } from './components/MindfulnessLedger';
import { ZenSanctuary } from './components/ZenSanctuary';
import { ApiKeyModal } from './components/ApiKeyModal';
import { BookId, FocusArea } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'library' | 'ledger' | 'sanctuary'>('chat');
  const [initialChatPrompt, setInitialChatPrompt] = useState<string | undefined>(undefined);
  const [chatFocus] = useState<FocusArea>('all');
  const [selectedLibraryBook, setSelectedLibraryBook] = useState<BookId>('lieu_pham');
  const [selectedLibraryChapter, setSelectedLibraryChapter] = useState<string>('lieu-pham-1');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const handleAskAboutSection = (prompt: string) => {
    setInitialChatPrompt(prompt);
    setActiveTab('chat');
  };

  const handleNavigateToLibrary = (bookId: BookId, chapterId: string) => {
    setSelectedLibraryBook(bookId);
    setSelectedLibraryChapter(chapterId);
    setActiveTab('library');
  };

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] bg-gradient-to-b from-[#1A130E] via-[#16100C] to-[#110C09] text-[#F4EAD7] flex flex-col font-sans selection:bg-[#C5A059]/35 selection:text-[#FFF6E0] overflow-hidden">
      {/* Soft ambient warm candlelight glow */}
      <div
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(197, 160, 89, 0.16) 0%, rgba(197, 160, 89, 0.04) 40%, transparent 72%)',
        }}
      />

      {/* Sacred Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
      />

      {/* Main Content Area (no z-index stacking context so fixed modals sit above sticky Navbar) */}
      <main className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === 'chat' && (
          <ChatMentor
            initialPrompt={initialChatPrompt}
            onClearInitialPrompt={() => setInitialChatPrompt(undefined)}
            selectedFocus={chatFocus}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onNavigateToLibrary={handleNavigateToLibrary}
          />
        )}

        {activeTab === 'library' && (
          <div className="pb-12">
            <ScriptureReader
              onAskAboutSection={handleAskAboutSection}
              initialBook={selectedLibraryBook}
              initialChapterId={selectedLibraryChapter}
            />
          </div>
        )}

        {activeTab === 'ledger' && (
          <div className="pb-12">
            <MindfulnessLedger />
          </div>
        )}

        {activeTab === 'sanctuary' && (
          <div className="pb-12">
            <ZenSanctuary />
          </div>
        )}

        {/* Peaceful Minimal Footer only on non-chat tabs */}
        {activeTab !== 'chat' && (
          <footer className="py-6 border-t border-[#C5A059]/15 bg-[#120D09]/80 text-center text-xs text-[#A8967D]">
            <div className="max-w-4xl mx-auto px-4 space-y-1 font-serif">
              <p className="italic text-[#D8C7AD]">
                "Mệnh do ngã tác, phúc tự kỷ cầu · Ý dẫn đầu các pháp, ý làm chủ ý tạo"
              </p>
              <p className="text-[11px] text-[#8E7C64]">
                Khai Tâm AI — Ứng dụng trợ duyên học Phật, Đạo Học &amp; Nho Học cổ điển.
              </p>
              <p className="text-[10.5px] text-[#7D6C56] font-sans leading-relaxed max-w-2xl mx-auto">
                Nội dung do AI tham chiếu kinh sách biên tập để hỗ trợ học tập và suy ngẫm, không thay thế sự hướng dẫn của chư tăng hay chuyên gia y tế/tâm lý. Các bộ kinh dài trong app là bản lược đọc tham khảo.
              </p>
            </div>
          </footer>
        )}
      </main>

      {/* Single Root Api Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onKeySaved={() => {
          // Trigger storage event so all components react
          window.dispatchEvent(new Event('storage'));
        }}
      />
    </div>
  );
}
