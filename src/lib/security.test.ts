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
  isDisallowedEmailDomain,
  isValidPhone,
  hasSqlInjectionPattern,
  validateLeadForm,
} from '@/lib/form-validation';
import {
  verifySameOrigin,
  sanitizeInboundHtml,
} from '@/lib/request-security';
import {
  extractRequestTelemetry,
  assessLeadSubmissionRisk,
  renderTelemetryHtmlBlock,
  isPublicRoutableIp,
} from '@/lib/security-telemetry';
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
    fd.append('Email', 'jane@dcamoving-client.ca');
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
    oversized.append('Email', 'jane@dcamoving-client.ca');
    expect(validateLeadForm(oversized, 'quote').ok).toBe(false);

    // Reserved dummy test domains must be rejected
    const dummyDomain = new FormData();
    dummyDomain.append('Name', 'Probe');
    dummyDomain.append('Phone', '(416) 832-7474');
    dummyDomain.append('Email', 'probe@example.com');
    const dummyRes = validateLeadForm(dummyDomain, 'quote');
    expect(dummyRes.ok).toBe(false);
    if (!dummyRes.ok) expect(dummyRes.code).toBe('blocked_test_domain');

    // SQLi probe payloads must be rejected with sqli_probe code
    const sqli = new FormData();
    sqli.append('Name', "x' OR SLEEP(5)-- -");
    sqli.append('Phone', '(416) 832-7474');
    sqli.append('Email', 'real@gmail.com');
    const sqliRes = validateLeadForm(sqli, 'quote');
    expect(sqliRes.ok).toBe(false);
    if (!sqliRes.ok) expect(sqliRes.code).toBe('sqli_probe');

    // Fake / too-short phone numbers must be rejected
    const fakePhone = new FormData();
    fakePhone.append('Name', 'Fake Caller');
    fakePhone.append('Phone', '5555555555');
    fakePhone.append('Email', 'real@gmail.com');
    expect(validateLeadForm(fakePhone, 'quote').ok).toBe(false);

    expect(isDisallowedEmailDomain('probe@example.com')).toBe(true);
    expect(isDisallowedEmailDomain('bot@test.com')).toBe(true);
    expect(isDisallowedEmailDomain('hello@dcamoving.ca')).toBe(false);
    expect(isValidPhone('(416) 832-7474')).toBe(true);
    expect(isValidPhone('+1 647-685-5734')).toBe(true);
    expect(isValidPhone('5555555555')).toBe(false);
    expect(isValidPhone('000-000-0000')).toBe(false);
    expect(isValidPhone('12345')).toBe(false);
    expect(hasSqlInjectionPattern("x' OR SLEEP(9)-- -")).toBe(true);
    expect(hasSqlInjectionPattern('Satya Srikanth')).toBe(false);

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

describe('security telemetry and B2B spam risk classification', () => {
  it('extracts decoded Vercel geo/ASN headers and renders safe internal HTML', () => {
    const req = new Request('https://dcamoving.ca/api/quote', {
      method: 'POST',
      headers: {
        'x-vercel-forwarded-for': '198.51.100.42',
        'x-vercel-ip-city': 'North%20York',
        'x-vercel-ip-country-region': 'ON',
        'x-vercel-ip-country': 'CA',
        'x-vercel-ip-as-number': '812',
        'user-agent': 'Mozilla/5.0 <script>alert(1)</script>',
        referer: 'https://dcamoving.ca/white-glove',
      },
    });

    const t = extractRequestTelemetry(req);
    expect(t.ip).toBe('198.51.100.42');
    expect(t.city).toBe('North York');
    expect(t.region).toBe('ON');
    expect(t.country).toBe('CA');
    expect(t.asn).toBe('AS812');
    expect(isPublicRoutableIp('198.51.100.42')).toBe(true);
    expect(isPublicRoutableIp('127.0.0.1')).toBe(false);
    expect(isPublicRoutableIp('192.168.1.5')).toBe(false);

    const html = renderTelemetryHtmlBlock(t, { riskReasons: ['B2B AI receptionist pitch'] });
    expect(html).toContain('North York, ON, CA');
    expect(html).toContain('https://ipinfo.io/198.51.100.42');
    expect(html).toContain('AS812');
    expect(html).not.toContain('<script>');
    expect(html).toContain('Flagged as Possible Spam');
  });

  it('flags B2B cold-pitch spam while keeping genuine GTA moving leads clean', () => {
    const aiSpam = assessLeadSubmissionRisk(
      {
        Origin: '26 Alberta Drive, Vaughan, Ontario L4K 5A3',
        Destination: '26 Alberta Drive, Vaughan, Ontario L4K 5A3',
        Additional_Context: "I'm Ray from AlloEva. We built Eva, a 24/7 AI receptionist.",
      },
      'estate',
    );
    expect(aiSpam.suspicious).toBe(true);
    expect(aiSpam.reasons.length).toBeGreaterThanOrEqual(2);

    const vaSpam = assessLeadSubmissionRisk(
      {
        Notes: 'We give you a trained Virtual Assistant at a fraction of the cost. To unsubscribe, reply STOP.',
      },
      'quote',
    );
    expect(vaSpam.suspicious).toBe(true);

    const realLead = assessLeadSubmissionRisk(
      {
        Move_From: '88 Bathurst St, Toronto',
        Move_To: '225 Webb Drive, Mississauga',
        Move_Date: '2027-01-07',
        Notes: '2 bedroom condo, elevator booked from 9am to noon.',
      },
      'quote',
    );
    expect(realLead.suspicious).toBe(false);
    expect(realLead.reasons).toHaveLength(0);
  });

  it('validates trade partner inquiries and strips free-text notes from trade receipts', () => {
    const fd = new FormData();
    fd.append('Name', 'Elena Vance');
    fd.append('Company', 'Vance Interiors');
    fd.append('Email', 'elena@vanceinteriors.ca');
    fd.append('Phone', '(416) 555-0199');
    fd.append('Trade_Type', 'Interior Designer / Studio');
    fd.append('Service_Needed', 'White-Glove Delivery & Placement');
    fd.append('Pickup_Location', 'Castlefield Design District');
    fd.append('Delivery_Location', 'Rosedale, Toronto');
    fd.append('Notes', 'Marble console + 2 armchairs <script>alert(1)</script>');

    const ok = validateLeadForm(fd, 'trade');
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.htmlSummary).toContain('Vance Interiors');
      expect(ok.htmlSummary).not.toContain('<script>');
      expect(ok.customerHtmlSummary).not.toContain('Marble console');
    }

    const missingCompany = new FormData();
    missingCompany.append('Name', 'Elena');
    missingCompany.append('Email', 'elena@vanceinteriors.ca');
    missingCompany.append('Phone', '(416) 555-0199');
    missingCompany.append('Trade_Type', 'Interior Designer / Studio');
    missingCompany.append('Service_Needed', 'Install Day Support');
    expect(validateLeadForm(missingCompany, 'trade').ok).toBe(false);
  });
});
