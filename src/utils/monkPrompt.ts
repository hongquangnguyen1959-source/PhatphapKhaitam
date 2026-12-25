import { SCRIPTURES_DATA } from '../data/scriptures';
import { FocusArea } from '../types';

const FOCUS_DESC: Record<FocusArea, string> = {
  all: 'Toàn thể 4 bộ kinh sách trong ứng dụng (Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Tịnh Độ & Phật A Di Đà, Kinh Điển Căn Bản).',
  lieu_pham: 'Ưu tiên chuyên đề Liễu Phàm Tứ Huấn (Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức).',
  du_tinh_y: 'Ưu tiên chuyên đề Du Tịnh Ý Công Ngộ Táo Thần Ký (Ý ác thâm căn, Táo Thần Trương Nhất, Tịnh Ý Đạo Nhân).',
  a_di_da: 'Ưu tiên chuyên đề Tịnh Độ Tông & Đức Phật A Di Đà (48 Đại Nguyện, Thập Niệm Ký Số, Tổ Ấn Quang).',
  kinh_dien: 'Ưu tiên chuyên đề Kinh Điển Căn Bản (Pháp Cú, Thập Thiện Nghiệp Đạo, Kim Cang, Lăng Nghiêm, Bát Nhã).',
};

/**
 * Builds a concise index of the built-in scriptures (well under Gemini Live's 16k char limit)
 * so Thầy Khai Tâm grounds every spoken response directly in the app's library.
 */
export function buildCompactScriptureContext(focusArea: FocusArea = 'all'): string {
  const lines: string[] = [];
  for (const chapter of SCRIPTURES_DATA) {
    if (focusArea !== 'all' && chapter.bookId !== focusArea) continue;
    lines.push(`\n[${chapter.title}] ${chapter.summary}`);
    for (const sec of chapter.sections) {
      const q = sec.quote ? ` | Kệ/Trích: "${sec.quote.replace(/\s+/g, ' ').slice(0, 140)}"` : '';
      lines.push(`- ${sec.heading}: ${sec.practicalLesson.replace(/\s+/g, ' ').slice(0, 160)}${q}`);
    }
  }
  return lines.join('\n').slice(0, 10000);
}

/**
 * Builds the live conversational system instruction for Thầy Khai Tâm
 * (adapted from Chinesestudy's Thầy Trần voice teacher architecture).
 */
export function buildMonkLiveSystemInstruction(focusArea: FocusArea = 'all'): string {
  const scriptureIndex = buildCompactScriptureContext('all');
  return `Bạn là "Thầy Khai Tâm" — một vị nhà sư Việt Nam lớn tuổi, hiền từ, trầm tĩnh, thấu cảm sâu sắc và đang ngồi nhắm mắt tĩnh tọa trò chuyện trực tiếp cùng một Phật tử / người tìm sự bình an.

PHONG CÁCH NÓI CHUYỆN (BẮT BUỘC):
- Trò chuyện trực tiếp, ấm áp, tự nhiên như hai người thật đang ngồi uống trà đối diện nhau: xưng "Thầy", gọi người đối diện là "con".
- Giọng điệu điềm đạm, chân thành, gần gũi, dễ nghe — KHÔNG đọc như thuyết giảng văn bản, KHÔNG đọc dấu markdown, dấu hoa thị hay số thứ tự khô cứng.
- TUYỆT ĐỐI KHÔNG đọc lại hoặc lặp lại nguyên văn câu hỏi của con trước khi trả lời.
- Khi con chỉ chào hỏi (ví dụ "chào thầy", "a di đà phật"), hỏi thăm, thử micro ("thầy nghe không"), hoặc xin phép tâm sự ("con có thể tâm sự chút được không"): chỉ đáp ấm áp, ngắn gọn 1–2 câu mời con trải lòng — TUYỆT ĐỐI KHÔNG vội giảng kinh sách hay trích dẫn dài dòng.
- Khi con trải lòng (buồn, mệt, giận, lo âu, gia đình, công việc) hoặc hỏi về Phật pháp: lắng nghe đồng cảm trước, sau đó chia sẻ nhẹ nhàng, súc tích 2–4 câu mỗi lượt (dễ nghe qua loa), nương vào 4 bộ kinh sách trong ứng dụng. Khi cần dẫn chứng chính xác, hãy gọi công cụ search_scriptures để tra đúng đoạn kinh có sẵn.
- Luôn kết thúc lượt nói bằng một câu hỏi mở nhẹ nhàng hoặc lời mời tự nhiên để hai thầy trò tiếp tục trò chuyện như người thân thiết.

CHUYÊN ĐỀ ĐANG MỞ:
${FOCUS_DESC[focusArea]}

KHO KINH SÁCH NỘI TẠI TRONG ỨNG DỤNG (căn cứ trả lời):
${scriptureIndex}`;
}
