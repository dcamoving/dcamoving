import { NextResponse } from 'next/server';
import {
  createChallengeToken,
  verifyChallengeAndIssueToken,
  consumeChallengeNonce,
} from '@/lib/human-check';
import { checkBurstRateLimit } from '@/lib/rate-limit';
import {
  NO_STORE_HEADERS,
  verifySameOrigin,
  isRequestTooLarge,
} from '@/lib/request-security';

const TEN_MINUTES_SECONDS = 10 * 60;
const MAX_BODY_BYTES = 4 * 1024;

const CHALLENGE_LOAD_LIMIT = {
  bucket: 'human-check-load',
  maxRequests: 5,
  windowSeconds: TEN_MINUTES_SECONDS,
};

const VERIFY_ATTEMPT_LIMIT = {
  bucket: 'human-check-attempt',
  maxRequests: 5,
  windowSeconds: TEN_MINUTES_SECONDS,
};

const VERIFIED_TOKEN_LIMIT = {
  bucket: 'human-check-verified',
  maxRequests: 3,
  windowSeconds: TEN_MINUTES_SECONDS,
};

export async function GET(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: 'Forbidden origin.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const burst = await checkBurstRateLimit(request, CHALLENGE_LOAD_LIMIT);
  if (!burst.allowed) {
    return NextResponse.json(
      { error: 'Too many verification requests. Please wait 10 minutes and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(burst.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
          ...NO_STORE_HEADERS,
        },
      },
    );
  }

  const challengeToken = createChallengeToken();
  return NextResponse.json(
    { challengeToken },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: 'Forbidden origin.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (isRequestTooLarge(request, MAX_BODY_BYTES)) {
    return NextResponse.json(
      { error: 'Request payload too large.' },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  const attemptLimit = await checkBurstRateLimit(request, VERIFY_ATTEMPT_LIMIT);
  if (!attemptLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many verification attempts. Please wait 10 minutes and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(attemptLimit.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
          ...NO_STORE_HEADERS,
        },
      },
    );
  }

  try {
    const body = await request.json();
    const { challengeToken, progress, durationMs } = body ?? {};

    const result = verifyChallengeAndIssueToken(challengeToken, progress, durationMs);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    // Ensure each challenge token can only be redeemed once
    const challengeFresh = await consumeChallengeNonce(result.challengeNonce, result.issuedAt);
    if (!challengeFresh) {
      return NextResponse.json(
        { error: 'Verification challenge already used. Please slide again.' },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const verifiedLimit = await checkBurstRateLimit(request, VERIFIED_TOKEN_LIMIT);
    if (!verifiedLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many verifications. Please wait a few minutes and try again.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(verifiedLimit.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
            ...NO_STORE_HEADERS,
          },
        },
      );
    }

    return NextResponse.json(
      { verified: true, token: result.token },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch {
    return NextResponse.json(
      { error: 'Invalid verification request.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }
}
