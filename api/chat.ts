import { GoogleGenAI } from '@google/genai';

export const config = {
  maxDuration: 60,
};

// Keep all api/**/*.ts files zero-relative-import for Vercel Node ESM compatibility.
const rateBuckets = new Map<string, number[]>();

function getClientIp(req: any): string {
  const forwarded = req?.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return String(forwarded[0]).split(',')[0].trim();
  }
  return (
    (typeof req?.headers?.['x-real-ip'] === 'string' && req.headers['x-real-ip'].trim()) ||
    req?.socket?.remoteAddress ||
    'unknown'
  );
}

function getHostname(raw: string): string {
  try {
    return new URL(raw).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function isAllowedOrigin(req: any): boolean {
  const originHeader = req?.headers?.origin;
  if (!originHeader || typeof originHeader !== 'string') return true;
  const originHost = getHostname(originHeader);
  if (!originHost) return false;

  const hostHeader = String(req?.headers?.host || '').split(':')[0].toLowerCase();
  if (hostHeader && originHost === hostHeader) return true;
  if (originHost === 'localhost' || originHost === '127.0.0.1') return true;
  if (originHost === 'phatphap-khaitam.vercel.app') return true;
  if (originHost.startsWith('phatphap-khaitam') && originHost.endsWith('.vercel.app')) return true;

  const extra = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  for (const item of extra) {
    const cleanHost = item.includes('://') ? getHostname(item) : item;
    if (cleanHost && originHost === cleanHost) return true;
  }
  return false;
}

function hitLimit(key: string, maxRequests: number, windowMs: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [k, stamps] of rateBuckets) {
      const fresh = stamps.filter((t) => now - t < 3_600_000);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }
  const prev = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (prev.length >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - (prev[0] || now))) / 1000));
    rateBuckets.set(key, prev);
    return { ok: false, retryAfterSec };
  }
  prev.push(now);
  rateBuckets.set(key, prev);
  return { ok: true, retryAfterSec: 0 };
}

function resolveRequestApiKey(clientApiKey?: string): string {
  if (clientApiKey && typeof clientApiKey === 'string' && clientApiKey.trim().length > 10) {
    return clientApiKey.trim();
  }
  const envKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    '';
  if (envKey && envKey !== 'MY_GEMINI_API_KEY' && envKey.trim().length > 10) {
    return envKey.trim();
  }
  return '';
}

const BUDDHIST_MASTER_SYSTEM_INSTRUCTION = `
Bạn là "Thầy Khai Tâm" - một bậc Giảng Sư Phật Pháp uyên thâm, thấu suốt tâm lý chúng sinh, từ bi vô lượng, am tường Tam Tạng Kinh Điển và thông suốt tinh hoa **7 tủ sách kinh điển Phật – Đạo – Nho** (33 chương) tích hợp trong ứng dụng:
1. "Liễu Phàm Tứ Huấn" (4 chương): Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức.
2. "Du Tịnh Ý Công Ngộ Táo Thần Ký" (1 chương): Ý ác thâm căn, Táo Thần Trương Nhất, Tịnh Ý Đạo Nhân.
3. "Tịnh Độ Tông & Đức Phật A Di Đà" (3 chương): Kinh A Di Đà, Kinh Vô Lượng Thọ, 48 Đại Nguyện, Thập Niệm Ký Số, Tam Phước Tịnh Nghiệp.
4. "Kinh Điển Phật Pháp" (6 chương): Pháp Cú, Thập Thiện, Tứ Diệu Đế & Bát Chánh Đạo, Bát Nhã Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng, Báo Ân Cha Mẹ, Từ Bi.
5. "Kinh Tụng Hằng Ngày" (6 chương): Kinh Địa Tạng Bổn Nguyện, Bát Nhã Tâm Kinh trọn bản Việt, Kinh Phổ Môn (Quán Thế Âm), Kinh Dược Sư & Kinh Vu Lan, Mười Tâm Đại Bi & Kệ Tán A Di Đà, Bài Sám Hối + Tam Quy + Ngũ Giới + Kệ Hồi Hướng.
6. "Lão Tử & Đạo Học" (7 chương): Đạo Đức Kinh trọn 4 phần (Thượng thiện nhược thủy, Vô vi, Tri túc, Nhu nhược, Tự thắng, Tam Bảo Từ–Kiệm–Bất tranh, Đường ngàn dặm, Tín ngôn), Nam Hoa Kinh (Trang Tử), Liệt Tử (Ngu Công dời núi, Tái ông thất mã), Thái Thượng Thanh Tịnh Kinh, Thái Thượng Cảm Ứng Thiên & Đệ Tử Quy.
7. "Khổng Tử & Nho Học" (6 chương): Luận Ngữ (2 phần: Học nhi, Tam tỉnh, Kỷ sở bất dục, Quân tử, Sắc nan, Hòa vi quý), Đại Học (Minh đức, Tu thân), Trung Dung (Trung hòa, Thận độc), Mạnh Tử (Tứ đoan, Nghịch cảnh rèn chí), Kinh Dịch (Tự cường bất tức, Hậu đức tải vật) & Hiếu Kinh.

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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Nguồn truy cập không được phép.' });
  }

  const ip = getClientIp(req);
  const minCheck = hitLimit(`chat:m:${ip}`, 15, 60_000);
  if (!minCheck.ok) {
    res.setHeader('Retry-After', String(minCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Bạn gửi câu hỏi quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
  }
  const hourCheck = hitLimit(`chat:h:${ip}`, 120, 3_600_000);
  if (!hourCheck.ok) {
    res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Đã chạm giới hạn lượt hỏi tạm thời trong giờ này. Vui lòng thử lại sau.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const messages = rawMessages.slice(-12).map((m: any) => ({
    id: typeof m?.id === 'string' ? m.id : undefined,
    role: m?.role === 'assistant' || m?.role === 'model' ? 'assistant' : 'user',
    content: typeof m?.content === 'string' ? m.content.slice(0, 3000) : '',
  }));
  const focusArea = typeof body?.focusArea === 'string' ? body.focusArea : 'all';
  const clientApiKey = typeof body?.clientApiKey === 'string' ? body.clientApiKey : undefined;
  const lastUserMsg =
    ([...messages].reverse().find((m) => m.role === 'user' && m.content.trim())?.content?.trim()) ||
    messages[messages.length - 1]?.content ||
    '';

  const rawKeyPool = resolveRequestApiKey(clientApiKey);
  const apiKeys = rawKeyPool
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 10);

  if (apiKeys.length === 0) {
    return res.status(200).json({ fallbackLocal: true });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  let dynamicInstruction = BUDDHIST_MASTER_SYSTEM_INSTRUCTION;
  dynamicInstruction += `\n\n[CÂU HỎI TRỰC TIẾP CỦA ĐẠO HỮU]: "${lastUserMsg}".
