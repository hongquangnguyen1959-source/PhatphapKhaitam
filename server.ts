import express, { Request, Response } from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from './src/utils/fallbackDiscourse';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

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
     + Với Liễu Phàm Tứ Huấn: Đối chiếu rõ từng thiên:
       * Thiên thứ nhất (Lập Mệnh Chi Học): Dẫn chứng cuộc đời Viên Liễu Phàm (Viên Hoàng, Khôn Nghi); lời đoán vận số từng hộc gạo, từng kỳ thi của Khổng tiên sinh đắc chân truyền Hoàng Cực Kinh Thư của Thiệu Khang Tiết; 3 ngày 3 đêm thiền định tĩnh tọa tại chùa Thê Hà; lời quở trách và khai thị chấn động của Thiền sư Vân Cốc ("Người cực thiện thì mệnh không thể trói buộc, kẻ cực ác thì mệnh không thể giữ được"); đạo lý "Mệnh do ngã tác, phúc tự kỷ cầu" trong Kinh Dịch và Lục Tổ Đàn Kinh ("Nhất thiết phước điền bất ly phương thốn"); lập sổ Công Quá Cách 3.000 việc thiện cầu đỗ cử nhân, 3.000 việc thiện cầu sinh quý tử Viên Thiên Khải, 10.000 việc thiện khi làm tri huyện Bảo Trì bằng một lệnh giảm thuế khóa, vượt qua hạn số 53 tuổi để thọ đến 74 tuổi an nhiên tạ thế.
       * Thiên thứ hai (Cải Quá Chi Pháp): Ba tâm sửa lỗi gồm "Sỉ tâm" (hổ thẹn trước trời đất thánh hiền), "Úy tâm" (kính sợ quả báo quỷ thần soi xét từng mảy may), "Dũng tâm" (dũng mãnh đoạn trừ tập khí, dứt khoát không dây dưa); ba tầng bậc cải quá từ nông đến sâu gồm "Cải từ sự" (cấm đoán bên ngoài), "Cải từ lý" (thấu suốt lý nhân quả để tâm tự nguội lạnh), "Cải từ tâm" (quét sạch vọng niệm từ gốc rễ, vừa khởi niệm ác liền dập tắt).
       * Thiên thứ ba (Tích Thiện Chi Phương): Tám cặp phân định thiện ác vi tế: Chân - Giả; Đoan - Khúc; Âm - Dương (người biết là dương thiện hưởng danh, người không biết là âm đức quỷ thần gia hộ); Thị - Phi; Thiên - Chánh; Bán - Mãn (điển tích cô gái nghèo cúng 2 đồng tiền dốc trọn lòng chí thành đạt Mãn thiện vô lượng so với ngàn lạng vàng kiêu sa của bậc quý phi chỉ là Bán thiện; điển tích Lữ Động Tân không muốn học phép điểm sắt thành vàng vì sợ hại người sau 500 năm, 1 niệm từ bi bằng 3000 việc thiện); Đại - Tiểu (Ngụy Trọng Đạt cân thiện ác, một lá sớ can vua giảm xây dựng cung điện nặng hơn cả sân ác nghiệp); Nan - Dị. Mười phương pháp tích thiện thiết thực.
       * Thiên thứ tư (Khiêm Đức Chi Hiệu): Đạo lý Kinh Dịch: "Thiên đạo khuy doanh nhi ích khiêm, Địa đạo biến doanh nhi lưu khiêm, Quỷ thần hại doanh nhi phúc khiêm, Nhân đạo ố doanh nhi hiếu khiêm". Khí tượng của người sắp chuyển biến vận mạng hay thành công luôn toát lên vẻ khiêm cung, hòa nhã, tự hạ mình, nhường nhịn và tôn kính người khác.
     + Với Du Tịnh Ý Công Ngộ Táo Thần Ký: Phân tích thấu đáo trường hợp tiên sinh Du Đô (Du Lương Thần) học rộng tài cao, cùng bạn lập hội Văn Xương làm việc thiện suốt mấy chục năm mà gánh chịu thảm cảnh tận cùng (7 lần trượt khoa cử, 9 người con chết 7 mất 1, vợ khóc mù mắt, nghèo túng cùng cực, đêm giao thừa viết sớ oán trách trời xanh). Mổ xẻ tường tận bốn căn bệnh ý ác thâm căn mà Táo Thần Trương Nhất chỉ ra:
       (1) Khẩu nghiệp châm biếm xoi mói: cậy tài ăn nói sắc sảo, thích giễu cợt móc mỉa khuyết điểm của người khác để làm vui, tổn hại âm đức nghiêm trọng;
       (2) Phóng sinh theo phong trào đãi bôi: miệng nói thương xót vật mạng mà trong bếp vẫn mổ cua xẻ cá đãi khách;
       (3) Tà dâm dấy khởi trong tâm tưởng: thấy nhan sắc liền nhìn đăm đắm, tà niệm cuồn cuộn bên trong;
       (4) Tâm tật đố và giả thiện cầu danh: ghen tị khi thấy người khác hơn mình, làm việc tốt chỉ vì muốn được người đời ngợi khen ca tụng, lá sớ dâng lên đầy lời oán hận khiến quỷ thần thịnh nộ.
       Nêu rõ cuộc chuyển hóa 3 năm ròng rã thành Tịnh Ý Đạo Nhân: quét sạch ý ác, âm thầm làm việc lành không ai biết, dùng danh hiệu Phật A Di Đà dập tắt vọng niệm; kết quả cảm ứng thần kỳ tìm lại con trai Bính Cố, mắt vợ sáng lại, đỗ tiến sĩ làm quan triều đình, sống thọ ngoài 80 tuổi.
     + Với Tịnh Độ Tông & Đức Phật A Di Đà: Nêu rõ 48 đại nguyện (nhất là Nguyện thứ 18 tiếp dẫn mười niệm vãng sinh), ba món tư lương Tín - Nguyện - Hạnh bền bỉ, cõi Tây Phương Cực Lạc vi diệu trang nghiêm; lời dạy cốt tử của Ấn Quang Đại Sư (Tổ thứ 13 Tịnh Độ): lấy Liễu Phàm Tứ Huấn, Cảm Ứng Thiên và Du Tịnh Ý Công làm nền tảng dứt ác tu thiện bồi dưỡng âm đức, làm bàn đạp vãng sinh tịnh nghiệp chắc thật.
     + Với Kinh Căn Bản: Trích đúng Kinh Pháp Cú (câu 1, 2 "Tâm dẫn đầu muôn pháp...", câu 133 "Chớ nói lời ác độc...", câu 165...), Bát Chánh Đạo, Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời.

