import crypto from 'crypto';
import { after } from 'next/server';
import { Resend } from 'resend';
import { escapeHtml, sanitizeHeaderValue } from '@/lib/form-validation';
import { getClientIp, getRedisConfig } from '@/lib/rate-limit';
import { getSigningSecret } from '@/lib/request-security';

const REDIS_TIMEOUT_MS = 2500;
const WEBHOOK_TIMEOUT_MS = 2500;
const REDIS_LOG_KEY = 'security:blocked_events';
const REDIS_LOG_MAX_ITEMS = 500;
const REDIS_LOG_TTL_SECONDS = 90 * 24 * 60 * 60; // 90 days

const IP_ALERT_COOLDOWN_SECONDS = 6 * 60 * 60; // max 1 alert per IP every 6 hours
const GLOBAL_ALERT_WINDOW_SECONDS = 24 * 60 * 60; // max 6 alerts per 24 hours globally
const GLOBAL_ALERT_MAX_PER_WINDOW = 6;

const memoryIpAlertMap = new Map<string, number>();
let memoryGlobalAlertWindow = { count: 0, resetAtMs: 0 };

export type BlockReason =
  | 'csrf_origin_blocked'
  | 'payload_too_large'
  | 'invalid_content_type'
  | 'honeypot_tripped'
  | 'missing_or_invalid_human_token'
  | 'replayed_human_token'
  | 'blocked_test_domain'
  | 'sqli_probe'
  | 'validation_rejected'
  | 'rate_limited'
  | 'human_check_burst_limited';

const HIGH_SIGNAL_ALERT_REASONS = new Set<BlockReason>([
  'csrf_origin_blocked',
  'honeypot_tripped',
  'missing_or_invalid_human_token',
  'replayed_human_token',
  'blocked_test_domain',
  'sqli_probe',
  'rate_limited',
  'human_check_burst_limited',
]);

export interface RequestTelemetry {
  timestampIso: string;
  timestampToronto: string;
  ip: string;
  city: string;
  region: string;
  country: string;
  postalCode: string;
  timezone: string;
  asn: string;
  userAgent: string;
  origin: string;
  referer: string;
  acceptLanguage: string;
  secFetchSite: string;
  secChUa: string;
  vercelId: string;
}

export interface LeadRiskAssessment {
  suspicious: boolean;
  reasons: string[];
}

function safeDecodeHeader(value: string | null, maxLen = 120): string {
  if (!value) return '';
  let decoded = value.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw trimmed header if percent-encoding is malformed
  }
  return sanitizeHeaderValue(decoded).slice(0, maxLen);
}

function formatTorontoTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function isPublicRoutableIp(ip: string): boolean {
  if (!ip || ip === 'unknown') return false;
  const cleaned = ip.replace(/^::ffff:/i, '');
  if (
    cleaned === '127.0.0.1' ||
    cleaned === '::1' ||
    cleaned.startsWith('10.') ||
    cleaned.startsWith('192.168.') ||
    cleaned.startsWith('169.254.') ||
    cleaned.startsWith('fc') ||
    cleaned.startsWith('fd') ||
    cleaned.startsWith('fe80:')
  ) {
    return false;
  }
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(cleaned)) return false;
  return /^[0-9a-fA-F:.]{3,45}$/.test(cleaned);
}

export function extractRequestTelemetry(request: Request): RequestTelemetry {
  const now = new Date();
  const rawAsn = safeDecodeHeader(request.headers.get('x-vercel-ip-as-number'), 32);
  const asn = rawAsn ? (rawAsn.toUpperCase().startsWith('AS') ? rawAsn.toUpperCase() : `AS${rawAsn}`) : '';

  return {
    timestampIso: now.toISOString(),
    timestampToronto: formatTorontoTime(now),
    ip: getClientIp(request),
    city: safeDecodeHeader(request.headers.get('x-vercel-ip-city'), 80),
    region: safeDecodeHeader(request.headers.get('x-vercel-ip-country-region'), 40),
    country: safeDecodeHeader(request.headers.get('x-vercel-ip-country'), 16),
    postalCode: safeDecodeHeader(request.headers.get('x-vercel-ip-postal-code'), 24),
    timezone: safeDecodeHeader(request.headers.get('x-vercel-ip-timezone'), 64),
    asn,
    userAgent: safeDecodeHeader(request.headers.get('user-agent'), 240),
    origin: safeDecodeHeader(request.headers.get('origin'), 160),
    referer: safeDecodeHeader(request.headers.get('referer'), 200),
    acceptLanguage: safeDecodeHeader(request.headers.get('accept-language'), 80),
    secFetchSite: safeDecodeHeader(request.headers.get('sec-fetch-site'), 32),
    secChUa: safeDecodeHeader(request.headers.get('sec-ch-ua'), 160),
    vercelId: safeDecodeHeader(request.headers.get('x-vercel-id'), 80),
  };
}

