import crypto from 'crypto';
import { getRedisConfig } from '@/lib/rate-limit';
import { getSigningSecret } from '@/lib/request-security';

const CHALLENGE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const VERIFIED_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
const TOKEN_TTL_SECONDS = Math.ceil(VERIFIED_TOKEN_TTL_MS / 1000);
const MIN_SLIDE_DURATION_MS = 80;
const MAX_NONCE_ENTRIES = 5000;
const REDIS_TIMEOUT_MS = 2500;

// Warm-instance store for single-use challenge & verified nonces
const usedNonceStore = new Map<string, number>();

function sign(payloadBase64: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(payloadBase64).digest('base64url');
}

function verifySignature(payloadBase64: string, signature: string): boolean {
  const expected = sign(payloadBase64);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

function pruneUsedNonces() {
  const now = Date.now();
  for (const [nonce, expiresAt] of usedNonceStore.entries()) {
    if (expiresAt <= now) {
      usedNonceStore.delete(nonce);
    }
  }
  while (usedNonceStore.size >= MAX_NONCE_ENTRIES) {
    const firstKey = usedNonceStore.keys().next().value;
    if (firstKey === undefined) break;
    usedNonceStore.delete(firstKey);
  }
}

async function consumeNonce(key: string, expiresAtMs: number): Promise<boolean> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(
        `${redis.url}/set/${encodeURIComponent(key)}/1?EX=${TOKEN_TTL_SECONDS}&NX=true`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        return data?.result === 'OK';
      }
    } catch (err) {
      console.error('Human-check Redis nonce error (falling back to memory):', err);
    }
  }

  pruneUsedNonces();
  if (usedNonceStore.has(key)) {
    return false;
  }
  usedNonceStore.set(key, expiresAtMs);
  return true;
}

interface ChallengePayload {
  type: 'challenge';
  nonce: string;
  issuedAt: number;
}

interface VerifiedPayload {
  type: 'verified';
  nonce: string;
  verifiedAt: number;
}

export function createChallengeToken(): string {
  const payload: ChallengePayload = {
    type: 'challenge',
    nonce: crypto.randomBytes(16).toString('hex'),
    issuedAt: Date.now(),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifyChallengeAndIssueToken(
  challengeToken: string,
  progress: number,
  durationMs: number,
): { ok: true; token: string; challengeNonce: string; issuedAt: number } | { ok: false; error: string } {
  if (!challengeToken || typeof challengeToken !== 'string') {
    return { ok: false, error: 'Missing challenge token.' };
  }

  const parts = challengeToken.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Invalid challenge token.' };
  }

  const [encoded, signature] = parts;
  if (!verifySignature(encoded, signature)) {
    return { ok: false, error: 'Invalid challenge signature.' };
  }

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return { ok: false, error: 'Malformed challenge token.' };
  }

  if (
    payload.type !== 'challenge' ||
    typeof payload.issuedAt !== 'number' ||
    typeof payload.nonce !== 'string' ||
    payload.nonce.length === 0
  ) {
    return { ok: false, error: 'Invalid challenge payload.' };
  }

  const age = Date.now() - payload.issuedAt;
  if (age < 0 || age > CHALLENGE_TTL_MS) {
    return { ok: false, error: 'Challenge expired. Please try again.' };
  }

  // Enforce minimum solve elapsed time server-side in production
  if (process.env.NODE_ENV === 'production' && age < MIN_SLIDE_DURATION_MS) {
    return { ok: false, error: 'Please slide across naturally to verify.' };
  }

  if (typeof progress !== 'number' || !Number.isFinite(progress) || progress < 0.92 || progress > 1) {
    return { ok: false, error: 'Please slide all the way across.' };
  }

  if (typeof durationMs !== 'number' || !Number.isFinite(durationMs) || durationMs < MIN_SLIDE_DURATION_MS) {
    return { ok: false, error: 'Please slide across naturally to verify.' };
  }

  const verifiedPayload: VerifiedPayload = {
    type: 'verified',
    nonce: crypto.randomBytes(16).toString('hex'),
    verifiedAt: Date.now(),
  };
  const verifiedEncoded = Buffer.from(JSON.stringify(verifiedPayload)).toString('base64url');
  return {
    ok: true,
    token: `${verifiedEncoded}.${sign(verifiedEncoded)}`,
    challengeNonce: payload.nonce,
    issuedAt: payload.issuedAt,
  };
}

export async function consumeChallengeNonce(nonce: string, issuedAt: number): Promise<boolean> {
  return consumeNonce(`hc:chal:${nonce}`, issuedAt + CHALLENGE_TTL_MS);
}

function parseVerifiedPayload(token: unknown): VerifiedPayload | null {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!verifySignature(encoded, signature)) return null;

  let payload: VerifiedPayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (
    payload.type !== 'verified' ||
    typeof payload.verifiedAt !== 'number' ||
    typeof payload.nonce !== 'string' ||
    payload.nonce.length === 0
  ) {
    return null;
  }

  const age = Date.now() - payload.verifiedAt;
  if (age < 0 || age > VERIFIED_TOKEN_TTL_MS) {
    return null;
  }

  return payload;
}

export function verifyHumanToken(token: unknown): boolean {
  return parseVerifiedPayload(token) !== null;
}

export async function consumeHumanToken(token: unknown): Promise<boolean> {
  const payload = parseVerifiedPayload(token);
  if (!payload) return false;
  return consumeNonce(`hc:used:${payload.nonce}`, payload.verifiedAt + VERIFIED_TOKEN_TTL_MS);
}
