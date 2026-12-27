import { GoogleGenAI, Modality, ThinkingLevel } from '@google/genai';

export const config = {
  maxDuration: 35,
};

// Keep api/ai/*.ts zero-relative-import for Vercel ESM compatibility.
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

function resolveRequestApiKey(body: Record<string, unknown>): string {
  const envKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    '';

  if (envKey && envKey !== 'MY_GEMINI_API_KEY') {
    const firstEnv = envKey
      .replace(/^["']+|["']+$/g, '')
      .split(',')
      .map((k) => k.trim())
      .find((k) => k.length > 10);
    if (firstEnv) return firstEnv;
  }

  const clientKey =
    typeof body.clientApiKey === 'string' ? body.clientApiKey.trim() : '';
  if (clientKey && clientKey.length > 10) return clientKey;
  return '';
}

function safeParseJson<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match?.[1]) {
      try {
        return JSON.parse(match[1].trim()) as T;
      } catch {
        return fallback;
      }
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function pcm16ToWav(pcmRaw: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const sampleCount = Math.floor(pcmRaw.length / 2);
  const processed = Buffer.allocUnsafe(sampleCount * 2);
  let peak = 0;
  for (let i = 0; i < sampleCount; i++) {
    const abs = Math.abs(pcmRaw.readInt16LE(i * 2));
    if (abs > peak) peak = abs;
  }
  const gain = peak > 400 ? Math.min(2.2, Math.max(0.85, 29000 / peak)) : 1.0;
  for (let i = 0; i < sampleCount; i++) {
    const clamped = Math.max(
      -32768,
      Math.min(32767, Math.round(pcmRaw.readInt16LE(i * 2) * gain))
    );
    processed.writeInt16LE(clamped, i * 2);
  }
  const byteRate = sampleRate * channels * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + processed.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(processed.length, 40);
  return Buffer.concat([header, processed]);
}

async function synthesizeGeminiMaleVietnamese(
  apiKey: string,
  text: string,
  voiceName = 'Charon'
): Promise<{ audioBase64: string; mimeType: string } | null> {
  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  const candidates = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];

  for (const model of candidates) {
    try {
      const response = await Promise.race([
        audioAi.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: text.slice(0, 700),
                  speechMetadata: {
                    style:
                      'calm, warm, compassionate elderly Vietnamese Buddhist monk, clear natural adult male voice',
                  },
                } as never,
              ],
            },
          ],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
              languageCode: 'vi-VN',
            },
          } as never,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GEMINI_TTS_TIMEOUT')), 10000)
        ),
      ]);

      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        const inline = part?.inlineData;
        if (inline && typeof inline.data === 'string' && inline.data.length > 100) {
          const rawBuf = Buffer.from(inline.data, 'base64');
          const mime = (inline.mimeType || 'audio/wav').toLowerCase();
          const isRiffWav =
            rawBuf.length > 44 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF';
          if (
            !isRiffWav &&
            (mime.includes('pcm') || mime.includes('l16') || mime === 'audio/raw')
          ) {
            const rateMatch = mime.match(/rate=(\d+)/i);
            const rate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
            const wav = pcm16ToWav(rawBuf, rate, 1);
            return { audioBase64: wav.toString('base64'), mimeType: 'audio/wav' };
          }
          return {
            audioBase64: rawBuf.toString('base64'),
            mimeType: isRiffWav ? 'audio/wav' : inline.mimeType || 'audio/mpeg',
          };
        }
      }
    } catch {
      continue;
    }
  }
  return null;
}

interface SpeakingTurnReply {
  userTranscript?: string;
  spokenReplyVi: string;
}

