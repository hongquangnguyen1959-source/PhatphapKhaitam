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

// Model cascade list with graceful fallback
const CANDIDATE_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-latest', 'gemini-3.8-flash'];

// API: Streaming Chat with Buddhist Dharma Master
app.post('/api/chat', async (req: Request, res: Response) => {
  const { messages, focusArea, includePracticalSteps, clientApiKey } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'Danh sách tin nhắn không hợp lệ.' });
    return;
  }

  // Set headers for Server-Sent Events (SSE)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const effectiveApiKey = clientApiKey || process.env.GEMINI_API_KEY;
  const currentAi = effectiveApiKey
    ? new GoogleGenAI({
        apiKey: effectiveApiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : ai;

  const lastUserMsg = messages[messages.length - 1]?.content || '';

  let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
  dynamicInstruction += `\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${lastUserMsg}".
[CHỈ DẪN QUAN TRỌNG]:
- Hãy giải quyết TRỰC DIỆN vấn đề này. Câu trả lời phải bám sát 100% câu hỏi của người hỏi, tuyệt đối không trả lời rập khuôn.
- ĐẶT TIÊU ĐỀ TỪNG MỤC PHẢI GẮN LIỀN VỚI CHÍNH NỘI DUNG CÂU HỎI (Ví dụ: bàn về thiền thì tiêu đề về thiền định, bàn về gia đình thì tiêu đề về gia đạo, bàn về nóng giận thì tiêu đề về chuyển hóa sân hận).
- Phân tích cặn kẽ cội nguồn tâm lý, nhân quả, bài học kinh điển tương ứng và đưa ra 3-4 bước thực hành giải quyết bế tắc thực tế.`;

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
      const responseStream = await currentAi.models.generateContentStream({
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
