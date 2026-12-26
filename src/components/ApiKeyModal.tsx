import React, { useState, useEffect } from 'react';
import { Key, CheckCircle, ExternalLink, X, AlertCircle, ShieldCheck, Sparkles } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onKeySaved }) => {
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('gemini_api_key') || '';
    setApiKey(saved);
    if (saved) setIsSaved(true);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = apiKey.trim();
    if (trimmed) {
      localStorage.setItem('gemini_api_key', trimmed);
      setIsSaved(true);
      onKeySaved(trimmed);
      setTimeout(() => {
        onClose();
      }, 600);
    } else {
      localStorage.removeItem('gemini_api_key');
      setIsSaved(false);
      onKeySaved('');
    }
  };

  const handleClear = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setIsSaved(false);
    onKeySaved('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-[#211812] border border-[#C5A059]/35 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-[#F4EAD7]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#34261C] text-[#D8B56A] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#2D2018] border border-[#C5A059]/40 flex items-center justify-center text-[#D8B56A]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-[#F6E8C8]">
              Chế Độ AI Nội Tại &amp; Khóa Gemini (Tùy Chọn)
            </h3>
            <p className="text-xs text-emerald-300 font-medium">
              Mặc định app tự giải đáp 100% từ kinh điển có sẵn — không cần API Key.
            </p>
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-[#1A130E] rounded-xl p-3.5 mb-4 text-xs leading-relaxed text-[#D2C1A9] border border-[#C5A059]/20">
          <p className="mb-2 font-medium text-[#F3E4C2] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D8B56A]" />
            Hướng dẫn lấy mã API Key miễn phí (100% Free):
          </p>
          <ol className="list-decimal list-inside space-y-1 text-[11.5px] text-[#C2B097]">
            <li>
              Truy cập{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[#E0BE78] font-semibold underline hover:text-[#F6E8C8] inline-flex items-center gap-0.5"
              >
                aistudio.google.com/apikey <ExternalLink className="w-2.5 h-2.5 inline" />
              </a>
            </li>
            <li>Bấm <strong>"Create API key"</strong> (Tạo khóa API)</li>
            <li>Sao chép mã khóa (bắt đầu bằng <code>AIzaSy...</code>) và dán vào ô bên dưới.</li>
          </ol>
        </div>

        {/* Input */}
        <div className="space-y-3 mb-5">
          <div>
            <label className="block text-xs font-semibold text-[#E8DAC1] mb-1">
              Khóa Google Gemini API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setIsSaved(false);
              }}
              placeholder="Dán mã khóa AIzaSy... vào đây"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5A059]/35 bg-[#16100C] text-[#F4EAD7] placeholder-[#8C7A63] text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C5A059]/60 transition-all font-mono"
            />
          </div>

          {isSaved && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-200 bg-emerald-950/60 border border-emerald-500/35 px-3 py-1.5 rounded-lg">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Đã lưu khóa API thành công vào trình duyệt này.</span>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-2 text-[11px] text-[#B7A48B] mb-5 bg-[#1A130E] p-2.5 rounded-lg border border-[#C5A059]/15">
          <ShieldCheck className="w-4 h-4 text-[#D8B56A] shrink-0 mt-0.5" />
          <span>
            Khóa riêng chỉ lưu trên trình duyệt này (localStorage) và không bao giờ dùng chung cho người khác. Khi bật trò chuyện giọng nói trực tiếp, âm thanh micro được gửi tới Google Gemini để xử lý.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3">
          {apiKey ? (
            <button
              onClick={handleClear}
              type="button"
              className="px-3.5 py-2 text-xs font-medium text-red-200 hover:bg-red-950/60 rounded-xl transition-all cursor-pointer border border-red-400/35"
            >
              Xóa Khóa
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              type="button"
              className="px-4 py-2 text-xs font-medium text-[#C8B59C] hover:bg-[#2F221A] rounded-xl transition-all cursor-pointer"
            >
              Đóng
            </button>
            <button
              onClick={handleSave}
              type="button"
              className="px-5 py-2 text-xs font-bold bg-gradient-to-b from-[#DFC07F] to-[#B98E43] text-[#231812] hover:from-[#EAD092] hover:to-[#C89B4D] rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Lưu &amp; Kích Hoạt AI</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