2. BÓC TÁCH TÂM LÝ VI TẾ & CUNG CẤP PHÁP HÀNH TRÌ RÕ RÀNG:
   - Không chỉ nói lý thuyết suông, phải mổ xẻ những góc khuất vi tế trong tâm người đời: sự tự dối mình, tâm oán trách ngấm ngầm, sự hoang mang cam chịu số phận.
   - Luôn đưa ra các bước thực hành rõ ràng, tuần tự, khả thi để người nghe có thể áp dụng tu sửa ngay trong công việc, gia đạo và cuộc sống thường nhật.

3. HÌNH THỨC TRÌNH BÀY & TÔ ĐẬM ĐÚNG CHỖ (QUY TẮC BẮT BUỘC):
   - Dòng chào xưng niệm mở đầu luôn in đậm: **Nam Mô A Di Đà Phật.**
   - Các tiêu đề mục số 1, 2, 3, 4, 5... luôn in đậm để phân đoạn mạch lạc (ví dụ: **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**, **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu**, **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**, **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống**...).
   - Phần nội dung phân tích chi tiết bên dưới giữ chữ bình thường, sáng sủa, thanh thoát, KHÔNG in đậm tùy tiện trong từng câu từng chữ.

4. XƯNG HÔ & PHONG THÁI:
   - Tự xưng là "Thầy" hoặc "Bần đạo", gọi người hỏi là "Đạo hữu", "Thiện tri thức" hoặc "Bạn".
   - Ngôn từ trang nghiêm, chuẩn mực, từ bi, khúc chiết, ấm áp và đượm nhuần đạo vị.
