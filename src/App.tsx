import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ChatMentor } from './components/ChatMentor';
import { ScriptureReader } from './components/ScriptureReader';
import { MindfulnessLedger } from './components/MindfulnessLedger';
import { ZenSanctuary } from './components/ZenSanctuary';
import { FocusArea } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'library' | 'ledger' | 'sanctuary'>('chat');
  const [initialChatPrompt, setInitialChatPrompt] = useState<string | undefined>(undefined);
  const [chatFocus, setChatFocus] = useState<FocusArea>('all');

  const handleAskAboutSection = (prompt: string) => {
    setInitialChatPrompt(prompt);
    setActiveTab('chat');
  };

  return (
    <div className="h-[100dvh] max-h-[100dvh] bg-[#FAF7F2] text-[#2C241D] flex flex-col font-sans selection:bg-[#E8DFC9] selection:text-[#1F1914] overflow-hidden">
      {/* Sacred Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === 'chat' && (
          <ChatMentor
            initialPrompt={initialChatPrompt}
            onClearInitialPrompt={() => setInitialChatPrompt(undefined)}
            selectedFocus={chatFocus}
          />
        )}

        {activeTab === 'library' && (
          <div className="pb-12">
            <ScriptureReader onAskAboutSection={handleAskAboutSection} />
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
          <footer className="py-6 border-t border-[#E7DFD5] bg-[#FAF7F2] text-center text-xs text-[#7A6B5C]">
            <div className="max-w-4xl mx-auto px-4 space-y-1 font-serif">
              <p className="italic text-[#5D4A3A]">
                "Mệnh do ngã tác, phúc tự kỷ cầu · Ý dẫn đầu các pháp, ý làm chủ ý tạo"
              </p>
              <p className="text-[11px] text-[#A09284]">
                Khai Tâm AI — Ứng dụng trợ duyên học Phật, Liễu Phàm Tứ Huấn & Du Tịnh Ý Công Ngộ Táo Thần Ký.
              </p>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
