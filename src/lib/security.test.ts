// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { NextResponse } from 'next/server';
import {
  createChallengeToken,
  verifyChallengeAndIssueToken,
  verifyHumanToken,
  consumeHumanToken,
} from '@/lib/human-check';
import {
  isRequestRateLimited,
  recordRateLimit,
  checkBurstRateLimit,
} from '@/lib/rate-limit';
import {
  escapeHtml,
  sanitizeHeaderValue,
  isValidEmail,
  validateLeadForm,
} from '@/lib/form-validation';
import { POST as inboundPost } from '@/app/api/inbound/route';

describe('human-check HMAC tokens', () => {
  it('issues, verifies, and consumes a valid slide challenge token only once', async () => {
    const challenge = createChallengeToken();
    const result = verifyChallengeAndIssueToken(challenge, 1, 250);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(verifyHumanToken(result.token)).toBe(true);
      expect(await consumeHumanToken(result.token)).toBe(true);
      // Replay of the exact same verified token must be rejected
      expect(await consumeHumanToken(result.token)).toBe(false);
    }
  });

  it('rejects incomplete or unrealistically fast slides', () => {
    const challenge = createChallengeToken();
    expect(verifyChallengeAndIssueToken(challenge, 0.5, 300).ok).toBe(false);
    expect(verifyChallengeAndIssueToken(challenge, 1, 10).ok).toBe(false);
    expect(verifyHumanToken('forged.token')).toBe(false);
  });
});

describe('form validation and HTML escaping', () => {
  it('escapes HTML injection payloads and drops unknown fields', () => {
    const fd = new FormData();
    fd.append('Name', '<script>alert(1)</script> Jane');
    fd.append('Phone', '(416) 555-0199');
    fd.append('Email', 'jane@example.com');
    fd.append('Notes', 'Line 1\n<a href="https://evil.test">Click</a>');
    fd.append('Injected_Field', '<img src=x onerror=alert(1)>');

    const result = validateLeadForm(fd, 'quote');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.fields.Injected_Field).toBeUndefined();
      expect(result.htmlSummary).not.toContain('<script>');
      expect(result.htmlSummary).not.toContain('<a href=');
      expect(result.htmlSummary).not.toContain('Injected_Field');
      expect(result.htmlSummary).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
      expect(result.htmlSummary).toContain('<br/>');
    }
  });

  it('rejects missing required fields, invalid emails, and oversized values', () => {
    const missingEmail = new FormData();
    missingEmail.append('Name', 'Jane');
    missingEmail.append('Phone', '4165550199');
    missingEmail.append('Email', 'not-an-email');
    expect(validateLeadForm(missingEmail, 'quote').ok).toBe(false);

    const oversized = new FormData();
    oversized.append('Name', 'A'.repeat(200));
    oversized.append('Phone', '4165550199');
    oversized.append('Email', 'jane@example.com');
    expect(validateLeadForm(oversized, 'quote').ok).toBe(false);

    expect(isValidEmail('hello@dcamoving.ca')).toBe(true);
    expect(isValidEmail('bad email@dcamoving.ca')).toBe(false);
    expect(escapeHtml(`"a" & 'b' <c>`)).toBe('&quot;a&quot; &amp; &#39;b&#39; &lt;c&gt;');
    expect(sanitizeHeaderValue('Hello\r\nBcc: evil@example.com')).toBe(
      'Hello Bcc: evil@example.com',
    );
  });
});

describe('inbound webhook signature enforcement', () => {
  it('rejects unsigned requests when webhook secret is configured', async () => {
    const prevSecret = process.env.RESEND_WEBHOOK_SECRET;
    const prevKey = process.env.RESEND_API_KEY;
    process.env.RESEND_WEBHOOK_SECRET = 'whsec_dGVzdF9zZWNyZXRfMTIzNDU2Nzg5MA==';
    process.env.RESEND_API_KEY = 're_test_key';
    try {
      const req = new Request('http://localhost/api/inbound', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'email.received', data: { email_id: 'fake' } }),
      });
      const res = await inboundPost(req);
      expect(res.status).toBe(401);
    } finally {
      if (prevSecret === undefined) delete process.env.RESEND_WEBHOOK_SECRET;
      else process.env.RESEND_WEBHOOK_SECRET = prevSecret;
      if (prevKey === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = prevKey;
    }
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
