import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const RATE_LIMIT_WINDOW_SECONDS = 12 * 60 * 60; // 12 hours
export const RATE_LIMIT_WINDOW_MS = RATE_LIMIT_WINDOW_SECONDS * 1000;
export const RATE_LIMIT_COOKIE_NAME = 'dca_req_cd';
export const RATE_LIMIT_ERROR_MESSAGE =
  'We already received your request within the last 12 hours. Need to make a change or speak with Denis sooner? Call (416) 832-7474.';

// Warm-instance in-memory fallback map (ipHash -> expiresAtMs)
const memoryIpStore = new Map<string, number>();

function getSecret(): string {
  const secret = process.env.HUMAN_CHECK_SECRET || process.env.RESEND_API_KEY;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('HUMAN_CHECK_SECRET must be configured in production.');
  }
  return 'dca-moving-rate-limit-local-secret';
}

export function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

export function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get('x-vercel-forwarded-for');
  if (vercelForwarded) {
    const first = vercelForwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }
  return 'unknown';
}

function hashIp(ip: string): string {
  return crypto.createHmac('sha256', getSecret()).update(`ip:${ip}`).digest('hex');
}

function signCookieValue(timestampMs: number): string {
  const payload = String(timestampMs);
  const sig = crypto.createHmac('sha256', getSecret()).update(`cd:${payload}`).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyCooldownCookie(cookieHeader: string | null): boolean {
  if (!cookieHeader) return false;
  const cookies = cookieHeader.split(';');
  const match = cookies
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${RATE_LIMIT_COOKIE_NAME}=`));
  if (!match) return false;

  const value = decodeURIComponent(match.slice(RATE_LIMIT_COOKIE_NAME.length + 1));
  const parts = value.split('.');
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSecret())
    .update(`cd:${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  const submittedAt = Number(payload);
  if (!Number.isFinite(submittedAt)) return false;
  const elapsed = Date.now() - submittedAt;
  return elapsed >= 0 && elapsed < RATE_LIMIT_WINDOW_MS;
}

function pruneMemoryStore() {
  const now = Date.now();
  for (const [key, expiresAt] of memoryIpStore.entries()) {
    if (expiresAt <= now) {
      memoryIpStore.delete(key);
    }
  }
}

export async function isRequestRateLimited(request: Request): Promise<boolean> {
  // 1. Check signed 12-hour HttpOnly cooldown cookie
  if (verifyCooldownCookie(request.headers.get('cookie'))) {
    return true;
  }

  const ip = getClientIp(request);
  if (ip === 'unknown') {
    return false;
  }

  const ipKey = `rl:req:${hashIp(ip)}`;

  // 2. Check Upstash Redis / Vercel KV if configured (persistent across serverless instances)
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(ipKey)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (data?.result) {
          return true;
        }
      }
    } catch (err) {
      console.error('Rate-limit Redis read error (falling back to memory/cookie):', err);
    }
  }

  // 3. Check warm-instance in-memory IP store
  pruneMemoryStore();
  const expiresAt = memoryIpStore.get(ipKey);
  return typeof expiresAt === 'number' && expiresAt > Date.now();
}

export async function recordRateLimit(request: Request, response: NextResponse): Promise<void> {
  const now = Date.now();
  const ip = getClientIp(request);

  if (ip !== 'unknown') {
    const ipKey = `rl:req:${hashIp(ip)}`;

    // Record in warm-instance memory store
    pruneMemoryStore();
    memoryIpStore.set(ipKey, now + RATE_LIMIT_WINDOW_MS);

    // Record in Upstash Redis / Vercel KV if configured
    const redis = getRedisConfig();
    if (redis) {
      try {
        await fetch(
          `${redis.url}/set/${encodeURIComponent(ipKey)}/1?EX=${RATE_LIMIT_WINDOW_SECONDS}`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${redis.token}` },
            cache: 'no-store',
          },
        );
      } catch (err) {
        console.error('Rate-limit Redis write error:', err);
      }
    }
  }

  // Set signed 12-hour HttpOnly cooldown cookie
  response.cookies.set(RATE_LIMIT_COOKIE_NAME, signCookieValue(now), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: RATE_LIMIT_WINDOW_SECONDS,
    path: '/',
  });
}

// Warm-instance burst counter store (bucket:ipHash -> { count, resetAtMs })
const memoryBurstStore = new Map<string, { count: number; resetAtMs: number }>();

function pruneBurstStore() {
  const now = Date.now();
  for (const [key, entry] of memoryBurstStore.entries()) {
    if (entry.resetAtMs <= now) {
      memoryBurstStore.delete(key);
    }
  }
}

export async function checkBurstRateLimit(
  request: Request,
  options: { bucket: string; maxRequests: number; windowSeconds: number },
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const ip = getClientIp(request);
  if (ip === 'unknown') {
    return { allowed: true };
  }

  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  if (process.env.NODE_ENV !== 'production' && isLoopback) {
    return { allowed: true };
  }

  const key = `rl:burst:${options.bucket}:${hashIp(ip)}`;

  // 1. Use Upstash Redis / Vercel KV if configured (persistent across serverless instances)
  const redis = getRedisConfig();
  if (redis) {
    try {
      const incrRes = await fetch(`${redis.url}/incr/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
      });
      if (incrRes.ok) {
        const data = (await incrRes.json()) as { result?: number };
        const count = Number(data?.result ?? 0);
        if (count === 1) {
          await fetch(
            `${redis.url}/expire/${encodeURIComponent(key)}/${options.windowSeconds}`,
            {
              method: 'POST',
              headers: { Authorization: `Bearer ${redis.token}` },
              cache: 'no-store',
            },
          );
        }
        if (count > options.maxRequests) {
          return { allowed: false, retryAfterSeconds: options.windowSeconds };
        }
        return { allowed: true };
      }
    } catch (err) {
      console.error('Burst rate-limit Redis error (falling back to memory):', err);
    }
  }

  // 2. Warm-instance in-memory burst limiter
  pruneBurstStore();
  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const existing = memoryBurstStore.get(key);

  if (!existing || existing.resetAtMs <= now) {
    memoryBurstStore.set(key, { count: 1, resetAtMs: now + windowMs });
    return { allowed: true };
  }

  existing.count += 1;
  if (existing.count > options.maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAtMs - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true };
}

