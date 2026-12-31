import { NextResponse } from 'next/server';
import { createChallengeToken, verifyChallengeAndIssueToken } from '@/lib/human-check';
import { checkBurstRateLimit } from '@/lib/rate-limit';

const TEN_MINUTES_SECONDS = 10 * 60;

const CHALLENGE_LOAD_LIMIT = {
  bucket: 'human-check-load',
  maxRequests: 5,
  windowSeconds: TEN_MINUTES_SECONDS,
};

const VERIFY_ATTEMPT_LIMIT = {
  bucket: 'human-check-attempt',
  maxRequests: 3,
  windowSeconds: TEN_MINUTES_SECONDS,
};

const VERIFIED_TOKEN_LIMIT = {
  bucket: 'human-check-verified',
  maxRequests: 1,
  windowSeconds: TEN_MINUTES_SECONDS,
};

export async function GET(request: Request) {
  const burst = await checkBurstRateLimit(request, CHALLENGE_LOAD_LIMIT);
  if (!burst.allowed) {
    return NextResponse.json(
      { error: 'Too many verification requests. Please wait 10 minutes and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(burst.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  }

  const challengeToken = createChallengeToken();
  return NextResponse.json(
    { challengeToken },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    },
  );
}

export async function POST(request: Request) {
  const attemptLimit = await checkBurstRateLimit(request, VERIFY_ATTEMPT_LIMIT);
  if (!attemptLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many verification attempts. Please wait 10 minutes and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(attemptLimit.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  }

  try {
    const body = await request.json();
    const { challengeToken, progress, durationMs } = body ?? {};

    const result = verifyChallengeAndIssueToken(challengeToken, progress, durationMs);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    // Strictly allow max 1 verified human-check token per IP every 10 minutes
    const verifiedLimit = await checkBurstRateLimit(request, VERIFIED_TOKEN_LIMIT);
    if (!verifiedLimit.allowed) {
      return NextResponse.json(
        { error: 'Verification limit reached (1 every 10 minutes). Please try again shortly.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(verifiedLimit.retryAfterSeconds ?? TEN_MINUTES_SECONDS),
            'Cache-Control': 'no-store, max-age=0',
          },
        },
      );
    }

    return NextResponse.json(
      { verified: true, token: result.token },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  } catch {
    return NextResponse.json({ error: 'Invalid verification request.' }, { status: 400 });
  }
}