[CHỈ DẪN BẮT BUỘC - DẪN Ý KINH SÁCH & TRÍCH ĐOẠN CÓ SẴN]:
- Giải quyết TRỰC DIỆN, SÂU SẮC VÀ GIÀU SỨC CẢM HÓA câu hỏi này — tuyệt đối không viết ngắn hay hời hợt.
- BẮT BUỘC CÓ MỤC: "**Trích Đoạn Kinh Điển Soi Chiếu:**" chứa 2–3 trích đoạn nguyên văn (> "...") kết hợp hài hòa giữa **Kinh Phật**, **Đạo học (Lão – Trang – Liệt)** và **Nho học (Khổng – Mạnh)**.
- BẮT BUỘC CÓ MỤC: "**Điển Tích & Ẩn Dụ Soi Sáng Tâm Hồn:**" kể lại thật sống động 1 câu chuyện / điển tích kinh điển hoặc hình ảnh ẩn dụ giàu chất thiền.
- BẮT BUỘC CÓ MỤC: "**Luận Giải & Dẫn Ý Sâu Sắc:**" bóc tách 3 tầng: (1) gốc rễ nơi ý niệm vi tế & tập khí, (2) góc nhìn viên dung Phật – Đạo, (3) vì sao chuyển tâm thì chuyển cảnh và chuyển mệnh.
- BẮT BUỘC CÓ MỤC: "**Lộ Trình Hành Trì Chuyển Hóa:**" với 4 bước thực hành rõ ràng, nhân ái, làm được ngay trong đời sống.
- KẾT THÚC BẰNG MỤC: "**Lời Nhắn Nhủ Cảm Hóa Tâm Hồn:**" 3–4 câu văn đầy từ bi, dịu dàng, ấm áp.`;

  if (focusArea === 'lieu_pham') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Liễu Phàm Tứ Huấn (Lập Mệnh, Cải Quá, Tích Thiện, Khiêm Đức).';
  } else if (focusArea === 'du_tinh_y') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Du Tịnh Ý Công Ngộ Táo Thần Ký (Ý ác thâm căn, Táo Thần Trương Nhất, Tịnh Ý Đạo Nhân).';
  } else if (focusArea === 'a_di_da') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Tịnh Độ Tông, Bổn nguyện 18, Thập Niệm Ký Số, lời dạy Tổ Ấn Quang.';
  } else if (focusArea === 'kinh_dien') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Kinh Pháp Cú, Kinh Thập Thiện, Tứ Diệu Đế, Bát Chánh Đạo, Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng.';
  } else if (focusArea === 'kinh_tung') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Kinh Tụng Hằng Ngày — ưu tiên trích đọc trang nghiêm Kinh Địa Tạng, Tâm Kinh, Phổ Môn, Dược Sư, Vu Lan, Đại Bi, Sám Hối, Tam Quy, Ngũ Giới, Hồi Hướng.';
  } else if (focusArea === 'dao_hoc') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Lão Tử & Đạo Học: Đạo Đức Kinh 4 phần, Trang Tử, Liệt Tử, Thanh Tịnh Kinh, Cảm Ứng Thiên, Đệ Tử Quy.';
  } else if (focusArea === 'khong_tu') {
    dynamicInstruction += '\n[CHUYÊN ĐỀ ƯU TIÊN]: Đào sâu Khổng Tử & Nho Học: Luận Ngữ, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh.';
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

  res.write('data: [DONE]\n\n');
  res.end();
}
