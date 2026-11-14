import express, { Request, Response } from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getTailoredDiscourse } from './src/utils/fallbackDiscourse';
import { getSharedServerApiKey, saveSharedServerApiKey } from './api/config-key';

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

app.post('/api/config-key', (req: Request, res: Response) => {
  const { apiKey = '' } = req.body || {};
  saveSharedServerApiKey(apiKey);
  const activeKey = getSharedServerApiKey();
  res.json({ success: true, hasServerKey: Boolean(activeKey) });
});

// API: Streaming Chat with Buddhist Dharma Master
app.post('/api/chat', async (req: Request, res: Response) => {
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
    const fallbackDiscourse = getTailoredDiscourse(lastUserMsg, focusArea);
    res.write(`data: ${JSON.stringify({ text: fallbackDiscourse, smoothStream: true })}\n\n`);
  }

  res.write('data: [DONE]\n\n');
  res.end();
});

// API: Reflect Ledger (Công Quá Cách - Phân tích sổ tâm niệm)
app.post('/api/reflect-ledger', async (req: Request, res: Response) => {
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