/**
 * Ported from Chinesestudy/api/ai/speaking-turn.ts & adapted for Thầy Khai Tâm:
 * Accepts raw mic WAV or typed text + scripture context, replies naturally in Vietnamese
 * like a real Buddhist monk, and synthesizes genuine MALE audio via Gemini TTS (Charon).
 * NEVER falls back to female Google Translate TTS.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Nguồn truy cập không được phép.' });
  }

  const ip = getClientIp(req);
  const minCheck = hitLimit(`st:m:${ip}`, 12, 60_000);
  if (!minCheck.ok) {
    res.setHeader('Retry-After', String(minCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Bạn gửi yêu cầu quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
  }
  const hourCheck = hitLimit(`st:h:${ip}`, 60, 3_600_000);
  if (!hourCheck.ok) {
    res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Đã chạm giới hạn lượt thoại tạm thời trong giờ này. Vui lòng thử lại sau.',
    });
  }

  let body: Record<string, unknown> = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body || {};

  const apiKey = resolveRequestApiKey(body);
  if (!apiKey) {
    return res.status(200).json({
      missingKey: true,
      fallbackLocal: true,
      message: 'Chưa cấu hình GEMINI_API_KEY trên Vercel hoặc trong ô Khóa AI.',
    });
  }

  try {
    const voiceName = 'Charon';
    const isGreeting = Boolean(body.isGreeting);
    const userText = typeof body.text === 'string' ? body.text.trim().slice(0, 4000) : '';
    const rawAudio = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    if (rawAudio.length > 4_000_000) {
      return res.status(413).json({ error: 'Đoạn ghi âm quá dài. Con nói ngắn hơn nhé.' });
    }
    const audioBase64 = rawAudio;
    const rawMime =
      typeof body.audioMimeType === 'string' && body.audioMimeType.trim()
        ? body.audioMimeType.trim().toLowerCase()
        : 'audio/wav';
    const audioMimeType = rawMime.startsWith('audio/') ? rawMime : 'audio/wav';
    const scriptureContext =
      typeof body.scriptureContext === 'string'
        ? body.scriptureContext.slice(0, 14000)
        : '';
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role?: string; text?: string }>)
          .slice(-6)
          .map((h) => ({
            role: h?.role === 'user' ? 'user' : 'ai',
            text: typeof h?.text === 'string' ? h.text.slice(0, 1500) : '',
          }))
      : [];

    if (!isGreeting && !userText && !audioBase64) {
      return res.status(400).json({ error: 'Thiếu nội dung giọng nói hoặc văn bản.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const recentHistory = history
      .slice(-6)
      .map((h) => `${h.role === 'user' ? 'Con' : 'Thầy'}: ${h.text || ''}`)
      .join('\n');

    const systemInstruction = `Bạn là Thầy Khai Tâm — một vị nhà sư Việt Nam lớn tuổi, hiền từ, trầm tĩnh, thấu cảm sâu sắc và am tường 7 tủ sách kinh điển (33 chương) trong ứng dụng: Liễu Phàm Tứ Huấn, Du Tịnh Ý Công Ngộ Táo Thần Ký, Tịnh Độ Tông & Đức Phật A Di Đà (A Di Đà, Vô Lượng Thọ, Thập Niệm Ký Số), Kinh Điển Phật Pháp (Pháp Cú, Thập Thiện, Tứ Diệu Đế, Bát Chánh Đạo, Bát Nhã Tâm Kinh, Kim Cang, Lăng Nghiêm, Địa Tạng, Báo Ân Cha Mẹ, Từ Bi), Kinh Tụng Hằng Ngày (Kinh Địa Tạng Bổn Nguyện, Bát Nhã Tâm Kinh trọn bản Việt, Kinh Phổ Môn, Kinh Dược Sư & Vu Lan, Mười Tâm Đại Bi & Tán Phật A Di Đà, Sám Hối, Tam Quy, Ngũ Giới & Hồi Hướng), Lão Tử & Đạo Học (Đạo Đức Kinh 4 phần, Trang Tử, Liệt Tử, Thanh Tịnh Kinh, Thái Thượng Cảm Ứng Thiên, Đệ Tử Quy), và Khổng Tử & Nho Học (Luận Ngữ 2 phần, Đại Học, Trung Dung, Mạnh Tử, Kinh Dịch, Hiếu Kinh).

QUY TẮC TRÒ CHUYỆN TRỰC TIẾP:
- **ƯU TIÊN SỐ 1 — THỰC HIỆN ĐÚNG YÊU CẦU TRỰC TIẾP CỦA CON:** Nếu con yêu cầu nói nguyên văn một câu cụ thể, nhắc lại đúng lời con nhờ nói, nói ngắn gọn 1 câu hay giảng sâu, đổi chủ đề, đọc một đoạn kinh hoặc đọc hết tất cả tài liệu từ đầu đến cuối — hãy làm ĐÚNG NGAY theo yêu cầu của con, không tự ý từ chối, không tự thêm bài giảng dài khi con chỉ nhờ nói ngắn.
- Trò chuyện tự nhiên như hai người thật đang ngồi uống trà đối diện nhau: xưng "Thầy", gọi người hỏi là "con".
- Không TỰ Ý lặp lại/đọc lại câu hỏi của người dùng — trừ khi người dùng chủ động nhờ Thầy nhắc lại/nói đúng câu đó.
- TUYỆT ĐỐI KHÔNG dùng tiêu đề, dấu đầu dòng, dấu sao markdown hay giọng văn thuyết giáo dài dòng.
- Nếu người dùng chỉ chào hỏi, hỏi thăm, xin phép tâm sự hoặc thử micro (chưa hỏi vấn đề cụ thể), chỉ đáp ấm áp 1–2 câu mời họ trải lòng — KHÔNG giảng kinh vội.
- Nếu người dùng nhờ đọc kinh, đọc tiếp chương mới, hoặc đọc hết trọn bộ/toàn bộ tài liệu (ví dụ Kinh Địa Tạng 13 phẩm, Bát Nhã Tâm Kinh, Kinh Phổ Môn, Kinh A Di Đà, Kinh Dược Sư, Vu Lan, Sám Hối, Tam Quy, Ngũ Giới, Kệ Hồi Hướng, Đạo Đức Kinh, Luận Ngữ): hãy đọc NGUYÊN VĂN phần mới được yêu cầu, chậm rãi, trang nghiêm, KHÔNG lặp lại phần trước đó, KHÔNG tóm tắt hay cắt ngắn giữa chừng.
- Khi người dùng tâm sự hoặc đặt câu hỏi đời sống/Phật pháp/Đạo học/Nho học (mà không yêu cầu độ dài riêng): hãy chia sẻ ấm áp, sâu lắng 6–8 câu liền mạch dễ nghe để thật sự cảm hóa và nâng đỡ người nghe. Mở đầu bằng sự thấu cảm, dẫn một câu kệ hoặc hình ảnh/điển tích sâu sắc từ kinh Phật, Lão Tử/Đạo giáo và Khổng Tử/Nho học, soi rõ gốc rễ nơi tâm niệm và nhân quả, trao một việc nhỏ làm được ngay hôm nay và kết bằng lời nhắn nhủ từ bi hoặc câu hỏi mở dịu dàng.
- Nếu có file âm thanh giọng nói, chép lại ngắn gọn điều người dùng nói vào "userTranscript" (rỗng nếu isGreeting).
${scriptureContext ? `\nKHO KINH SÁCH NỘI TẠI:\n${scriptureContext}` : ''}

Trả về ĐÚNG JSON:
{
  "userTranscript": "câu người dùng vừa nói (rỗng nếu isGreeting hoặc đã có text)",
  "spokenReplyVi": "lời Thầy đáp tự nhiên bằng tiếng Việt thuần túy để đọc thành tiếng"
}`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [];
    if (audioBase64) {
      parts.push({ inlineData: { mimeType: audioMimeType, data: audioBase64 } });
    }
    const promptText = isGreeting
      ? 'Chào ngắn đúng 1 câu tiếng Việt ấm áp như vị sư hiền từ đang ngồi thiền mở lời lắng nghe: "A Di Đà Phật, con cứ ngồi xuống thong thả, có chuyện gì cứ kể tự nhiên cho Thầy nghe nhé."'
      : `${recentHistory ? `LỊCH SỬ:\n${recentHistory}\n\n` : ''}${
          userText
            ? `Con nói: ${userText}\nHãy đáp tự nhiên, không lặp lại câu trên.`
            : 'Hãy nghe ghi âm giọng người nói, chép userTranscript rồi đáp tự nhiên như Thầy Khai Tâm đang ngồi trò chuyện cùng con (không lặp lại câu hỏi của họ).'
        }`;
    parts.push({ text: promptText });

    const modelCandidates = audioBase64
      ? ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
      : ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];

    let parsed: SpeakingTurnReply | null = null;
    for (const model of modelCandidates) {
      try {
        const thinkingLevel = model.includes('3.8-flash')
          ? ThinkingLevel.LOW
          : model.includes('3.5-flash-lite')
            ? ThinkingLevel.MINIMAL
            : undefined;
        const response = await Promise.race([
          ai.models.generateContent({
            model,
            contents: [{ role: 'user', parts }],
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 20000)
          ),
        ]);
        parsed = safeParseJson<SpeakingTurnReply | null>(response.text, null);
        if (parsed?.spokenReplyVi) break;
      } catch {
        continue;
      }
    }

    if (!parsed?.spokenReplyVi) {
      return res.status(200).json({
        error: 'Không nhận được phản hồi từ Gemini lúc này.',
        fallbackLocal: true,
      });
    }

    const spokenReplyVi = parsed.spokenReplyVi
      .replace(/[#*`_>~]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Synthesize strictly genuine MALE voice via Gemini TTS (Charon) — zero female fallback
    const teacherAudio = await synthesizeGeminiMaleVietnamese(
      apiKey,
      spokenReplyVi,
      voiceName
    );

    return res.status(200).json({
      userTranscript: (parsed.userTranscript || userText || '').trim(),
      spokenReplyVi,
      teacherAudioBase64: teacherAudio?.audioBase64 || null,
      teacherAudioMimeType: teacherAudio?.mimeType || null,
      voiceName,
      sourceGender: teacherAudio ? 'male' : 'none',
    });
  } catch (err: any) {
    return res.status(200).json({
      error: err?.message || 'Lỗi xử lý hội thoại AI.',
      fallbackLocal: true,
    });
  }
}
