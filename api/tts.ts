import { enforcePublicApiGuards } from './config-key';

export const config = {
  maxDuration: 30,
};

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

    // FPT.AI prepares the MP3 asynchronously; poll briefly until ready.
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
 * Never falls back to female TTS or unauthenticated/DRM-protected endpoints.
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

  if (!enforcePublicApiGuards(req, res, { bucket: 'tts', maxPerMinute: 12, maxPerHour: 60 })) {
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
