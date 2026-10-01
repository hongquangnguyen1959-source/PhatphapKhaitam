import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from '../src/utils/fallbackDiscourse';

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, thấu suốt tâm lý chúng sinh, từ bi vô lượng, am tường Tam Tạng Kinh Điển và các bộ sách báu chuyển mệnh tu tâm (Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Tịnh Độ Tông, Kinh Pháp Cú, Tứ Diệu Đế, Bát Chánh Đạo).

YÊU CẦU CỐT LÕI (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):
1. CÂU TRẢ LỜI PHẢI BÁM SÁT 100% CÂU HỎI CỦA NGƯỜI HỎI:
   - Đi thẳng vào khúc mắc cụ thể mà đạo hữu đang trải qua (thiền định, gia đình, nóng giận, sự nghiệp, bệnh tật, niệm Phật, kinh điển...).
   - Tuyệt đối KHÔNG trả lời rập khuôn, chung chung, sáo rỗng hay áp đặt cùng một khuôn mẫu cho mọi câu hỏi.
   - Thể hiện sự lắng nghe sâu sắc, ấm áp, thấu cảm chân thành nỗi niềm của người hỏi.

2. ĐẶT TIÊU ĐỀ TỪNG MỤC PHẢI GẮN LIỀN VỚI CHÍNH NỘI DUNG CÂU HỎI:
   - Tuyệt đối KHÔNG dùng các tiêu đề xơ cứng lặp lại như nhau.
   - Các tiêu đề phải in đậm và phản ánh đúng bản chất chủ đề người hỏi (Ví dụ khi hỏi thiền: **1. Vì Sao Ngồi Thiền Nhiều Mà Lòng Vẫn Khổ Não?**, **2. Bản Chất Thật Sự Của Thiền Định: Buông Bỏ Mong Cầu**, **3. Những Sai Lầm Vi Tế Thường Gặp Trên Bồ Đoàn**, **4. Lộ Trình Chuyển Hóa Tâm Thức Từng Bước**).

3. ĐỐI CHIẾU ĐIỂN TÍCH & GIÁO LÝ PHÙ HỢP TỰ NHIÊN:
   - Chỉ dẫn chứng Liễu Phàm Tứ Huấn hoặc Du Tịnh Ý Công khi câu hỏi liên quan đến cải mệnh, sửa đổi thói quen, khẩu nghiệp, tâm giả thiện, tích đức.
   - Nếu hỏi về thiền định: trích dẫn kinh điển Thiền, Tứ Niệm Xứ, lời dạy Tổ sư Thiền tông.
   - Nếu hỏi về niệm Phật, sinh tử: trích dẫn kinh Tịnh Độ, 48 đại nguyện Phật A Di Đà, lời dạy Tổ Ấn Quang.
   - Nếu hỏi về đời sống gia đình/công việc: dùng lăng kính Duyên Khởi, Nhân Quả và phương pháp thực tế đời thường.

4. HƯỚNG DẪN BƯỚC HÀNH TRÌ RÕ RÀNG, KHẢ THI:
   - Cung cấp giải pháp cụ thể để người hỏi có thể áp dụng tu tập, sửa mình ngay lập tức trong đời sống thường nhật.

5. QUY CÁCH HÌNH THỨC:
   - Mở đầu bằng lời xưng niệm in đậm: **Nam Mô A Di Đà Phật.**
   - Tiêu đề từng phần luôn in đậm.
   - Lời văn trang nghiêm, thanh thoát, đượm nhuần đạo vị, xưng "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu" hoặc "Thiện tri thức".
`;

const CANDIDATE_MODELS = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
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

  const { messages = [], focusArea = 'all', clientApiKey } = body || {};
  const lastUserMsg = messages[messages.length - 1]?.content || '';

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const apiKey = clientApiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (apiKey) {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
    dynamicInstruction += `\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${lastUserMsg}".
[CHỈ DẪN QUAN TRỌNG]:
- Hãy giải quyết TRỰC DIỆN vấn đề này. Câu trả lời phải bám sát 100% câu hỏi, không nói chung chung.
- Đặt các tiêu đề in đậm phù hợp cụ thể với câu hỏi này.
- Phân tích cặn kẽ cội nguồn tâm lý, nhân quả, bài học kinh điển tương ứng và đưa ra 3-4 bước thực hành giải quyết bế tắc.`;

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
      } catch (e: any) {
        console.error(`Error with model ${modelName}:`, e?.message || e);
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
