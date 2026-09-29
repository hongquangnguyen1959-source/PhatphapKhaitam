import React from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Share2, PlusSquare, MoreVertical, Check, X, Smartphone } from 'lucide-react';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-[#FAF7F2] border border-[#D5C7B2] p-5 sm:p-6 shadow-2xl relative text-[#2C241D]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#7A6B5C] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#3E2723] border border-[#8C6D37] flex items-center justify-center text-[#FAF7F2] shadow-sm shrink-0">
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.8">
              <path d="M12 3c-1.5 3-4 6-8 7 3.5 1.5 6 4.5 7 9 1-4.5 3.5-7.5 7-9-4-1-6.5-4-8-7z" />
              <path d="M12 12c-2-2-4-2.5-6-2 1.5 2 2.5 4 3 6" />
              <path d="M12 12c2-2 4-2.5 6-2-1.5 2-2.5 4-3 6" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold font-serif text-[#3E2723]">
              Cài Đặt Ứng Dụng Khai Tâm
            </h3>
            <p className="text-xs text-[#7A6B5C]">
              Truy cập nhanh, mượt mà và toàn màn hình trên điện thoại
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="p-4 rounded-xl bg-[#EFE8DC] text-center space-y-2">
            <Check className="w-8 h-8 text-emerald-700 mx-auto" />
            <p className="text-sm font-semibold text-[#3E2723]">
              Ứng dụng đã được cài đặt trên thiết bị của bạn!
            </p>
            <p className="text-xs text-[#7A6B5C]">
              Bạn có thể mở Khai Tâm trực tiếp từ màn hình chính điện thoại.
            </p>
          </div>
        ) : isInstallable ? (
          /* One-Click Native Install Button */
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#5D4A3A] leading-relaxed">
              Nhấn nút bên dưới để cài đặt ứng dụng Khai Tâm lên màn hình chính. Ứng dụng chạy độc lập, siêu nhẹ và không tốn dung lượng máy.
            </p>
            <button
              onClick={handleInstallClick}
              className="w-full py-3 px-4 rounded-xl bg-[#3E2723] text-[#FAF7F2] hover:bg-[#2C1B17] font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C5A059]" />
              <span>Cài Đặt Ngay</span>
            </button>
          </div>
        ) : isIOS ? (
          /* iOS Safari Step-by-Step Instructions */
          <div className="space-y-3">
            <div className="text-xs text-[#5D4A3A] font-medium">
              Hướng dẫn cài đặt trên iPhone / iPad (Safari):
            </div>
            <div className="space-y-2 text-xs text-[#3E2723]">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <p>
                  Nhấn vào nút <strong>Chia sẻ</strong> (biểu tượng <Share2 className="w-3.5 h-3.5 inline text-[#8C6D37]" />) ở thanh dưới cùng Safari.
                </p>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <p>
                  Cuộn xuống và chọn <strong>"Thêm vào Màn hình chính"</strong> (<PlusSquare className="w-3.5 h-3.5 inline text-[#8C6D37]" />).
                </p>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  3
                </span>
                <p>
                  Nhấn nút <strong>"Thêm"</strong> ở góc trên bên phải để hoàn tất.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Android Chrome / General Instructions */
          <div className="space-y-3">
            <div className="text-xs text-[#5D4A3A] font-medium">
              Hướng dẫn cài đặt trên Android / Chrome:
            </div>
            <div className="space-y-2 text-xs text-[#3E2723]">
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <p>
                  Nhấn vào biểu tượng <strong>Menu 3 chấm</strong> (<MoreVertical className="w-3.5 h-3.5 inline text-[#8C6D37]" />) ở góc trên bên phải trình duyệt Chrome.
                </p>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <p>
                  Chọn <strong>"Cài đặt ứng dụng"</strong> hoặc <strong>"Thêm vào màn hình chính"</strong>.
                </p>
              </div>
              <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#FFFFFF] border border-[#E7DFD5]">
                <span className="w-5 h-5 rounded-full bg-[#EFE8DC] text-[#3E2723] font-bold flex items-center justify-center shrink-0 text-[11px]">
                  3
                </span>
                <p>
                  Xác nhận <strong>Cài đặt</strong> để biểu tượng Khai Tâm xuất hiện trên màn hình điện thoại.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 pt-3 border-t border-[#E7DFD5] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium text-[#7A6B5C] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
