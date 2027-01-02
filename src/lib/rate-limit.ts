import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getSigningSecret } from '@/lib/request-security';

export const RATE_LIMIT_WINDOW_SECONDS = 12 * 60 * 60; // 12 hours
export const RATE_LIMIT_WINDOW_MS = RATE_LIMIT_WINDOW_SECONDS * 1000;
export const RATE_LIMIT_COOKIE_NAME = 'dca_req_cd';
export const RATE_LIMIT_ERROR_MESSAGE =
  'We already received your request within the last 12 hours. Need to make a change or speak with Denis sooner? Call (416) 832-7474.';

const MAX_MEMORY_ENTRIES = 5000;
const REDIS_TIMEOUT_MS = 2500;

// Warm-instance in-memory fallback map (ipKey -> expiresAtMs)
const memoryIpStore = new Map<string, number>();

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
  return crypto.createHmac('sha256', getSigningSecret()).update(`ip:${ip}`).digest('hex');
}

function signCookieValue(timestampMs: number): string {
  const payload = String(timestampMs);
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`cd:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyCooldownCookie(cookieHeader: string | null): boolean {
  if (!cookieHeader) return false;
  const cookies = cookieHeader.split(';');
  const match = cookies
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${RATE_LIMIT_COOKIE_NAME}=`));
  if (!match) return false;

  let value: string;
  try {
    value = decodeURIComponent(match.slice(RATE_LIMIT_COOKIE_NAME.length + 1));
  } catch {
    return false;
  }

  const parts = value.split('.');
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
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

function pruneMap<V>(map: Map<string, V>, isExpired: (v: V) => boolean) {
  for (const [key, val] of map.entries()) {
    if (isExpired(val)) {
      map.delete(key);
    }
  }
  while (map.size >= MAX_MEMORY_ENTRIES) {
    const firstKey = map.keys().next().value;
    if (firstKey === undefined) break;
    map.delete(firstKey);
  }
}

function getSubmissionIpKey(request: Request): string {
  const ip = getClientIp(request);
  return `rl:req:${hashIp(ip)}`;
}

export async function isRequestRateLimited(request: Request): Promise<boolean> {
  // 1. Check signed 12-hour HttpOnly cooldown cookie
  if (verifyCooldownCookie(request.headers.get('cookie'))) {
    return true;
  }

  const ipKey = getSubmissionIpKey(request);

  // 2. Check Upstash Redis / Vercel KV if configured
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(ipKey)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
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
  const now = Date.now();
  pruneMap(memoryIpStore, (expiresAt) => expiresAt <= now);
  const expiresAt = memoryIpStore.get(ipKey);
  return typeof expiresAt === 'number' && expiresAt > now;
}

/**
 * Atomically checks and reserves the 12-hour submission slot before calling upstream APIs
 * to prevent concurrent TOCTOU bursts.
 */
export async function acquireSubmissionSlot(request: Request): Promise<boolean> {
  if (verifyCooldownCookie(request.headers.get('cookie'))) {
    return false;
  }

  const now = Date.now();
  const ipKey = getSubmissionIpKey(request);

  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(
        `${redis.url}/set/${encodeURIComponent(ipKey)}/1?EX=${RATE_LIMIT_WINDOW_SECONDS}&NX=true`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (data?.result !== 'OK') {
          return false;
        }
        pruneMap(memoryIpStore, (expiresAt) => expiresAt <= now);
        memoryIpStore.set(ipKey, now + RATE_LIMIT_WINDOW_MS);
        return true;
      }
    } catch (err) {
      console.error('Rate-limit Redis acquire error (falling back to memory):', err);
    }
  }

  pruneMap(memoryIpStore, (expiresAt) => expiresAt <= now);
  const existing = memoryIpStore.get(ipKey);
  if (typeof existing === 'number' && existing > now) {
    return false;
  }
  memoryIpStore.set(ipKey, now + RATE_LIMIT_WINDOW_MS);
  return true;
}

export async function releaseSubmissionSlot(request: Request): Promise<void> {
  const ipKey = getSubmissionIpKey(request);
  memoryIpStore.delete(ipKey);

  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/del/${encodeURIComponent(ipKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
    } catch (err) {
      console.error('Rate-limit Redis release error:', err);
    }
  }
}

export function setRateLimitCookie(response: NextResponse): void {
  response.cookies.set(RATE_LIMIT_COOKIE_NAME, signCookieValue(Date.now()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: RATE_LIMIT_WINDOW_SECONDS,
    path: '/',
  });
}

export async function recordRateLimit(request: Request, response: NextResponse): Promise<void> {
  const now = Date.now();
  const ipKey = getSubmissionIpKey(request);

  pruneMap(memoryIpStore, (expiresAt) => expiresAt <= now);
  memoryIpStore.set(ipKey, now + RATE_LIMIT_WINDOW_MS);

  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(
        `${redis.url}/set/${encodeURIComponent(ipKey)}/1?EX=${RATE_LIMIT_WINDOW_SECONDS}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
        },
      );
    } catch (err) {
      console.error('Rate-limit Redis write error:', err);
    }
  }

  setRateLimitCookie(response);
}

// Warm-instance burst counter store (bucket:ipHash -> { count, resetAtMs })
const memoryBurstStore = new Map<string, { count: number; resetAtMs: number }>();

export async function checkBurstRateLimit(
  request: Request,
  options: { bucket: string; maxRequests: number; windowSeconds: number },
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const ip = getClientIp(request);
  const isLoopback = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  if (process.env.NODE_ENV !== 'production' && isLoopback) {
    return { allowed: true };
  }

  const key = `rl:burst:${options.bucket}:${hashIp(ip)}`;

  // 1. Use Upstash Redis / Vercel KV atomic pipeline (prevents permanent lockout if EXPIRE fails)
  const redis = getRedisConfig();
  if (redis) {
    try {
      const pipeRes = await fetch(`${redis.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, String(options.windowSeconds), 'NX'],
          ['TTL', key],
        ]),
        cache: 'no-store',
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
      if (pipeRes.ok) {
        const results = (await pipeRes.json()) as Array<{ result?: number }>;
        const count = Number(results?.[0]?.result ?? 0);
        const ttl = Number(results?.[2]?.result ?? options.windowSeconds);
        if (count > options.maxRequests) {
          return {
            allowed: false,
            retryAfterSeconds: ttl > 0 ? ttl : options.windowSeconds,
          };
        }
        return { allowed: true };
      }
    } catch (err) {
      console.error('Burst rate-limit Redis error (falling back to memory):', err);
    }
  }

  // 2. Warm-instance in-memory burst limiter
  const now = Date.now();
  pruneMap(memoryBurstStore, (entry) => entry.resetAtMs <= now);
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
