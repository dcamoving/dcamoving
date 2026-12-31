// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { NextResponse } from 'next/server';
import {
  createChallengeToken,
  verifyChallengeAndIssueToken,
  verifyHumanToken,
} from '@/lib/human-check';
import {
  isRequestRateLimited,
  recordRateLimit,
  checkBurstRateLimit,
} from '@/lib/rate-limit';

describe('human-check HMAC tokens', () => {
  it('issues and verifies a valid slide challenge token', () => {
    const challenge = createChallengeToken();
    const result = verifyChallengeAndIssueToken(challenge, 1, 250);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(verifyHumanToken(result.token)).toBe(true);
    }
  });

  it('rejects incomplete or unrealistically fast slides', () => {
    const challenge = createChallengeToken();
    expect(verifyChallengeAndIssueToken(challenge, 0.5, 300).ok).toBe(false);
    expect(verifyChallengeAndIssueToken(challenge, 1, 10).ok).toBe(false);
    expect(verifyHumanToken('forged.token')).toBe(false);
  });
});

describe('12-hour rate limiter', () => {
  it('limits repeat submissions from the same IP and via cooldown cookie', async () => {
    const uniqueIp = `203.0.113.${Math.floor(Math.random() * 200) + 10}`;
    const firstReq = new Request('http://localhost/api/quote', {
      method: 'POST',
      headers: { 'x-forwarded-for': uniqueIp },
    });

    expect(await isRequestRateLimited(firstReq)).toBe(false);

    const res = NextResponse.json({ ok: true });
    await recordRateLimit(firstReq, res);

    // Same IP should now be rate-limited
    const secondReqSameIp = new Request('http://localhost/api/quote', {
      method: 'POST',
      headers: { 'x-forwarded-for': uniqueIp },
    });
    expect(await isRequestRateLimited(secondReqSameIp)).toBe(true);

    // Different IP WITH the signed cooldown cookie should also be rate-limited
    const setCookie = res.headers.get('set-cookie');
    expect(setCookie).toContain('dca_req_cd=');
    const cookiePair = setCookie!.split(';')[0];

    const secondReqWithCookie = new Request('http://localhost/api/quote', {
      method: 'POST',
      headers: {
        'x-forwarded-for': '198.51.100.77',
        cookie: cookiePair,
      },
    });
    expect(await isRequestRateLimited(secondReqWithCookie)).toBe(true);

    // Different IP with a tampered cookie should NOT be falsely treated as valid cooldown
    const tamperedCookieReq = new Request('http://localhost/api/quote', {
      method: 'POST',
      headers: {
        'x-forwarded-for': '198.51.100.88',
        cookie: 'dca_req_cd=9999999999999.invalidsig',
      },
    });
    expect(await isRequestRateLimited(tamperedCookieReq)).toBe(false);
  });

  it('blocks rapid bursts exceeding maxRequests within a window', async () => {
    const burstIp = `192.0.2.${Math.floor(Math.random() * 200) + 10}`;
    const opts = { bucket: 'test-burst', maxRequests: 3, windowSeconds: 60 };

    for (let i = 0; i < 3; i++) {
      const req = new Request('http://localhost/api/human-check', {
        headers: { 'x-forwarded-for': burstIp },
      });
      const res = await checkBurstRateLimit(req, opts);
      expect(res.allowed).toBe(true);
    }

    const fourthReq = new Request('http://localhost/api/human-check', {
      headers: { 'x-forwarded-for': burstIp },
    });
    const blocked = await checkBurstRateLimit(fourthReq, opts);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