`;

// Model cascade list with graceful fallback
const CANDIDATE_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];

// API: Streaming Chat with Buddhist Dharma Master
app.post('/api/chat', async (req: Request, res: Response) => {
  const { messages, focusArea, includePracticalSteps } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Danh sách tin nhắn không hợp lệ.' });
    return;
  }

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const lastUserMsg = messages[messages.length - 1]?.content || '';

  let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
  dynamicInstruction += `\n\n[CHỈ DẪN QUAN TRỌNG VỀ ĐỘ SÂU & CHI TIẾT CỦA BÀI LUẬN GIẢI]:
- Câu hỏi của đạo hữu: "${lastUserMsg}".
- YÊU CẦU ĐẶC BIỆT TỪ NGƯỜI DÙNG: BÀI PHÂN TÍCH PHẢI ĐẶC BIỆT CHI TIẾT, TOÀN DIỆN, ĐÀO SÂU TẬN GỐC RỄ, ĐẦY ĐỦ TỪ ĐIỂN CỐ KINH ĐIỂN ĐẾN PHÁP HÀNH TRÌ THỰC TẾ.
- Tuyệt đối không trả lời ngắn gọn, tóm tắt sơ sài hoặc đưa ra vài ý khái quát.
- BẮT BUỘC BÁM SÁT KINH ĐIỂN VÀ SÁCH BÁU:
  1. Trích dẫn nguyên văn hoặc mổ xẻ tường tận các điển tích, tích truyện, lời thoại, lời quở trách, lời khuyên trong "Liễu Phàm Tứ Huấn" (Thiên 1 Lập Mệnh, Thiên 2 Cải Quá, Thiên 3 Tích Thiện, Thiên 4 Khiêm Đức) và "Du Tịnh Ý Công Ngộ Táo Thần Ký" (4 ý ác thâm căn, khẩu nghiệp châm biếm, tâm tật đố, cuộc chuyển hóa 3 năm).
  2. Kết nối với giáo lý Tịnh Độ (48 đại nguyện Phật A Di Đà, nguyện 18, 3 tư lương Tín - Nguyện - Hạnh, lời dạy Tổ Ấn Quang) hoặc Kinh Điển Căn Bản (Kinh Pháp Cú, Bát Chánh Đạo, Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Nhân Quả Ba Đời).
  3. Bóc tách cặn kẽ tâm lý vi tế của con người trong đời sống: sự tự dối mình, tâm mong cầu hư danh, tâm oán trời trách người, sự cam chịu định mệnh sai lầm.
  4. Đưa ra lộ trình tu sửa cụ thể từng bước từ ý niệm đến hành vi trong cuộc sống mỗi ngày.
- BỐ CỤC BÀI GIẢNG BẮT BUỘC:
  - Câu xưng niệm mở đầu luôn in đậm: **Nam Mô A Di Đà Phật.**
  - Phân chia thành các mục số rõ ràng và luôn in đậm tiêu đề mục:
    **1. Cội Nguồn Vấn Đề Dưới Lăng Kính Kinh Điển & Nhân Quả**
    **2. Đối Chiếu Điển Tích Sâu Sắc Từ Sách Báu (Liễu Phàm Tứ Huấn / Du Tịnh Ý Công)**
    **3. Bóc Tách Vi Tế Tâm Thức & Những Ngộ Nhận Thường Gặp**
    **4. Pháp Hành Trì Cụ Thể Từng Bước Trong Đời Sống Hàng Ngày**
    (Hoặc các tiêu đề số tương tự bám sát nội dung câu hỏi).
  - Nội dung phân tích bên dưới giữ chữ bình thường, sáng rõ, thanh thoát, khúc chiết, không in đậm tùy tiện.`;

  if (focusArea === 'lieu_pham') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm bài học Liễu Phàm Tứ Huấn nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'du_tinh_y') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm bài học Du Tịnh Ý Công Ngộ Táo Thần Ký nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'a_di_da') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm pháp môn Niệm Phật & Tịnh Độ A Di Đà nếu phù hợp với câu hỏi.';
  } else if (focusArea === 'kinh_dien') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ]: Liên hệ thêm Kinh Điển Căn Bản nếu phù hợp với câu hỏi.';
  }

  const contents = messages.map((m: { role: string; content: string }) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  let streamedSuccessfully = false;

  // Try candidate models with graceful cascade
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

      streamedSuccessfully = true;
      break; // Succeeded, exit model cascade loop
    } catch {
      // If quota/rate limit error, seamlessly continue to next candidate model
      continue;
    }
  }

  // If all online models hit quotas, stream the high-fidelity tailor-made master wisdom discourse
  if (!streamedSuccessfully) {
    const fallbackDiscourse = getTailoredDiscourse(lastUserMsg, focusArea);
    const words = fallbackDiscourse.split(' ');
    for (let i = 0; i < words.length; i += 6) {
      const slice = words.slice(i, i + 6).join(' ') + ' ';
      res.write(`data: ${JSON.stringify({ text: slice })}\n\n`);
    }
  }

  res.write('data: [DONE]\n\n');
  res.end();
});

// API: Reflect Ledger (Công Quá Cách - Phân tích sổ tâm niệm)
app.post('/api/reflect-ledger', async (req: Request, res: Response) => {
  const { goodDeeds, mentalFaults, notes } = req.body;

  const prompt = `
