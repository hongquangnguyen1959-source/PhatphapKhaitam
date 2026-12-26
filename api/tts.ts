export const config = {
  maxDuration: 30,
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

export interface MaleTtsResult {
  audioUrl: string;
  format: 'audio/mp3';
  voice: string;
  sourceGender: 'male';
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 7000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeAzureNamMinh(text: string): Promise<MaleTtsResult | null> {
  const key = (process.env.AZURE_SPEECH_KEY || '').trim();
  const region = (process.env.AZURE_SPEECH_REGION || '').trim();
  if (!key || !region) return null;

  try {
    const ssml =
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN">` +
      `<voice name="vi-VN-NamMinhNeural">` +
      `<prosody rate="-4%" pitch="+0Hz">${escapeXml(text)}</prosody>` +
      `</voice></speak>`;

    const response = await fetchWithTimeout(
      `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': key,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
          'User-Agent': 'PhatphapKhaitam',
        },
        body: ssml,
      }
    );

    if (!response.ok) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0) return null;

    return {
      audioUrl: `data:audio/mp3;base64,${buffer.toString('base64')}`,
      format: 'audio/mp3',
      voice: 'vi-VN-NamMinhNeural',
      sourceGender: 'male',
    };
  } catch {
    return null;
  }
}

async function synthesizeGoogleCloudMale(text: string): Promise<MaleTtsResult | null> {
  const key = (process.env.GOOGLE_TTS_API_KEY || '').trim();
  if (!key) return null;

  const voiceCandidates = ['vi-VN-Neural2-D', 'vi-VN-Wavenet-D'];
  for (const voiceName of voiceCandidates) {
    try {
      const response = await fetchWithTimeout(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input: { text },
            voice: {
              languageCode: 'vi-VN',
              name: voiceName,
              ssmlGender: 'MALE',
            },
            audioConfig: {
              audioEncoding: 'MP3',
              speakingRate: 0.96,
              pitch: 0.0,
            },
          }),
        }
      );

      if (!response.ok) continue;
      const data = await response.json();
      if (data?.audioContent && typeof data.audioContent === 'string') {
        return {
          audioUrl: `data:audio/mp3;base64,${data.audioContent}`,
          format: 'audio/mp3',
          voice: voiceName,
          sourceGender: 'male',
        };
      }
    } catch {
      continue;
    }
  }

  return null;
}

async function synthesizeFptLeMinh(text: string): Promise<MaleTtsResult | null> {
  const key = (process.env.FPT_TTS_API_KEY || '').trim();
  if (!key) return null;

  try {
    const response = await fetchWithTimeout('https://api.fpt.ai/hmi/tts/v5', {
      method: 'POST',
      headers: {
        'api-key': key,
        voice: 'leminh',
        speed: '0',
        format: 'mp3',
      },
      body: text,
    });

    if (!response.ok) return null;
    const data = await response.json();
    const audioLink = data?.error === 0 && typeof data?.async === 'string' ? data.async : null;
    if (!audioLink) return null;

    for (let attempt = 0; attempt < 6; attempt++) {
      await new Promise((r) => setTimeout(r, 450));
      try {
        const audioRes = await fetchWithTimeout(audioLink, { method: 'GET' }, 4000);
        if (audioRes.ok) {
          const buf = Buffer.from(await audioRes.arrayBuffer());
          if (buf.length > 0) {
            return {
              audioUrl: `data:audio/mp3;base64,${buf.toString('base64')}`,
              format: 'audio/mp3',
              voice: 'fpt-leminh',
              sourceGender: 'male',
            };
          }
        }
      } catch {
        // Retry briefly
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Synthesizes strictly genuine Vietnamese MALE speech via official configured APIs.
 * Returns null if no official male TTS provider key is configured or available.
 */
export async function synthesizeOfficialMaleVoice(text: string): Promise<MaleTtsResult | null> {
  const cleanText = text
    .replace(/[#*`_>~]/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 800);

  if (!cleanText) return null;

  return (
    (await synthesizeAzureNamMinh(cleanText)) ||
    (await synthesizeGoogleCloudMale(cleanText)) ||
    (await synthesizeFptLeMinh(cleanText))
  );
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
  const minCheck = hitLimit(`tts:m:${ip}`, 12, 60_000);
  if (!minCheck.ok) {
    res.setHeader('Retry-After', String(minCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Bạn yêu cầu đọc quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
  }
  const hourCheck = hitLimit(`tts:h:${ip}`, 60, 3_600_000);
  if (!hourCheck.ok) {
    res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
    return res.status(429).json({
      error: 'Đã chạm giới hạn tạo giọng đọc tạm thời trong giờ này. Vui lòng thử lại sau.',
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

  try {
    const rawText = body?.text;
    if (!rawText || typeof rawText !== 'string') {
      return res.status(400).json({ error: 'Nội dung văn bản không hợp lệ.' });
    }
    const text = rawText.slice(0, 1000);

    const result = await synthesizeOfficialMaleVoice(text);
    if (result) {
      return res.status(200).json(result);
    }

    return res.status(200).json({
      audioUrl: null,
      noNativeMaleVoice: true,
      sourceGender: 'none',
      message:
        'Chưa cấu hình giọng nam TTS máy chủ (Azure / Google Cloud / FPT.AI). Ứng dụng không sử dụng giọng nữ chỉnh trầm.',
    });
  } catch (err: any) {
    return res.status(200).json({
      audioUrl: null,
      noNativeMaleVoice: true,
      sourceGender: 'none',
      message: err?.message || 'Không thể tạo giọng nam máy chủ lúc này.',
    });
  }
}
