import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { escapeHtml, sanitizeHeaderValue } from '@/lib/form-validation';
import { getRedisConfig } from '@/lib/rate-limit';
import {
  NO_STORE_HEADERS,
  isRequestTooLarge,
  sanitizeInboundHtml,
} from '@/lib/request-security';

const MAX_WEBHOOK_BYTES = 2 * 1024 * 1024;
const DEDUPE_TTL_SECONDS = 24 * 60 * 60;
const processedEvents = new Map<string, number>();

const LOOP_BLOCKED_SENDERS = [
  'hello@dcamoving.ca',
  'dcamoving@gmail.com',
  'mailer-daemon@',
  'postmaster@',
];

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

async function markEventProcessed(eventKey: string): Promise<boolean> {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(
        `${redis.url}/set/${encodeURIComponent(eventKey)}/1?EX=${DEDUPE_TTL_SECONDS}&NX=true`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${redis.token}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(2500),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        return data?.result === 'OK';
      }
    } catch (err) {
      console.error('Inbound webhook Redis dedupe error:', err);
    }
  }

  const now = Date.now();
  for (const [k, exp] of processedEvents.entries()) {
    if (exp <= now) processedEvents.delete(k);
  }
  if (processedEvents.has(eventKey)) {
    return false;
  }
  processedEvents.set(eventKey, now + DEDUPE_TTL_SECONDS * 1000);
  return true;
}

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
    const resend = getResendClient();
    if (!webhookSecret || !resend) {
      console.error(
        'Inbound webhook is not configured (missing RESEND_WEBHOOK_SECRET or RESEND_API_KEY)',
      );
      return NextResponse.json(
        { error: 'Webhook not configured' },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    if (isRequestTooLarge(request, MAX_WEBHOOK_BYTES)) {
      return NextResponse.json(
        { error: 'Payload too large' },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    const svixId = request.headers.get('svix-id');
    const svixTimestamp = request.headers.get('svix-timestamp');
    const svixSignature = request.headers.get('svix-signature');

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json(
        { error: 'Missing webhook signature headers' },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    const rawBody = await request.text();
    let payload;
    try {
      payload = resend.webhooks.verify({
        payload: rawBody,
        headers: {
          id: svixId,
          timestamp: svixTimestamp,
          signature: svixSignature,
        },
        webhookSecret,
      });
    } catch (verifyError) {
      console.error('Invalid Resend webhook signature:', verifyError);
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    if (payload.type === 'email.received') {
      const emailId = payload.data.email_id;
      if (!emailId) {
        return NextResponse.json(
          { error: 'Missing email_id' },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }

      // Idempotency guard against duplicate Resend retries
      const isFresh = await markEventProcessed(`wh:inbound:${emailId}`);
      if (!isFresh) {
        return NextResponse.json(
          { message: 'Duplicate event ignored' },
          { status: 200, headers: NO_STORE_HEADERS },
        );
      }

      const { data: fullEmail, error: fetchError } = await resend.emails.receiving.get(emailId);
      if (fetchError || !fullEmail) {
        console.error('Error fetching email details:', fetchError);
        return NextResponse.json(
          { error: 'Failed to fetch email from Resend' },
          { status: 500, headers: NO_STORE_HEADERS },
        );
      }

      // Loop & bounce protection
      const lowerFrom = (fullEmail.from || '').toLowerCase();
      if (LOOP_BLOCKED_SENDERS.some((blocked) => lowerFrom.includes(blocked))) {
        return NextResponse.json(
          { message: 'Ignored self-sent or bounce message' },
          { status: 200, headers: NO_STORE_HEADERS },
        );
      }

      const safeFrom = escapeHtml(fullEmail.from || '');
      const safeTo = escapeHtml((fullEmail.to || []).join(', '));
      const safeDate = escapeHtml(new Date(fullEmail.created_at).toLocaleString('en-CA'));
      const safeSubject = sanitizeHeaderValue(fullEmail.subject || '(No subject)');
      const safeReplyTo = sanitizeHeaderValue(fullEmail.from || '');
      const safeBody = fullEmail.html
        ? sanitizeInboundHtml(fullEmail.html)
        : `<p style="white-space: pre-wrap;">${escapeHtml(fullEmail.text || '')}</p>`;

      const { error: sendError } = await resend.emails.send({
        from: 'DCA Moving <hello@dcamoving.ca>',
        to: ['dcamoving@gmail.com'],
        ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
        subject: `FWD: ${safeSubject}`,
        html: `
          <div style="font-family: Arial, sans-serif; margin-bottom: 20px; padding: 10px; background-color: #f4f4f5; border-left: 4px solid #0b2545;">
            <p style="margin: 0 0 5px 0;"><strong>From:</strong> ${safeFrom}</p>
            <p style="margin: 0 0 5px 0;"><strong>To:</strong> ${safeTo}</p>
            <p style="margin: 0;"><strong>Date:</strong> ${safeDate}</p>
          </div>
          <div>
            ${safeBody}
          </div>
        `,
      });

      if (sendError) {
        console.error('Error forwarding email to Gmail:', sendError);
        return NextResponse.json(
          { error: 'Failed to forward email' },
          { status: 500, headers: NO_STORE_HEADERS },
        );
      }

      return NextResponse.json(
        { message: 'Email forwarded successfully' },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(
      { message: 'Event ignored' },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