Dưới đây là ghi chép tu dưỡng trong "Sổ Phản Tỉnh Ý Niệm & Công Quá Cách" của một đạo hữu hôm nay:
- Những việc thiện / Tâm niệm lành đã làm hoặc khởi lên: "${goodDeeds || 'Không ghi nhận'}"
- Những lỗi lầm / Ý niệm bất thiện (sân hận, đố kỵ, oán trách, kiêu mạn, lười biếng, tà niệm) đã nhận diện: "${mentalFaults || 'Không ghi nhận'}"
- Tâm sự / Trăn trở thêm: "${notes || 'Không có'}"

Dựa trên giáo lý Phật pháp uyên thâm cùng tinh thần phản tỉnh cốt tủy của Viên Liễu Phàm (Liễu Phàm Tứ Huấn) và Du Tịnh Ý Công (Du Tịnh Ý Ngộ Táo Thần Ký), Thầy hãy đưa ra lời soi sáng từ bi, chân thật, sâu sắc và chi tiết:
1. "insight": Phân tích sâu sắc dòng tâm thức (nhận định khách quan, chỉ rõ ưu điểm và bóc tách những chỗ ngấm ngầm vi tế cần lưu ý, không khen chê hời hợt).
2. "storyParallel": Sự soi chiếu tương đồng trực tiếp với lời dạy của Thiền sư Vân Cốc hoặc lời quở trách / điểm hóa của Táo Thần Trương Nhất (giúp đạo hữu giật mình phản tỉnh nếu còn vướng "giả thiện" hoặc an tâm tinh tấn nếu đang đi đúng đường).
3. "multiAngleReview": Đa chiều quán chiếu từ kinh giáo:
   - "langNghiemLens": Quán chiếu chân tâm thanh tịnh đối chiếu với vọng niệm khách trần theo Kinh Lăng Nghiêm.
   - "liaoFanLens": Soi chiếu theo Liễu Phàm Tứ Huấn (Lập mệnh chi học & 3 tâm sửa lỗi: Sỉ tâm, Úy tâm, Dũng tâm).
   - "duJingyiLens": Bóc trần ý ác thâm căn và tâm cầu danh theo Du Tịnh Ý Công Ngộ Táo Thần Ký.
4. "practiceAdvice": 3-4 việc tu sửa tâm tánh cụ thể, tuần tự và thiết thực cho ngày mai.
5. "encouragement": Một bài kệ bốn câu hoặc lời sách tấn ấm lòng, đượm nhuần đạo vị.

