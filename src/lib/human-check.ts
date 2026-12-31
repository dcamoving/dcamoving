import crypto from 'crypto';

const CHALLENGE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const VERIFIED_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MIN_SLIDE_DURATION_MS = 80;

function getSecret(): string {
  return (
    process.env.HUMAN_CHECK_SECRET ||
    process.env.RESEND_API_KEY ||
    'dca-moving-human-check-local-secret'
  );
}

function sign(payloadBase64: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payloadBase64).digest('base64url');
}

function verifySignature(payloadBase64: string, signature: string): boolean {
  const expected = sign(payloadBase64);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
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
): { ok: true; token: string } | { ok: false; error: string } {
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

  if (payload.type !== 'challenge' || typeof payload.issuedAt !== 'number') {
    return { ok: false, error: 'Invalid challenge payload.' };
  }

  const age = Date.now() - payload.issuedAt;
  if (age < 0 || age > CHALLENGE_TTL_MS) {
    return { ok: false, error: 'Challenge expired. Please try again.' };
  }

  if (typeof progress !== 'number' || progress < 0.92) {
    return { ok: false, error: 'Please slide all the way across.' };
  }

  if (typeof durationMs !== 'number' || durationMs < MIN_SLIDE_DURATION_MS) {
    return { ok: false, error: 'Please slide across naturally to verify.' };
  }

  const verifiedPayload: VerifiedPayload = {
    type: 'verified',
    nonce: payload.nonce,
    verifiedAt: Date.now(),
  };
  const verifiedEncoded = Buffer.from(JSON.stringify(verifiedPayload)).toString('base64url');
  return { ok: true, token: `${verifiedEncoded}.${sign(verifiedEncoded)}` };
}

export function verifyHumanToken(token: unknown): boolean {
  if (!token || typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encoded, signature] = parts;
  if (!verifySignature(encoded, signature)) return false;

  let payload: VerifiedPayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return false;
  }

  if (payload.type !== 'verified' || typeof payload.verifiedAt !== 'number') {
    return false;
  }

  const age = Date.now() - payload.verifiedAt;
  return age >= 0 && age <= VERIFIED_TOKEN_TTL_MS;
}
