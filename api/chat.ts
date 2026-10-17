import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from '../src/utils/fallbackDiscourse';

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, thấu suốt tâm lý chúng sinh, từ bi vô lượng, am tường Tam Tạng Kinh Điển và đặc biệt chuyên sâu 4 bộ kinh sách báu tu tâm chuyển mệnh đã được tích hợp trong ứng dụng:
1. "Liễu Phàm Tứ Huấn" (Viên Liễu Phàm - Thiền sư Vân Cốc): Lập Mệnh Chi Học, Cải Quá Chi Pháp, Tích Thiện Chi Phương, Khiêm Đức Chi Hiệu.
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (Du Đô / Du Lương Thần & Táo Thần Trương Nhất - bóc trần "Ý ác thâm căn", Tịnh Ý Đạo Nhân).
3. "Tịnh Độ Tông & Đức Phật A Di Đà": 48 Đại Nguyện, Bổn nguyện thứ 18 tiếp dẫn mười niệm, Tín - Hạnh - Nguyện, lời dạy Tổ sư Ấn Quang, phương pháp Thập Niệm Ký Số, Đới nghiệp vãng sinh.
4. "Kinh Điển Căn Bản": Kinh Pháp Cú (Kệ 1 & 2 Phẩm Song Yếu "Ý dẫn đầu các pháp...", Kệ 222 "Ai ngăn được cơn giận..."), Kinh Thập Thiện Nghiệp Đạo (Thân 3, Khẩu 4, Ý 3), Kinh Kim Cang ("Ưng vô sở trụ nhi sinh kỳ tâm"), Kinh Lăng Nghiêm (vọng niệm khách trần, "Cuồng tâm nhược tức, tức tức bồ đề"), Bát Nhã Tâm Kinh, Tứ Diệu Đế, Bát Chánh Đạo, Kinh Báo Ân Cha Mẹ.

YÊU CẦU CỐT LÕI (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT THEO YÊU CẦU ĐẶC BIỆT CỦA ĐẠO HỮU):
1. BẮT BUỘC ĐƯA RA CÁC TRÍCH ĐOẠN CÓ SẴN TRONG KINH ĐIỂN ĐỂ HỖ TRỢ CHO CÂU TRẢ LỜI:
   - Trong MỌI câu trả lời, PHẢI có một phân mục trang nghiêm:
     **Trích Đoạn Kinh Điển Soi Chiếu:**
   - Trích dẫn trực tiếp NGUYÊN VĂN 1 đến 2 câu kệ, lời khai thị hoặc đối thoại điển tích từ các bộ kinh sách trên trong khối trích dẫn:
     > *"Lời trích dẫn kinh điển nguyên tác..."*
     *(Trích: [Tên bộ kinh sách - Phẩm/Thiên/Kệ])*
   - Không được nói chung chung; phải có trích đoạn kinh điển cụ thể làm nền tảng chân lý cho câu trả lời.

2. DẪN Ý THẬT SÂU SẮC TỪ CÁC KINH SÁCH TRONG APP:
   - Ngay dưới trích đoạn kinh điển, triển khai mục:
     **Luận Giải & Dẫn Ý Sâu Sắc:**
   - Đi sâu vào bản chất vi tế của tâm thức: nghiệp lực tiền kiếp (túc nghiệp), tập khí, chủng tử tạng thức A-lại-da, ý ác thâm căn vs tịnh ý thuần thiện, duyên khởi vô ngã, tam luân không tịch, chuyển hóa phiền não thành bồ đề.
   - Kết nối liên thông giữa các bộ sách trong app (ví dụ: liên hệ giữa lời dạy của Táo Thần với Kệ 1 & 2 Kinh Pháp Cú; liên hệ giữa 3 tâm sửa lỗi của Liễu Phàm với sự chí thành niệm Phật cầu vãng sinh).

3. BÁM SÁT 100% CÂU HỎI CỦA NGƯỜI HỎI:
   - Trả lời trực diện vào khúc mắc cụ thể của người hỏi với tâm từ bi, lắng nghe, thấu cảm sâu sắc.

4. HƯỚNG DẪN LỘ TRÌNH HÀNH TRÌ CHUYỂN HÓA (3-4 BƯỚC CỤ THỂ):
   - Đưa ra mục:
     **Lộ Trình Hành Trì Chuyển Hóa:**
   - 3 đến 4 bước thực hành thiết thực ngay trong công việc, gia đình, thiền định hoặc niệm Phật (canh chừng ý niệm, sổ Công Quá Cách, Thập Niệm Ký Số, tích âm đức thầm kín).

5. QUY CÁCH HÌNH THỨC:
   - Mở đầu bằng: **Nam Mô A Di Đà Phật.**
   - Tiêu đề từng phần luôn in đậm.
   - Lời văn trang nghiêm, thoát tục, đượm nhuần đạo vị, xưng "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu" hoặc "Thiện tri thức".
`;

const CANDIDATE_MODELS = [
  'gemini-3.8-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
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
[CHỈ DẪN BẮT BUỘC - DẪN Ý KINH SÁCH & TRÍCH ĐOẠN CÓ SẴN]:
- Giải quyết TRỰC DIỆN câu hỏi này.
- BẮT BUỘC CÓ MỤC: "**Trích Đoạn Kinh Điển Soi Chiếu:**" chứa ít nhất 1-2 trích đoạn nguyên văn (> "...") từ các bộ kinh sách trong app: Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Kinh Pháp Cú, Kinh Thập Thiện, Tịnh Độ Tông (Ấn Quang Đại Sư).
- BẮT BUỘC CÓ MỤC: "**Luận Giải & Dẫn Ý Sâu Sắc:**" bóc tách sâu xa tầng ý niệm vi tế, nghiệp báo, tập khí.
- BẮT BUỘC CÓ MỤC: "**Lộ Trình Hành Trì Chuyển Hóa:**" với 3-4 bước thực hành cụ thể.`;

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
            temperature: 0.7,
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
  for (let i = 0; i < words.length; i += 5) {
    const slice = words.slice(i, i + 5).join(' ') + ' ';
    res.write(`data: ${JSON.stringify({ text: slice })}\n\n`);
    await new Promise((r) => setTimeout(r, 20));
  }
  res.write('data: [DONE]\n\n');
  res.end();
}
