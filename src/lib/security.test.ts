// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { NextResponse } from 'next/server';
import {
  createChallengeToken,
  verifyChallengeAndIssueToken,
  consumeChallengeNonce,
  verifyHumanToken,
  consumeHumanToken,
} from '@/lib/human-check';
import {
  isRequestRateLimited,
  acquireSubmissionSlot,
  releaseSubmissionSlot,
  recordRateLimit,
  checkBurstRateLimit,
  verifyCooldownCookie,
} from '@/lib/rate-limit';
import {
  escapeHtml,
  sanitizeHeaderValue,
  isValidEmail,
  validateLeadForm,
} from '@/lib/form-validation';
import {
  verifySameOrigin,
  sanitizeInboundHtml,
} from '@/lib/request-security';
import { POST as inboundPost } from '@/app/api/inbound/route';

describe('human-check HMAC tokens', () => {
  it('issues, verifies, and consumes challenge & verified tokens only once', async () => {
    const challenge = createChallengeToken();
    const result = verifyChallengeAndIssueToken(challenge, 1, 250);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(await consumeChallengeNonce(result.challengeNonce, result.issuedAt)).toBe(true);
      expect(await consumeChallengeNonce(result.challengeNonce, result.issuedAt)).toBe(false);

      expect(verifyHumanToken(result.token)).toBe(true);
      expect(await consumeHumanToken(result.token)).toBe(true);
      // Replay of the exact same verified token must be rejected
      expect(await consumeHumanToken(result.token)).toBe(false);
    }
  });

  it('rejects incomplete, out-of-range, or unrealistically fast slides', () => {
    const challenge = createChallengeToken();
    expect(verifyChallengeAndIssueToken(challenge, 0.5, 300).ok).toBe(false);
    expect(verifyChallengeAndIssueToken(challenge, 1.5, 300).ok).toBe(false);
    expect(verifyChallengeAndIssueToken(challenge, Number.NaN, 300).ok).toBe(false);
    expect(verifyChallengeAndIssueToken(challenge, 1, 10).ok).toBe(false);
    expect(verifyHumanToken('forged.token')).toBe(false);
  });
});

describe('form validation, HTML escaping, and customer receipt safety', () => {
  it('escapes HTML injection payloads, drops unknown fields, and excludes free-text notes from customer receipt', () => {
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
      expect(result.htmlSummary).toContain('Additional Notes');
      // Customer confirmation receipt must NOT reflect arbitrary free-text Notes
      expect(result.customerHtmlSummary).not.toContain('Additional Notes');
      expect(result.customerHtmlSummary).not.toContain('evil.test');
    }
  });

  it('rejects invalid emails, oversized values, and strips control chars in headers', () => {
    const badEmail = new FormData();
    badEmail.append('Name', 'Jane');
    badEmail.append('Phone', '4165550199');
    badEmail.append('Email', 'bad..email@example.com');
    expect(validateLeadForm(badEmail, 'quote').ok).toBe(false);

    const oversized = new FormData();
    oversized.append('Name', 'A'.repeat(200));
    oversized.append('Phone', '4165550199');
    oversized.append('Email', 'jane@example.com');
    expect(validateLeadForm(oversized, 'quote').ok).toBe(false);

    expect(isValidEmail('hello@dcamoving.ca')).toBe(true);
    expect(isValidEmail('bad email@dcamoving.ca')).toBe(false);
    expect(isValidEmail('bad..dots@dcamoving.ca')).toBe(false);
    expect(isValidEmail('<evil>@dcamoving.ca')).toBe(false);
    expect(escapeHtml(`"a" & 'b' <c>`)).toBe('&quot;a&quot; &amp; &#39;b&#39; &lt;c&gt;');
    expect(sanitizeHeaderValue('Hello\r\n\x00Bcc: evil@example.com')).toBe(
      'Hello Bcc: evil@example.com',
    );
  });
});

describe('request security & inbound HTML sanitization', () => {
  it('blocks cross-site origins and sanitizes dangerous inbound HTML', () => {
    const crossSiteReq = new Request('https://dcamoving.ca/api/quote', {
      method: 'POST',
      headers: { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' },
    });
    expect(verifySameOrigin(crossSiteReq)).toBe(false);

    const sameOriginReq = new Request('https://dcamoving.ca/api/quote', {
      method: 'POST',
      headers: { origin: 'https://dcamoving.ca', 'sec-fetch-site': 'same-origin' },
    });
    expect(verifySameOrigin(sameOriginReq)).toBe(true);

    const dirty =
      '<p>Hello</p><script>alert(1)</script><iframe src="https://x"></iframe><a href="javascript:alert(1)" onclick="steal()">Link</a>';
    const clean = sanitizeInboundHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('onclick=');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('<p>Hello</p>');
  });

  it('rejects unsigned inbound webhook requests when webhook secret is configured', async () => {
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

describe('12-hour rate limiter & cookie safety', () => {
  it('safely ignores malformed percent-encoded cooldown cookies without throwing', () => {
    expect(() => verifyCooldownCookie('dca_req_cd=%E0%A4%A')).not.toThrow();
    expect(verifyCooldownCookie('dca_req_cd=%E0%A4%A')).toBe(false);
  });

  it('atomically reserves and releases submission slots to prevent concurrent bursts', async () => {
    const uniqueIp = `203.0.113.${Math.floor(Math.random() * 100) + 120}`;
    const req = new Request('http://localhost/api/quote', {
      method: 'POST',
      headers: { 'x-forwarded-for': uniqueIp },
    });

    expect(await acquireSubmissionSlot(req)).toBe(true);
    expect(await acquireSubmissionSlot(req)).toBe(false);

    await releaseSubmissionSlot(req);
    expect(await acquireSubmissionSlot(req)).toBe(true);
    await releaseSubmissionSlot(req);
  });

  it('limits repeat submissions from the same IP and via cooldown cookie', async () => {
    const uniqueIp = `203.0.113.${Math.floor(Math.random() * 100) + 10}`;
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
