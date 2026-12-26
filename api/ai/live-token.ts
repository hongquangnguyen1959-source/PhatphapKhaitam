import { GoogleGenAI } from '@google/genai';

export const config = {
  maxDuration: 15,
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

function resolveRequestApiKey(body: Record<string, unknown>): { key: string; isUserKey: boolean } {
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
    if (firstEnv) return { key: firstEnv, isUserKey: false };
  }

  const clientKey =
    typeof body.clientApiKey === 'string' ? body.clientApiKey.trim() : '';
  if (clientKey && clientKey.length > 10) return { key: clientKey, isUserKey: true };
  return { key: '', isUserKey: false };
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('401')
  ) {
    return {
      status: 401,
      message: 'Khóa Gemini API chưa hợp lệ. Vui lòng kiểm tra lại GEMINI_API_KEY.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Đã chạm giới hạn lượt gọi AI tạm thời. Vui lòng thử lại sau giây lát.',
    };
  }
  return {
    status: 500,
    message: raw || 'Không thể kết nối Gemini Live lúc này.',
  };
}

/**
 * Mints a short-lived single-use ephemeral token for direct browser-to-Gemini Live WebSocket,
 * enabling low-latency full-duplex voice conversation with genuine male voice (Charon) & barge-in.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Nguồn truy cập không được phép.' });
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

  const { key: apiKey, isUserKey } = resolveRequestApiKey(body);
  if (!apiKey) {
    // Return HTTP 200 so unconfigured deployments fall back cleanly to local scripture mode with zero console errors
    return res.status(200).json({
      token: null,
      missingKey: true,
      fallbackLocal: true,
      message:
        'Chưa cấu hình GEMINI_API_KEY trên Vercel hoặc trong ô Khóa AI. Đang dùng chế độ đàm đạo nội tại.',
    });
  }

  const ip = getClientIp(req);
  const minLimit = isUserKey ? 12 : 8;
  const hourLimit = isUserKey ? 60 : 30;
  const minCheck = hitLimit(`lt:m:${ip}`, minLimit, 60_000);
  if (!minCheck.ok) {
    res.setHeader('Retry-After', String(minCheck.retryAfterSec));
    return res.status(429).json({
      token: null,
      error: 'Bạn kết nối quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
  }
  const hourCheck = hitLimit(`lt:h:${ip}`, hourLimit, 3_600_000);
  if (!hourCheck.ok) {
    res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
    return res.status(429).json({
      token: null,
      error: 'Đã chạm giới hạn phiên thoại tạm thời trong giờ này. Vui lòng thử lại sau.',
    });
  }

  try {
    // Strictly enforce genuine deep warm male voice Charon
    const voiceName = 'Charon';
    const systemInstruction =
      typeof body.systemInstruction === 'string'
        ? body.systemInstruction.slice(0, 16000)
        : '';

    const client = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1beta' },
    });

    const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

    const modelCandidates = ['gemini-4-live', 'gemini-live-1', 'gemini-3.8-live'];
    let lastError: unknown = null;

    for (const model of modelCandidates) {
      try {
        const token = await client.authTokens.create({
          config: {
            uses: 1,
            expireTime,
            newSessionExpireTime,
          },
        });

        if (token?.name) {
          return res.status(200).json({
            token: token.name,
            model,
            apiVersion: 'v1beta',
            voiceName,
            expireTime,
            hasSystemInstruction: Boolean(systemInstruction),
          });
        }
      } catch (err) {
        lastError = err;
        try {
          const alphaClient = new GoogleGenAI({
            apiKey,
            httpOptions: { apiVersion: 'v1alpha' },
          });
          const token = await alphaClient.authTokens.create({
            config: {
              uses: 1,
              expireTime,
              newSessionExpireTime,
            },
          });
          if (token?.name) {
            return res.status(200).json({
              token: token.name,
              model,
              apiVersion: 'v1alpha',
              voiceName,
              expireTime,
            });
          }
        } catch (alphaErr) {
          lastError = alphaErr;
        }
      }
    }

    const { message } = formatGeminiError(lastError || new Error('TOKEN_CREATE_FAILED'));
    return res.status(200).json({
      token: null,
      error: message,
      fallbackToHttp: true,
    });
  } catch (err) {
    const { message } = formatGeminiError(err);
    return res.status(200).json({
      token: null,
      error: message,
      fallbackToHttp: true,
    });
  }
}
