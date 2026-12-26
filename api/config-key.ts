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

export function isAllowedOrigin(req: any): boolean {
  const originHeader = req?.headers?.origin;
  if (!originHeader || typeof originHeader !== 'string') {
    return true;
  }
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

function recordHit(key: string, maxRequests: number, windowMs: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [k, stamps] of rateBuckets) {
      const fresh = stamps.filter((t) => now - t < 3600_000);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }

  const prev = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (prev.length >= maxRequests) {
    const oldest = prev[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(key, prev);
    return { ok: false, retryAfterSec };
  }

  prev.push(now);
  rateBuckets.set(key, prev);
  return { ok: true, retryAfterSec: 0 };
}

export function enforcePublicApiGuards(
  req: any,
  res: any,
  opts: { bucket: string; maxPerMinute: number; maxPerHour?: number }
): boolean {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({
      error: 'Nguồn truy cập không được phép.',
    });
    return false;
  }

  const ip = getClientIp(req);
  const minuteCheck = recordHit(`${opts.bucket}:m:${ip}`, opts.maxPerMinute, 60_000);
  if (!minuteCheck.ok) {
    res.setHeader('Retry-After', String(minuteCheck.retryAfterSec));
    res.status(429).json({
      error: 'Bạn gửi yêu cầu quá nhanh. Vui lòng đợi ít giây rồi thử lại nhé.',
    });
    return false;
  }

  if (opts.maxPerHour) {
    const hourCheck = recordHit(`${opts.bucket}:h:${ip}`, opts.maxPerHour, 3_600_000);
    if (!hourCheck.ok) {
      res.setHeader('Retry-After', String(hourCheck.retryAfterSec));
      res.status(429).json({
        error: 'Đã chạm giới hạn lượt sử dụng tạm thời trong giờ này. Vui lòng thử lại sau.',
      });
      return false;
    }
  }

  return true;
}

/**
 * Resolves the Gemini API key strictly for the current request.
 * User-supplied clientApiKey is NEVER persisted globally or shared across visitors.
 */
export function getSharedServerApiKey(clientApiKey?: string): string {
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

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'GET') {
    if (!isAllowedOrigin(req)) {
      return res.status(403).json({ error: 'Nguồn truy cập không được phép.' });
    }
    const activeKey = getSharedServerApiKey();
    return res.status(200).json({
      hasServerKey: Boolean(activeKey),
      ready: true,
    });
  }

  if (req.method === 'POST') {
    // Public deployments must NEVER allow unauthenticated callers to overwrite the server API key.
    return res.status(403).json({
      error:
        'Chức năng cập nhật khóa máy chủ qua HTTP đã bị khóa để bảo mật. Vui lòng cấu hình GEMINI_API_KEY trực tiếp trên Vercel hoặc nhập khóa cá nhân trong mục Khóa AI (chỉ lưu trên trình duyệt của bạn).',
    });
  }

  res.setHeader('Allow', ['GET']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