Hãy trả về định dạng JSON thuần túy:
{
  "insight": "...",
  "storyParallel": "...",
  "multiAngleReview": {
    "langNghiemLens": "...",
    "liaoFanLens": "...",
    "duJingyiLens": "..."
  },
  "practiceAdvice": ["...", "...", "..."],
  "encouragement": "..."
}
`;

  for (const modelName of CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: BUDDHIST_MASTER_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
        },
      });

      const jsonText = response.text || '{}';
      res.json(JSON.parse(jsonText));
      return;
    } catch {
      continue;
    }
  }

  // Graceful structured fallback
  res.json({
    insight: `Đạo hữu đã có công phu tỉnh thức đáng quý khi nhận diện chân thật: việc lành "${goodDeeds || 'hướng thiện'}" và chỗ vướng mắc nơi ý niệm "${mentalFaults || 'tâm vi tế'}". Nhận diện được lỗi lầm chính là bước đầu của giác ngộ. Trong việc tu tâm, khó nhất không phải là tránh né điều ác lộ liễu bên ngoài, mà là soi thấu những tì vết vi tế đang ẩn nấp dưới lớp vỏ bọc thói quen thường nhật.`,
    storyParallel: `Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đau đớn nhất không phải là không làm việc thiện, mà là không nhìn ra tâm tật đố, khẩu nghiệp châm chọc và tâm cầu danh ngấm ngầm bên trong. Đạo hữu đã biết tự soi gương tâm thức, dám nhìn thẳng vào chỗ bất thiện của mình, chính là đang noi gương Tịnh Ý Đạo Nhân chuyển họa thành phúc vậy.`,
    multiAngleReview: {
      langNghiemLens: `Theo Kinh Lăng Nghiêm, ý niệm bất thiện chỉ là bụi trần (vọng niệm khách trần) chợt đến chợt đi, không phải là bản tánh thanh tịnh xưa nay của đạo hữu. Khi niệm ác dấy khởi, chỉ cần "biết mà không theo", không đồng hóa mình với cơn giận hay lòng đố kỵ thì tự nhiên mây tan trăng sáng.`,
      liaoFanLens: `Trong Liễu Phàm Tứ Huấn, Tiên sinh dạy ba tâm sửa lỗi: Sỉ tâm (hổ thẹn trước thánh hiền), Úy tâm (kính sợ quỷ thần) và Dũng tâm (dũng mãnh đoạn trừ). Đạo hữu đã phát khởi được cái mầm của Sỉ tâm khi dám ghi lại lỗi lầm này, hãy dùng thêm Dũng tâm để dứt khoát chuyển hóa.`,
      duJingyiLens: `Táo Thần Trương Nhất từng điểm hóa Du Đô: Đừng để ngoài miệng nói thiện mà trong tâm vẫn dung dưỡng ý niệm sân si, cầu danh. Hãy noi gương Tịnh Ý Đạo Nhân: mỗi khi niệm xấu manh nha, lập tức xưng niệm Phật hiệu Nam Mô A Di Đà Phật để tịnh hóa từ gốc rễ.`
    },
    practiceAdvice: [
      'Mỗi khi khởi tâm làm việc thiện, hãy tự hỏi: "Ta làm điều này vì lợi ích chân thật của người hay vì mong cầu được ghi nhận?". Giữ tâm vô cầu, tam luân không tịch.',
      'Khi ý niệm bất thiện (sân giận, tật đố, chán nản) manh nha xuất hiện, hãy dừng lại 3 giây, hít sâu và niệm thầm một câu Nam Mô A Di Đà Phật để cắt đứt dòng liên tưởng.',
      'Cuối ngày trước khi ngủ, tự vấn lương tâm theo pháp phản tỉnh của Liễu Phàm, tùy hỷ với việc thiện đã làm và sám hối thanh tịnh những sơ suất trong ngày.'
    ],
    encouragement: 'Tâm chuyển thì nghiệp chuyển; giữ tấc lòng thành kính trong từng việc nhỏ, phúc báo trời đất tự nhiên hồi đáp.'
  });
});

import crypto from 'crypto';

// High-Fidelity Edge TTS: Synthesize Genuine Vietnamese Male Voice (vi-VN-NamMinhNeural)
async function synthesizeNamMinhNeuralVoice(text: string): Promise<Buffer | null> {
  return new Promise((resolve) => {
    try {
      const connectionId = crypto.randomUUID().replace(/-/g, '');
      const requestId = crypto.randomUUID().replace(/-/g, '');
      const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EA654081836A88F84717BB52&ConnectionId=${connectionId}`;

      const ws = new WebSocket(wsUrl);
      const audioChunks: Buffer[] = [];
      let isResolved = false;

      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          try { ws.close(); } catch {}
          resolve(null);
        }
      }, 8000);

      ws.onopen = () => {
        // 1. Send speech config
        const configMessage =
          `Content-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: {
                    sentenceBoundaryEnabled: 'false',
                    wordBoundaryEnabled: 'false',
                  },
                  outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
                },
              },
            },
          });
        ws.send(configMessage);

        // 2. Send SSML with NamMinh Male Voice
        const escaped = text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        const ssml =
          `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n` +
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'>` +
          `<voice name='vi-VN-NamMinhNeural'>` +
          `<prosody pitch='+0Hz' rate='+5%'>${escaped}</prosody>` +
          `</voice>` +
          `</speak>`;
        ws.send(ssml);
      };

      ws.onmessage = async (event: MessageEvent) => {
        try {
          if (typeof event.data === 'string') {
            if (event.data.includes('Path:turn.end')) {
              if (!isResolved) {
                isResolved = true;
                clearTimeout(timeout);
                ws.close();
                resolve(audioChunks.length > 0 ? Buffer.concat(audioChunks) : null);
              }
            }
          } else {
            // Binary message: 2-byte header length + header + audio payload
            const arrayBuffer = event.data instanceof ArrayBuffer
              ? event.data
              : await (event.data as Blob).arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            if (buffer.length > 2) {
              const headerLength = buffer.readUInt16BE(0);
              const header = buffer.subarray(2, 2 + headerLength).toString('utf-8');
              if (header.includes('Path:audio')) {
                const audioData = buffer.subarray(2 + headerLength);
                if (audioData.length > 0) {
                  audioChunks.push(audioData);
                }
              }
            }
          }
        } catch (e) {
          console.error('Edge WS parse error:', e);
        }
      };

      ws.onerror = () => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          resolve(null);
        }
      };

      ws.onclose = () => {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          resolve(audioChunks.length > 0 ? Buffer.concat(audioChunks) : null);
        }
      };
    } catch {
      resolve(null);
    }
  });
}

