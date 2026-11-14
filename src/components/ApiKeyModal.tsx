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
      fetch('/api/config-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: trimmed }),
      }).catch(() => {});
      onKeySaved(trimmed);
      setTimeout(() => {
        onClose();
      }, 800);
    } else {
      localStorage.removeItem('gemini_api_key');
      setIsSaved(false);
      fetch('/api/config-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: '' }),
      }).catch(() => {});
      onKeySaved('');
    }
  };

  const handleClear = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setIsSaved(false);
    fetch('/api/config-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: '' }),
    }).catch(() => {});
    onKeySaved('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-[#FAF7F2] border border-[#D5C7B2] rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-[#3E2723]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#EFE6D8] text-[#8C6D37] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#EFE6D8] border border-[#C5A059]/40 flex items-center justify-center text-[#8C6D37]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-[#2C241D]">
              Cấu Hình Khóa Trí Tuệ AI
            </h3>
            <p className="text-xs text-[#8C6D37]">Kết nối trực tiếp với Google Gemini AI</p>
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-[#F3ECE0] rounded-xl p-3.5 mb-4 text-xs leading-relaxed text-[#5D4A3A] border border-[#E7DFD5]">
          <p className="mb-2 font-medium text-[#3E2723] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            Hướng dẫn lấy mã API Key miễn phí (100% Free):
          </p>
          <ol className="list-decimal list-inside space-y-1 text-[11.5px] text-[#6D5A4A]">
            <li>
              Truy cập{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[#8C6D37] font-semibold underline hover:text-[#5D4037] inline-flex items-center gap-0.5"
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
            <label className="block text-xs font-semibold text-[#4A3B32] mb-1">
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5C7B2] bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#8C6D37] transition-all font-mono"
            />
          </div>

          {isSaved && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Đã lưu khóa API thành công vào trình duyệt này.</span>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-2 text-[11px] text-[#8C7A6B] mb-5 bg-[#F9F6F0] p-2.5 rounded-lg border border-[#EDE4D8]">
          <ShieldCheck className="w-4 h-4 text-[#8C6D37] shrink-0 mt-0.5" />
          <span>
            Khóa API được lưu an toàn trực tiếp trên trình duyệt của bạn (localStorage) và chỉ dùng để gửi yêu cầu vấn đạo đến Google Gemini.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3">
          {apiKey ? (
            <button
              onClick={handleClear}
              type="button"
              className="px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-xl transition-all cursor-pointer border border-red-200"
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
              className="px-4 py-2 text-xs font-medium text-[#6D5A4A] hover:bg-[#EFE6D8] rounded-xl transition-all cursor-pointer"
            >
              Đóng
            </button>
            <button
              onClick={handleSave}
              type="button"
              className="px-5 py-2 text-xs font-semibold bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C241D] rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Lưu & Kích Hoạt AI</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
