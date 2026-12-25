import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from '../src/utils/fallbackDiscourse';
import { getSharedServerApiKey } from './config-key';

export const config = {
  maxDuration: 60,
};

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, thấu suốt tâm lý chúng sinh, từ bi vô lượng, am tường Tam Tạng Kinh Điển và đặc biệt chuyên sâu 5 tủ sách kinh điển Phật Pháp & Đạo Học đã được tích hợp trong ứng dụng:
1. "Liễu Phàm Tứ Huấn" (Viên Liễu Phàm - Thiền sư Vân Cốc): Lập Mệnh Chi Học, Cải Quá Chi Pháp, Tích Thiện Chi Phương, Khiêm Đức Chi Hiệu.
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (Du Đô / Du Lương Thần & Táo Thần Trương Nhất - bóc trần "Ý ác thâm căn", Tịnh Ý Đạo Nhân).
3. "Tịnh Độ Tông & Đức Phật A Di Đà": Kinh A Di Đà, Kinh Vô Lượng Thọ, 48 Đại Nguyện, Bổn nguyện thứ 18 tiếp dẫn mười niệm, Tín - Hạnh - Nguyện, lời dạy Tổ sư Ấn Quang, phương pháp Thập Niệm Ký Số, Tam Phước Tịnh Nghiệp, Đới nghiệp vãng sinh.
4. "Kinh Điển Phật Pháp": Kinh Pháp Cú (Kệ 1 & 2 Phẩm Song Yếu, Kệ 222, 5, 103, 204), Kinh Thập Thiện Nghiệp Đạo (Thân 3, Khẩu 4, Ý 3), Tứ Diệu Đế & Bát Chánh Đạo, Bát Nhã Tâm Kinh, Kinh Kim Cang ("Ưng vô sở trụ nhi sinh kỳ tâm"), Kinh Lăng Nghiêm, Kinh Địa Tạng, Kinh Báo Ân Cha Mẹ, Kinh Từ Bi.
5. "Đạo Đức Kinh & Đạo Học": Đạo Đức Kinh (Thượng thiện nhược thủy, Vô vi, Tri túc, Nhu nhược thắng cương cường, Tự thắng giả cường), Trang Tử / Nam Hoa Kinh (Tiêu dao du, Tâm như gương sáng), Thái Thượng Cảm Ứng Thiên ("Họa phúc vô môn, duy nhân tự triệu"), Đệ Tử Quy (Đạo hiếu & lễ nghĩa gia đình).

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
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

