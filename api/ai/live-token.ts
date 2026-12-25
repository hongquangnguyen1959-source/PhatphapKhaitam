import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

export const config = {
  maxDuration: 15,
};

const TMP_KEY_PATH = '/tmp/khaitam_shared_gemini_key.txt';

function resolveRequestApiKey(body: Record<string, unknown>): string {
  const envKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    '';

  if (envKey && envKey !== 'MY_GEMINI_API_KEY') {
    const firstEnv = envKey
      .replace(/^["']+|["']+$/g, '')
      .split(',')
      .map((k) => k.trim())
      .find((k) => k.length > 10);
    if (firstEnv) return firstEnv;
  }

  const memKey = (globalThis as any).__KHAITAM_SHARED_KEY__;
  if (memKey && typeof memKey === 'string' && memKey.trim().length > 10) {
    const firstMem = memKey
      .split(',')
      .map((k: string) => k.trim())
      .find((k: string) => k.length > 10);
    if (firstMem) return firstMem;
  }

  try {
    if (fs.existsSync(TMP_KEY_PATH)) {
      const fileKey = fs.readFileSync(TMP_KEY_PATH, 'utf-8').trim();
      const firstFile = fileKey
        .split(',')
        .map((k) => k.trim())
        .find((k) => k.length > 10);
      if (firstFile) return firstFile;
    }
  } catch {
    // Ignore read-only fs errors
  }

  const clientKey =
    typeof body.clientApiKey === 'string' ? body.clientApiKey.trim() : '';
  if (clientKey && clientKey.length > 10) return clientKey;
  return '';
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
 * Ported from Chinesestudy/api/ai/live-token.ts:
 * Mints a short-lived single-use ephemeral token for direct browser-to-Gemini Live WebSocket,
 * enabling ~300–600ms full-duplex voice conversation with genuine male voice (Charon) & barge-in.
 */
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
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
    // Return HTTP 200 so unconfigured deployments fall back cleanly to local scripture mode with zero console errors
    return res.status(200).json({
      token: null,
      missingKey: true,
      fallbackLocal: true,
      message:
        'Chưa cấu hình GEMINI_API_KEY trên Vercel hoặc trong ô Khóa AI. Đang dùng chế độ đàm đạo nội tại.',
    });
  }

  try {
    // Always default to genuine deep warm male voice Charon (same voice as Thầy Trần in Chinesestudy)
    const voiceName =
      typeof body.voiceName === 'string' && body.voiceName.trim()
        ? body.voiceName.trim()
        : 'Charon';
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