export function formatLocationSummary(t: RequestTelemetry): string {
  const parts = [t.city, t.region, t.country].filter(Boolean);
  if (!parts.length) return 'Unknown location';
  return t.postalCode ? `${parts.join(', ')} (${t.postalCode})` : parts.join(', ');
}

export function extractSafePayloadSnippet(formData?: FormData): Record<string, string> {
  if (!formData) return {};
  const keys = [
    'Name',
    'Company',
    'Email',
    'Phone',
    'Trade_Type',
    'Service_Needed',
    'Move_From',
    'Move_To',
    'Origin',
    'Destination',
    'Pickup_Location',
    'Delivery_Location',
    'Website_URL',
    'Notes',
    'Additional_Context',
  ];
  const snippet: Record<string, string> = {};
  for (const key of keys) {
    const val = formData.get(key);
    if (typeof val === 'string' && val.trim().length > 0) {
      const cap = key === 'Notes' || key === 'Additional_Context' ? 240 : 120;
      snippet[key] = sanitizeHeaderValue(val).slice(0, cap);
    }
  }
  return snippet;
}

const B2B_SPAM_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'B2B AI receptionist pitch', regex: /\bai\s+receptionist\b/i },
  { label: 'Virtual assistant pitch', regex: /\b(virtual\s+assistant|vas4hire|human\s+va)\b/i },
  { label: 'Marketing unsubscribe footer', regex: /\b(to\s+unsubscribe|reply\s+stop)\b/i },
  { label: 'SEO / web redesign pitch', regex: /\b(seo\s+services|rank\s+#?1\s+on\s+google|rebuilt\s+your\s+(?:web)?site|web\s+design\s+agency)\b/i },
  { label: 'Lead-generation sales pitch', regex: /\b(lead\s+generation|book\s+a\s+(?:quick\s+)?demo|at\s+a\s+fraction\s+of\s+the\s+cost)\b/i },
];

function normalizeAddressForCompare(value?: string): string {
  return (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export function assessLeadSubmissionRisk(
  fields: Record<string, string>,
  kind: 'quote' | 'estate' | 'trade',
): LeadRiskAssessment {
  const reasons: string[] = [];
  const freeText = `${fields.Notes || ''} ${fields.Additional_Context || ''}`.trim();

  if (freeText) {
    for (const rule of B2B_SPAM_PATTERNS) {
      if (rule.regex.test(freeText)) {
        reasons.push(rule.label);
      }
    }
  }

  const fromAddr =
    kind === 'estate'
      ? fields.Origin
      : kind === 'trade'
        ? fields.Pickup_Location
        : fields.Move_From;
  const toAddr =
    kind === 'estate'
      ? fields.Destination
      : kind === 'trade'
        ? fields.Delivery_Location
        : fields.Move_To;
  const normFrom = normalizeAddressForCompare(fromAddr);
  const normTo = normalizeAddressForCompare(toAddr);
  if (normFrom.length >= 8 && normFrom === normTo) {
    reasons.push('Identical origin and destination address');
  }

  const hasUrlInNotes = /https?:\/\/|www\./i.test(freeText);
  const missingMoveDetails =
    !fromAddr && !toAddr && !fields.Move_Date && !fields.Target_Date && !fields.Preferred_Date;
  if (hasUrlInNotes && missingMoveDetails) {
    reasons.push('URL in notes with no move details');
  }

  return {
    suspicious: reasons.length > 0,
    reasons,
  };
}

export function renderTelemetryHtmlBlock(
  telemetry: RequestTelemetry,
  extra?: { riskReasons?: string[]; blockReason?: string; payloadSnippet?: Record<string, string> },
): string {
  const location = formatLocationSummary(telemetry);
  const ipEscaped = escapeHtml(telemetry.ip);
  const ipDisplay = isPublicRoutableIp(telemetry.ip)
    ? `<a href="https://ipinfo.io/${encodeURIComponent(telemetry.ip)}" style="color: #2563eb; text-decoration: underline;">${ipEscaped}</a>`
    : ipEscaped;

  const asnDisplay = telemetry.asn
    ? ` &middot; <a href="https://ipinfo.io/${encodeURIComponent(telemetry.asn)}" style="color: #2563eb; text-decoration: underline;">${escapeHtml(telemetry.asn)}</a>`
    : '';

  const rows: Array<[string, string]> = [
    ['Timestamp', escapeHtml(`${telemetry.timestampToronto} (${telemetry.timestampIso})`)],
    ['Location', escapeHtml(location)],
    ['IP / Network', `${ipDisplay}${asnDisplay}`],
  ];

  if (telemetry.timezone) rows.push(['Timezone', escapeHtml(telemetry.timezone)]);
  if (telemetry.userAgent) rows.push(['User-Agent', escapeHtml(telemetry.userAgent)]);
  if (telemetry.secChUa) rows.push(['Client Hints', escapeHtml(telemetry.secChUa)]);
  if (telemetry.acceptLanguage) rows.push(['Language', escapeHtml(telemetry.acceptLanguage)]);
  if (telemetry.referer || telemetry.origin) {
    rows.push(['Origin / Referer', escapeHtml(telemetry.referer || telemetry.origin)]);
  }
  if (telemetry.vercelId) rows.push(['Vercel Req ID', escapeHtml(telemetry.vercelId)]);
  if (extra?.blockReason) rows.push(['Defense Triggered', escapeHtml(extra.blockReason)]);

  const riskBanner =
    extra?.riskReasons && extra.riskReasons.length > 0
      ? `<div style="margin-bottom: 12px; padding: 10px 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; color: #991b1b; font-size: 13px;">
          <strong>Flagged as Possible Spam (auto-reply skipped):</strong> ${escapeHtml(extra.riskReasons.join('; '))}
         </div>`
      : '';

  const snippetEntries = Object.entries(extra?.payloadSnippet || {});
  const snippetHtml =
    snippetEntries.length > 0
      ? `<div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid #e2e8f0;">
          <strong style="display: block; margin-bottom: 6px; color: #334155;">Attempted Payload:</strong>
          ${snippetEntries
            .map(([k, v]) => `<div><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</div>`)
            .join('')}
         </div>`
      : '';

  return `
    <div style="margin-top: 24px; padding: 14px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-family: Arial, sans-serif; font-size: 12px; color: #475569; line-height: 1.55;">
      <div style="font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #0f172a; margin-bottom: 8px;">
        Submission Security Telemetry (Internal Only)
      </div>
      ${riskBanner}
      ${rows.map(([label, val]) => `<div><strong>${label}:</strong> ${val}</div>`).join('')}
      ${snippetHtml}
    </div>
  `;
}

async function shouldSendSecurityAlertEmail(ip: string, reason: BlockReason): Promise<boolean> {
  if (process.env.NODE_ENV !== 'production') return false;
  if (process.env.SECURITY_ALERT_EMAILS === 'false') return false;
  if (!HIGH_SIGNAL_ALERT_REASONS.has(reason)) return false;
  if (!process.env.RESEND_API_KEY) return false;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') return false;

  const ipHash = crypto
    .createHmac('sha256', getSigningSecret())
    .update(`secalert:${ip}`)
    .digest('hex')
    .slice(0, 24);

  const redis = getRedisConfig();
  if (redis) {
    try {
      const ipKey = `sec:alert:ip:${ipHash}`;
      const globalKey = 'sec:alert:global:24h';
      const pipeRes = await fetch(`${redis.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['SET', ipKey, '1', 'EX', String(IP_ALERT_COOLDOWN_SECONDS), 'NX'],
          ['INCR', globalKey],
          ['EXPIRE', globalKey, String(GLOBAL_ALERT_WINDOW_SECONDS), 'NX'],
        ]),
        cache: 'no-store',
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
      if (pipeRes.ok) {
        const results = (await pipeRes.json()) as Array<{ result?: string | number | null }>;
        const ipReserved = results?.[0]?.result === 'OK';
        const globalCount = Number(results?.[1]?.result ?? 0);
        return ipReserved && globalCount <= GLOBAL_ALERT_MAX_PER_WINDOW;
      }
    } catch (err) {
      console.error('Security alert Redis throttle error:', err);
    }
  }

  const now = Date.now();
  if (memoryGlobalAlertWindow.resetAtMs <= now) {
    memoryGlobalAlertWindow = { count: 0, resetAtMs: now + GLOBAL_ALERT_WINDOW_SECONDS * 1000 };
  }
  if (memoryGlobalAlertWindow.count >= GLOBAL_ALERT_MAX_PER_WINDOW) {
    return false;
  }

  for (const [k, exp] of memoryIpAlertMap.entries()) {
    if (exp <= now) memoryIpAlertMap.delete(k);
  }
  if ((memoryIpAlertMap.get(ipHash) ?? 0) > now) {
    return false;
  }

  memoryIpAlertMap.set(ipHash, now + IP_ALERT_COOLDOWN_SECONDS * 1000);
  memoryGlobalAlertWindow.count += 1;
  return true;
}

export interface BlockedAttemptInput {
  request: Request;
  endpoint: '/api/quote' | '/api/estate-quote' | '/api/trade-inquiry' | '/api/human-check';
  reason: BlockReason;
  statusCode: number;
  formData?: FormData;
  detail?: string;
}

export async function recordBlockedAttempt(input: BlockedAttemptInput): Promise<void> {
  const telemetry = extractRequestTelemetry(input.request);
  const payloadSnippet = extractSafePayloadSnippet(input.formData);
  const event = {
    type: 'security_block',
    endpoint: input.endpoint,
    reason: input.reason,
    statusCode: input.statusCode,
    detail: input.detail ? sanitizeHeaderValue(input.detail).slice(0, 160) : undefined,
    telemetry,
    payloadSnippet,
  };

  // 1. Always emit structured JSON to server logs
  console.warn(JSON.stringify(event));

  // 2. Persist to Upstash Redis ring buffer (last 500 blocked events, 90-day retention)
  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redis.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['LPUSH', REDIS_LOG_KEY, JSON.stringify(event)],
          ['LTRIM', REDIS_LOG_KEY, '0', String(REDIS_LOG_MAX_ITEMS - 1)],
          ['EXPIRE', REDIS_LOG_KEY, String(REDIS_LOG_TTL_SECONDS)],
        ]),
        cache: 'no-store',
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
    } catch (err) {
      console.error('Security telemetry Redis write error:', err);
    }
  }

  // 3. Optional external webhook sink (Discord/Slack/Better Stack/SIEM)
  const webhookUrl = process.env.SECURITY_LOG_WEBHOOK_URL?.trim();
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `[DCA Security Block] ${input.reason} on ${input.endpoint} | IP: ${telemetry.ip} (${formatLocationSummary(telemetry)}${telemetry.asn ? `, ${telemetry.asn}` : ''})`,
          event,
        }),
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });
    } catch (err) {
      console.error('Security telemetry webhook error:', err);
    }
  }

  // 4. Strictly throttled Resend security alert email (works out-of-the-box on Hobby)
  if (await shouldSendSecurityAlertEmail(telemetry.ip, input.reason)) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const location = formatLocationSummary(telemetry);
      const safeSubject = sanitizeHeaderValue(
        `[SECURITY BLOCK] ${input.reason} on ${input.endpoint} from ${telemetry.ip} (${location})`,
      ).slice(0, 180);
      const blockSummary = input.detail ? `${input.reason} — ${input.detail}` : input.reason;

      await resend.emails.send({
        from: 'DCA Moving Security <hello@dcamoving.ca>',
        to: ['dcamoving@gmail.com'],
        subject: safeSubject,
        html: `
          <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6; max-width: 640px;">
            <h2 style="margin: 0 0 8px 0; color: #991b1b;">Blocked Suspicious Submission</h2>
            <p style="margin: 0 0 12px 0; font-size: 14px; color: #334155;">
              Your site automatically blocked a suspicious request to <code>${escapeHtml(input.endpoint)}</code> (HTTP ${input.statusCode}).
              Further alerts from this IP are throttled for 6 hours (and capped at ${GLOBAL_ALERT_MAX_PER_WINDOW} alerts/24h) so attackers can never flood your inbox.
            </p>
            ${renderTelemetryHtmlBlock(telemetry, {
              blockReason: blockSummary,
              payloadSnippet,
            })}
          </div>
        `,
      });
    } catch (err) {
      console.error('Security telemetry Resend alert error:', err);
    }
  }
}

/**
 * Schedules blocked-attempt capture using Next.js `after()` so responses stay instant,
 * with a safe fallback when invoked outside a Next.js request context (e.g. unit tests).
 */
export function scheduleBlockedAttempt(input: BlockedAttemptInput): void {
  try {
    after(async () => {
      await recordBlockedAttempt(input);
    });
  } catch {
    void recordBlockedAttempt(input).catch(() => {});
  }
}
