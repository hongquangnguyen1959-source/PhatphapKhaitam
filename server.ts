import express, { Request, Response } from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from './src/utils/fallbackDiscourse';
import { generateLocalLedgerReflection } from './src/utils/localReflection';
import { enforcePublicApiGuards, getSharedServerApiKey } from './api/config-key';
import { synthesizeOfficialMaleVoice } from './api/tts';
import liveTokenHandler from './api/ai/live-token';
import speakingTurnHandler from './api/ai/speaking-turn';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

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

// Model cascade list with graceful fallback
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
      continue;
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

// API: Check or set shared server API key
app.get('/api/config-key', (_req: Request, res: Response) => {
  const activeKey = getSharedServerApiKey();
  res.json({ hasServerKey: Boolean(activeKey), ready: true });
});

app.post('/api/config-key', (_req: Request, res: Response) => {
  res.status(403).json({
    error:
      'Chức năng cập nhật khóa máy chủ qua HTTP đã bị khóa để bảo mật. Vui lòng cấu hình GEMINI_API_KEY qua biến môi trường.',
  });
});

// API: Streaming Chat with Buddhist Dharma Master
app.post('/api/chat', async (req: Request, res: Response) => {
  if (!enforcePublicApiGuards(req, res, { bucket: 'chat', maxPerMinute: 15, maxPerHour: 120 })) {
    return;
  }
  const { messages, focusArea, clientApiKey } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Danh sách tin nhắn không hợp lệ.' });
    return;
  }

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  const lastUserMsg =
    [...messages].reverse().find((m: any) => m?.role === 'user' && m?.content?.trim())?.content?.trim() ||
    messages[messages.length - 1]?.content ||
    '';

  const rawKeyPool = getSharedServerApiKey(clientApiKey);
  const apiKeys = rawKeyPool
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 10);

  let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
  dynamicInstruction += `\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${lastUserMsg}".
[CHỈ DẪN BẮT BUỘC - DẪN Ý KINH SÁCH & TRÍCH ĐOẠN CÓ SẴN]:
- Giải quyết TRỰC DIỆN câu hỏi này.
- BẮT BUỘC CÓ MỤC: "**Trích Đoạn Kinh Điển Soi Chiếu:**" chứa ít nhất 1-2 trích đoạn nguyên văn (> "...") từ các bộ kinh sách trong app: Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Kinh Pháp Cú, Kinh Thập Thiện, Tịnh Độ Tông (Ấn Quang Đại Sư).
- BẮT BUỘC CÓ MỤC: "**Luận Giải & Dẫn Ý Sâu Sắc:**" bóc tách sâu xa tầng ý niệm vi tế, nghiệp báo, tập khí.
- BẮT BUỘC CÓ MỤC: "**Lộ Trình Hành Trì Chuyển Hóa:**" với 3-4 bước thực hành cụ thể.`;

  if (focusArea === 'lieu_pham') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Liễu Phàm Tứ Huấn (Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức). Trích dẫn lời Vân Cốc Thiền Sư hoặc Liễu Phàm.';
  } else if (focusArea === 'du_tinh_y') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Du Tịnh Ý Công Ngộ Táo Thần Ký (Ý ác thâm căn, Táo Thần Trương Nhất, Tịnh Ý Đạo Nhân). Trích dẫn lời Táo Thần.';
  } else if (focusArea === 'a_di_da') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Tịnh Độ Tông, Bổn nguyện 18, Thập Niệm Ký Số, lời dạy Tổ Ấn Quang.';
  } else if (focusArea === 'kinh_dien') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Kinh Pháp Cú (Kệ 1, 2, 222), Kinh Thập Thiện Nghiệp Đạo, Tứ Diệu Đế, Bát Chánh Đạo.';
  }

  const contents = buildSanitizedContents(messages, lastUserMsg);
  let streamedSuccessfully = false;

  for (const apiKey of apiKeys) {
    const currentAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    for (const modelName of CANDIDATE_MODELS) {
      let emittedChars = 0;
      try {
        const responseStream = await currentAi.models.generateContentStream({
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
          streamedSuccessfully = true;
          break;
        }
      } catch {
        if (emittedChars > 100) {
          streamedSuccessfully = true;
          break;
        }
        continue;
      }
    }
    if (streamedSuccessfully) break;
  }

  if (!streamedSuccessfully) {
    const fallbackDiscourse = getTailoredDiscourse(lastUserMsg, focusArea, messages);
    res.write(`data: ${JSON.stringify({ text: fallbackDiscourse, smoothStream: true })}\n\n`);
  }

  res.write('data: [DONE]\n\n');
  res.end();
});

// API: Reflect Ledger (Công Quá Cách - Phân tích sổ tâm niệm)
app.post('/api/reflect-ledger', async (req: Request, res: Response) => {
  if (!enforcePublicApiGuards(req, res, { bucket: 'ledger', maxPerMinute: 8, maxPerHour: 40 })) {
    return;
  }
  const { goodDeeds, mentalFaults, notes, clientApiKey } = req.body;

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

  const rawKeyPool = getSharedServerApiKey(clientApiKey);
  const apiKeys = rawKeyPool
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 10);

  for (const apiKey of apiKeys) {
    const currentAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    for (const modelName of CANDIDATE_MODELS) {
      try {
        const response = await currentAi.models.generateContent({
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
  }

  // Grounded local fallback based directly on built-in scriptures
  res.json(
    generateLocalLedgerReflection({
      goodDeeds: goodDeeds || '',
      mentalFaults: mentalFaults || '',
      notes: notes || '',
    })
  );
});

// API: Synthesize Genuine Vietnamese Male Voice via official configured providers only
// (never falls back to female TTS or unauthenticated/DRM-protected endpoints)
app.post('/api/tts', async (req: Request, res: Response) => {
  if (!enforcePublicApiGuards(req, res, { bucket: 'tts', maxPerMinute: 12, maxPerHour: 60 })) {
    return;
  }
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Nội dung văn bản không hợp lệ.' });
      return;
    }

    const result = await synthesizeOfficialMaleVoice(text.slice(0, 1000));
    if (result) {
      res.json(result);
      return;
    }

    res.status(200).json({
      audioUrl: null,
      noNativeMaleVoice: true,
      sourceGender: 'none',
      message:
        'Chưa cấu hình giọng nam TTS máy chủ (Azure / Google Cloud / FPT.AI). Ứng dụng không sử dụng giọng nữ chỉnh trầm.',
    });
  } catch (err: any) {
    console.error('Server TTS Error:', err);
    res.status(200).json({
      audioUrl: null,
      noNativeMaleVoice: true,
      sourceGender: 'none',
      message: err?.message || 'Không thể tạo giọng nam máy chủ lúc này.',
    });
  }
});

// API: Gemini Live ephemeral token & HTTP speaking-turn (ported from Chinesestudy)
app.post('/api/ai/live-token', (req: Request, res: Response) => {
  void liveTokenHandler(req, res);
});

app.post('/api/ai/speaking-turn', (req: Request, res: Response) => {
  void speakingTurnHandler(req, res);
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
