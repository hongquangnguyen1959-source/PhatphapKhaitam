import { GoogleGenAI } from '@google/genai';
import { enforcePublicApiGuards, getSharedServerApiKey } from './config-key';
import { generateLocalLedgerReflection } from '../src/utils/localReflection';

export const config = {
  maxDuration: 60,
};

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

  if (!enforcePublicApiGuards(req, res, { bucket: 'ledger', maxPerMinute: 8, maxPerHour: 40 })) {
    return;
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

  const rawKeyPool = getSharedServerApiKey(clientApiKey);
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

  // Grounded local fallback based directly on built-in scriptures
  return res.status(200).json(
    generateLocalLedgerReflection({
      goodDeeds: goodDeeds || '',
      mentalFaults: mentalFaults || '',
      notes: notes || '',
    })
  );
}