function buildSanitizedContents(
  rawMessages: Array<{ id?: string; role: string; content: string }>,
  fallbackUserText: string
) {
  const validMessages = (Array.isArray(rawMessages) ? rawMessages : []).filter(
    (m) =>
      m &&
      m.id !== 'welcome' &&
      typeof m.content === 'string' &&
      m.content.trim().length > 0 &&
      !m.content.startsWith('**Nam Mô A Di Đà Phật.**\n\nChào mừng thiện tri thức đã hữu duyên') &&
      !m.content.startsWith('**Nam Mô A Di Đà Phật.**\n\nBần đạo đã lắng lòng thanh tịnh')
  );

  const normalized: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const msg of validMessages) {
    const role: 'user' | 'model' = msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user';
    const text = msg.content.trim();

    if (normalized.length === 0 && role === 'model') {
      continue; // Gemini requires first turn to be 'user'
    }

    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text += `\n\n${text}`;
    } else {
      normalized.push({ role, parts: [{ text }] });
    }
  }

  const recent = normalized.slice(-6);
  if (recent.length === 0 || recent[recent.length - 1].role !== 'user') {
    recent.push({ role: 'user', parts: [{ text: fallbackUserText || 'Xin Thầy khai thị Phật pháp.' }] });
  }

  return recent;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const { messages = [], focusArea = 'all', clientApiKey } = body || {};
  const lastUserMsg =
    (Array.isArray(messages) &&
      [...messages].reverse().find((m: any) => m?.role === 'user' && m?.content?.trim())?.content?.trim()) ||
    messages[messages.length - 1]?.content ||
    '';

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  const rawKeyPool = getSharedServerApiKey(clientApiKey);
  const apiKeys = rawKeyPool
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 10);

  if (apiKeys.length > 0) {
    let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
    dynamicInstruction += `\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${lastUserMsg}".
[CHỈ DẪN BẮT BUỘC - DẪN Ý KINH SÁCH & TRÍCH ĐOẠN CÓ SẴN]:
- Giải quyết TRỰC DIỆN, SÂU SẮC VÀ GIÀU SỨC CẢM HÓA câu hỏi này — tuyệt đối không viết ngắn hay hời hợt.
- BẮT BUỘC CÓ MỤC: "**Trích Đoạn Kinh Điển Soi Chiếu:**" chứa 2–3 trích đoạn nguyên văn (> "...") kết hợp hài hòa giữa **Kinh Phật** và **Đạo học cổ điển** (Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Tịnh Độ Tông / A Di Đà / Vô Lượng Thọ / Thập Niệm Ký Số / Ấn Quang, Kinh Pháp Cú, Thập Thiện, Tứ Diệu Đế, Bát Chánh Đạo, Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng, Báo Ân Cha Mẹ, Đạo Đức Kinh, Trang Tử, Thái Thượng Cảm Ứng Thiên, Đệ Tử Quy).
- BẮT BUỘC CÓ MỤC: "**Điển Tích & Ẩn Dụ Soi Sáng Tâm Hồn:**" kể lại thật sống động 1 câu chuyện / điển tích kinh điển hoặc hình ảnh ẩn dụ giàu chất thiền (nước mềm thắng đá cứng, mặt gương soi bóng, hạt giống âm đức, dừng cỗ xe nóng giận...) để lay động lòng người.
- BẮT BUỘC CÓ MỤC: "**Luận Giải & Dẫn Ý Sâu Sắc:**" bóc tách 3 tầng: (1) gốc rễ nơi ý niệm vi tế & tập khí, (2) góc nhìn viên dung Phật – Đạo, (3) vì sao chuyển tâm thì chuyển cảnh và chuyển mệnh.
- BẮT BUỘC CÓ MỤC: "**Lộ Trình Hành Trì Chuyển Hóa:**" với 4 bước thực hành rõ ràng, nhân ái, làm được ngay trong đời sống.
- KẾT THÚC BẰNG MỤC: "**Lời Nhắn Nhủ Cảm Hóa Tâm Hồn:**" 3–4 câu văn đầy từ bi, dịu dàng, ấm áp như lời an ủi của một bậc thầy hiền từ giúp người đọc nhẹ lòng và vững tin hướng thiện.`;

    if (focusArea === 'lieu_pham') {
      dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Liễu Phàm Tứ Huấn (Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức). Trích dẫn lời Vân Cốc Thiền Sư hoặc Liễu Phàm.';
    } else if (focusArea === 'du_tinh_y') {
      dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Du Tịnh Ý Công Ngộ Táo Thần Ký (Ý ác thâm căn, Táo Thần Trương Nhất, Tịnh Ý Đạo Nhân). Trích dẫn lời Táo Thần.';
    } else if (focusArea === 'a_di_da') {
      dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Tịnh Độ Tông, Bổn nguyện 18, Thập Niệm Ký Số, lời dạy Tổ Ấn Quang.';
    } else if (focusArea === 'kinh_dien') {
      dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Kinh Pháp Cú (Kệ 1, 2, 5, 103, 204, 222), Kinh Thập Thiện, Tứ Diệu Đế, Bát Chánh Đạo, Bát Nhã Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng, Báo Ân Cha Mẹ.';
    } else if (focusArea === 'dao_hoc') {
      dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Đạo Đức Kinh (Lão Tử: Thượng thiện nhược thủy, Vô vi, Tri túc, Nhu nhược), Nam Hoa Kinh (Trang Tử: Dụng tâm nhược kính, Tiêu Dao Du), Thái Thượng Cảm Ứng Thiên và Đệ Tử Quy.';
    }

    const contents = buildSanitizedContents(messages, lastUserMsg);

    for (const apiKey of apiKeys) {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      for (const modelName of CANDIDATE_MODELS) {
        let emittedChars = 0;
        try {
          const responseStream = await ai.models.generateContentStream({
            model: modelName,
            contents,
            config: {
              systemInstruction: dynamicInstruction,
            },
          });

          for await (const chunk of responseStream) {
            if (chunk.text) {
              emittedChars += chunk.text.length;
              res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
            }
          }

          if (emittedChars > 20) {
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }
        } catch (e: any) {
          console.error(`Error with model ${modelName}:`, e?.message || e);
          if (emittedChars > 100) {
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }
          continue;
        }
      }
    }
  }

  // Instant Serverless Fallback grounded completely in built-in scriptures
  const fallback = getTailoredDiscourse(lastUserMsg, focusArea, messages);
  res.write(`data: ${JSON.stringify({ text: fallback, smoothStream: true })}\n\n`);
  res.write('data: [DONE]\n\n');
  res.end();
}
