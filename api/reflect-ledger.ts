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

const CANDIDATE_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Nguồn truy cập không được phép.' });
  }

  const ip = getClientIp(req);
  const minCheck = hitLimit(`ledger:m:${ip}`, 8, 60_000);
  if (!minCheck.ok) {
    res.setHeader('Retry-After', String(minCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Bạn gửi yêu cầu quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
  }
  const hourCheck = hitLimit(`ledger:h:${ip}`, 40, 3_600_000);
  if (!hourCheck.ok) {
    res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Đã chạm giới hạn phân tích tạm thời trong giờ này. Vui lòng thử lại sau.',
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

  const rawBody = body || {};
  const goodDeeds =
    typeof rawBody.goodDeeds === 'string' ? rawBody.goodDeeds.slice(0, 2000) : '';
  const mentalFaults =
    typeof rawBody.mentalFaults === 'string' ? rawBody.mentalFaults.slice(0, 2000) : '';
  const notes = typeof rawBody.notes === 'string' ? rawBody.notes.slice(0, 2000) : '';
  const clientApiKey =
    typeof rawBody.clientApiKey === 'string' ? rawBody.clientApiKey : undefined;

  const rawKeyPool = resolveRequestApiKey(clientApiKey);
  const apiKeys = rawKeyPool
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 10);

  if (apiKeys.length > 0) {
    const prompt = `
Dưới đây là ghi chép tu dưỡng trong "Sổ Phản Tỉnh Ý Niệm & Công Quá Cách" của một đạo hữu hôm nay:
- Những việc thiện / Tâm niệm lành đã làm hoặc khởi lên: "${goodDeeds || 'Không ghi nhận'}"
- Những lỗi lầm / Ý niệm bất thiện (sân hận, đố kỵ, oán trách, kiêu mạn, lười biếng, tà niệm) đã nhận diện: "${mentalFaults || 'Không ghi nhận'}"
- Tâm sự / Trăn trở thêm: "${notes || 'Không có'}"

Dựa trên giáo lý Phật pháp uyên thâm cùng tinh thần phản tỉnh cốt tủy của Viên Liễu Phàm (Liễu Phàm Tứ Huấn) và Du Tịnh Ý Công (Du Tịnh Ý Ngộ Táo Thần Ký), Thầy hãy đưa ra lời soi sáng từ bi, chân thật, sâu sắc và chi tiết:
1. "insight": Phân tích sâu sắc dòng tâm thức (nhận định khách quan, chỉ rõ ưu điểm và bóc tách những chỗ ngấm ngầm vi tế cần lưu ý, không khen chê hời hợt).
2. "storyParallel": Sự soi chiếu tương đồng trực tiếp với lời dạy của Thiền sư Vân Cốc hoặc lời quở trách / điểm hóa của Táo Thần Trương Nhất.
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

    for (const apiKey of apiKeys) {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      for (const modelName of CANDIDATE_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
            },
          });

          const jsonText = response.text || '{}';
          return res.status(200).json(JSON.parse(jsonText));
        } catch {
          continue;
        }
      }
    }
  }

  // Client MindfulnessLedger handles fallbackLocal cleanly with built-in scripture-grounded reflection
  return res.status(200).json({ fallbackLocal: true });
}
