import { NextResponse } from 'next/server';
import { createChallengeToken, verifyChallengeAndIssueToken } from '@/lib/human-check';

export async function GET() {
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
  try {
    const body = await request.json();
    const { challengeToken, progress, durationMs } = body ?? {};

    const result = verifyChallengeAndIssueToken(challengeToken, progress, durationMs);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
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