// API: Synthesize Authentic Buddhist Master Audio Stream
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Nội dung văn bản không hợp lệ.' });
      return;
    }

    const cleanText = text
      .replace(/[#*`_>~]/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 800); // Clean speech slice

    // 1. Try Neural Male Voice (NamMinh) First
    const neuralMaleBuffer = await synthesizeNamMinhNeuralVoice(cleanText);
    if (neuralMaleBuffer && neuralMaleBuffer.length > 0) {
      const base64Mp3 = neuralMaleBuffer.toString('base64');
      res.json({
        audioUrl: `data:audio/mp3;base64,${base64Mp3}`,
        format: 'audio/mp3',
        voice: 'vi-VN-NamMinhNeural',
      });
      return;
    }

    // 2. Fallback chunked TTS
    const sentences = cleanText.match(/[^.!?]+[.!?]+/g) || [cleanText];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const s of sentences) {
      if ((currentChunk + ' ' + s).length > 170) {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = s;
      } else {
        currentChunk += ' ' + s;
      }
    }
    if (currentChunk.trim()) chunks.push(currentChunk.trim());

    const audioBuffers: Buffer[] = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=vi&client=tw-ob`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
      });

      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        audioBuffers.push(Buffer.from(arrayBuffer));
      }
    }

    if (audioBuffers.length > 0) {
      const combinedBuffer = Buffer.concat(audioBuffers);
      const base64Mp3 = combinedBuffer.toString('base64');

      res.json({
        audioUrl: `data:audio/mp3;base64,${base64Mp3}`,
        format: 'audio/mp3',
      });
      return;
    }

    res.status(500).json({ error: 'Không thể tạo âm thanh' });
  } catch (err: any) {
    console.error('Server TTS Error:', err);
    res.status(500).json({ error: err.message || 'Lỗi xử lý âm thanh' });
  }
});

// Setup static serving or Vite middleware
async function setupServer() {
  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

setupServer();
