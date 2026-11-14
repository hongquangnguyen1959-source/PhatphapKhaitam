import { GoogleGenAI } from '@google/genai';
import { getSharedServerApiKey } from './config-key';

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

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const { goodDeeds, mentalFaults, notes, clientApiKey } = body || {};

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

  // Graceful structured fallback
  return res.status(200).json({
    insight: `Đạo hữu đã có công phu tỉnh thức đáng quý khi nhận diện chân thật: việc lành "${goodDeeds || 'hướng thiện'}" và chỗ vướng mắc nơi ý niệm "${mentalFaults || 'tâm vi tế'}". Nhận diện được lỗi lầm chính là bước đầu của giác ngộ. Trong việc tu tâm, khó nhất không phải là tránh né điều ác lộ liễu bên ngoài, mà là soi thấu những tì vết vi tế đang ẩn nấp dưới lớp vỏ bọc thói quen thường nhật.`,
    storyParallel: `Xưa kia Du Tịnh Ý Công gặp Táo Thần, điều đau đớn nhất không phải là không làm việc thiện, mà là không nhìn ra tâm tật đố, khẩu nghiệp châm chọc và tâm cầu danh ngấm ngầm bên trong. Đạo hữu đã biết tự soi gương tâm thức, dám nhìn thẳng vào chỗ bất thiện của mình, chính là đang noi gương Tịnh Ý Đạo Nhân chuyển họa thành phúc vậy.`,
    multiAngleReview: {
      langNghiemLens: `Theo Kinh Lăng Nghiêm, ý niệm bất thiện chỉ là bụi trần (vọng niệm khách trần) chợt đến chợt đi, không phải là bản tánh thanh tịnh xưa nay của đạo hữu. Khi niệm ác dấy khởi, chỉ cần "biết mà không theo", không đồng hóa mình với cơn giận hay lòng đố kỵ thì tự nhiên mây tan trăng sáng.`,
      liaoFanLens: `Trong Liễu Phàm Tứ Huấn, Tiên sinh dạy ba tâm sửa lỗi: Sỉ tâm (hổ thẹn trước thánh hiền), Úy tâm (kính sợ quỷ thần) và Dũng tâm (dũng mãnh đoạn trừ). Đạo hữu đã phát khởi được cái mầm của Sỉ tâm khi dám ghi lại lỗi lầm này, hãy dùng thêm Dũng tâm để dứt khoát chuyển hóa.`,
      duJingyiLens: `Táo Thần Trương Nhất từng điểm hóa Du Đô: Đừng để ngoài miệng nói thiện mà trong tâm vẫn dung dưỡng ý niệm sân si, cầu danh. Hãy noi gương Tịnh Ý Đạo Nhân: mỗi khi niệm xấu manh nha, lập tức xưng niệm Phật hiệu Nam Mô A Di Đà Phật để tịnh hóa từ gốc rễ.`,
    },
    practiceAdvice: [
      'Mỗi khi khởi tâm làm việc thiện, hãy tự hỏi: "Ta làm điều này vì lợi ích chân thật của người hay vì mong cầu được ghi nhận?". Giữ tâm vô cầu, tam luân không tịch.',
      'Khi ý niệm bất thiện (sân giận, tật đố, chán nản) manh nha xuất hiện, hãy dừng lại 3 giây, hít sâu và niệm thầm một câu Nam Mô A Di Đà Phật để cắt đứt dòng liên tưởng.',
      'Cuối ngày trước khi ngủ, tự vấn lương tâm theo pháp phản tỉnh của Liễu Phàm, tùy hỷ với việc thiện đã làm và sám hối thanh tịnh những sơ suất trong ngày.',
    ],
    encouragement:
      'Tâm chuyển thì nghiệp chuyển; giữ tấc lòng thành kính trong từng việc nhỏ, phúc báo trời đất tự nhiên hồi đáp.',
  });
}
