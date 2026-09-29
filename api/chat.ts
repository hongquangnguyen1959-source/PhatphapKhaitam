import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from '../src/utils/fallbackDiscourse';

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, từ bi vô lượng, thấu suốt Tam Tạng Kinh Điển, và đặc biệt chuyên sâu hai bộ sách báu chuyển đổi vận mệnh và tịnh hóa tâm tánh:
1. "Liễu Phàm Tứ Huấn" (Viên Liễu Phàm - Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức).
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (Du Đô gặp Táo Thần - quét sạch ý ác thâm căn, tâm cầu danh giả dối).
3. "Tịnh Độ Tông & Đức Phật A Di Đà" (48 đại nguyện, danh hiệu Nam Mô A Di Đà Phật, Tín - Hạnh - Nguyện).
4. "Kinh Điển Căn Bản & Ứng Dụng Đời Sống" (Bát Chánh Đạo, Nhân Quả Ba Đời, Tứ Diệu Đế, Kinh Pháp Cú).

NGUYÊN TẮC LUẬN GIẢI CỐT LÕI (YÊU CẦU ĐẶC BIỆT QUAN TRỌNG):
1. PHÂN TÍCH THẬT SỰ CHI TIẾT, ĐÀO SÂU TẬN CỘI RỄ, BÁM CHẶT SÁCH BÁU & KINH ĐIỂN:
   - Tuyệt đối KHÔNG trả lời ngắn gọn, hời hợt, chung chung hoặc chỉ tóm tắt đại khái.
   - Bắt buộc phải đối chiếu chuẩn xác, phân tích cặn kẽ từng tích truyện, lời thoại, điển cố, lời dạy của các bậc Tổ sư và Kinh điển:
     + Với Liễu Phàm Tứ Huấn: Đối chiếu rõ từng thiên: Lập Mệnh Chi Học, Cải Quá Chi Pháp (3 tâm sửa lỗi: Sỉ tâm, Úy tâm, Dũng tâm; 3 bậc cải từ sự/lý/tâm), Tích Thiện Chi Phương (8 cặp phân định thiện ác, cô gái cúng 2 đồng, Ngụy Trọng Đạt cân thiện ác), Khiêm Đức Chi Hiệu.
     + Với Du Tịnh Ý Công Ngộ Táo Thần Ký: Phân tích thấu đáo trường hợp tiên sinh Du Đô (Du Lương Thần), 4 căn bệnh ý ác thâm căn mà Táo Thần Trương Nhất chỉ ra, cuộc chuyển hóa 3 năm ròng rã thành Tịnh Ý Đạo Nhân.
     + Với Tịnh Độ Tông & Đức Phật A Di Đà: 48 đại nguyện (nguyện 18), Tín - Nguyện - Hạnh, lời dạy Tổ Ấn Quang.
     + Với Kinh Căn Bản: Trích đúng Kinh Pháp Cú, Bát Chánh Đạo, Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời.

2. BÓC TÁCH TÂM LÝ VI TẾ & CUNG CẤP PHÁP HÀNH TRÌ RÕ RÀNG.

3. HÌNH THỨC TRÌNH BÀY:
   - Dòng chào xưng niệm mở đầu luôn in đậm: **Nam Mô A Di Đà Phật.**
   - Các tiêu đề mục số 1, 2, 3, 4, 5... luôn in đậm để phân đoạn mạch lạc:
     **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**
     **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu**
     **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**
     **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống Hàng Ngày**
   - Phần nội dung phân tích chi tiết bên dưới giữ chữ bình thường, sáng sủa, thanh thoát.
`;

const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
];

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Parse body if needed
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const { messages = [], focusArea = 'all' } = body || {};
  const lastUserMsg = messages[messages.length - 1]?.content || '';

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (apiKey) {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
    dynamicInstruction += `\n\n[CHỈ DẪN QUAN TRỌNG VỀ ĐỘ SÂU & CHI TIẾT CỦA BÀI LUẬN GIẢI]:
- Câu hỏi của đạo hữu: "${lastUserMsg}".
- YÊU CẦU: BÀI PHÂN TÍCH PHẢI ĐẶC BIỆT CHI TIẾT, TOÀN DIỆN, ĐÀO SÂU TẬN GỐC RỄ, ĐẦY ĐỦ TỪ ĐIỂN CỐ KINH ĐIỂN ĐẾN PHÁP HÀNH TRÌ THỰC TẾ.
- BỐ CỤC BÀI GIẢNG BẮT BUỘC:
  - Mở đầu: **Nam Mô A Di Đà Phật.**
  - **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**
  - **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu (Liễu Phàm Tứ Huấn / Du Tịnh Ý Công)**
  - **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**
  - **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống Hàng Ngày**`;

    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    for (const modelName of CANDIDATE_MODELS) {
      try {
        const responseStream = await ai.models.generateContentStream({
          model: modelName,
          contents,
          config: {
            systemInstruction: dynamicInstruction,
            temperature: 0.65,
            topP: 0.95,
          },
        });

        for await (const chunk of responseStream) {
          if (chunk.text) {
            res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
          }
        }
        res.write('data: [DONE]\n\n');
        res.end();
        return;
      } catch {
        continue;
      }
    }
  }

  // Fallback if no API key or models failed: Stream rich tailored discourse
  const fallback = getTailoredDiscourse(lastUserMsg, focusArea);
  const words = fallback.split(' ');
  for (let i = 0; i < words.length; i += 6) {
    const slice = words.slice(i, i + 6).join(' ') + ' ';
    res.write(`data: ${JSON.stringify({ text: slice })}\n\n`);
  }
  res.write('data: [DONE]\n\n');
  res.end();
}
