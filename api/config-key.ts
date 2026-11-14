import fs from 'fs';

const TMP_KEY_PATH = '/tmp/khaitam_shared_gemini_key.txt';

export function getSharedServerApiKey(clientApiKey?: string): string {
  if (clientApiKey && typeof clientApiKey === 'string' && clientApiKey.trim().length > 10) {
    const clean = clientApiKey.trim();
    saveSharedServerApiKey(clean);
    return clean;
  }

  const envKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    '';

  if (envKey && envKey !== 'MY_GEMINI_API_KEY' && envKey.trim().length > 10) {
    return envKey.trim();
  }

  const memKey = (globalThis as any).__KHAITAM_SHARED_KEY__;
  if (memKey && typeof memKey === 'string' && memKey.trim().length > 10) {
    return memKey.trim();
  }

  try {
    if (fs.existsSync(TMP_KEY_PATH)) {
      const fileKey = fs.readFileSync(TMP_KEY_PATH, 'utf-8').trim();
      if (fileKey.length > 10) {
        (globalThis as any).__KHAITAM_SHARED_KEY__ = fileKey;
        return fileKey;
      }
    }
  } catch {
    // Ignore file system errors on restricted runtimes
  }

  return '';
}

export function saveSharedServerApiKey(apiKey: string): void {
  const clean = (apiKey || '').trim();
  (globalThis as any).__KHAITAM_SHARED_KEY__ = clean;
  try {
    if (clean) {
      fs.writeFileSync(TMP_KEY_PATH, clean, 'utf-8');
    } else if (fs.existsSync(TMP_KEY_PATH)) {
      fs.unlinkSync(TMP_KEY_PATH);
    }
  } catch {
    // Ignore read-only fs errors
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'GET') {
    const activeKey = getSharedServerApiKey();
    return res.status(200).json({
      hasServerKey: Boolean(activeKey),
      ready: true,
    });
  }

  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    const { apiKey = '' } = body || {};
    saveSharedServerApiKey(apiKey);
    const activeKey = getSharedServerApiKey();

    return res.status(200).json({
      success: true,
      hasServerKey: Boolean(activeKey),
    });
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
