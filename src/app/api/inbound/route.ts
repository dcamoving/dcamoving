import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { escapeHtml, sanitizeHeaderValue } from '@/lib/form-validation';

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
    const resend = getResendClient();
    if (!webhookSecret || !resend) {
      console.error('Inbound webhook is not configured (missing RESEND_WEBHOOK_SECRET or RESEND_API_KEY)');
      return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
    }

    const svixId = request.headers.get('svix-id');
    const svixTimestamp = request.headers.get('svix-timestamp');
    const svixSignature = request.headers.get('svix-signature');

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json({ error: 'Missing webhook signature headers' }, { status: 401 });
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
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
    }

    if (payload.type === 'email.received') {
      const emailId = payload.data.email_id;

      if (!emailId) {
        return NextResponse.json({ error: 'Missing email_id' }, { status: 400 });
      }

      const { data: fullEmail, error: fetchError } = await resend.emails.receiving.get(emailId);

      if (fetchError || !fullEmail) {
        console.error('Error fetching email details:', fetchError);
        return NextResponse.json({ error: 'Failed to fetch email from Resend' }, { status: 500 });
      }

      const safeFrom = escapeHtml(fullEmail.from || '');
      const safeTo = escapeHtml((fullEmail.to || []).join(', '));
      const safeDate = escapeHtml(new Date(fullEmail.created_at).toLocaleString('en-CA'));
      const safeSubject = sanitizeHeaderValue(fullEmail.subject || '(No subject)');
      const safeReplyTo = sanitizeHeaderValue(fullEmail.from || '');
      const safeBody =
        fullEmail.html ||
        `<p style="white-space: pre-wrap;">${escapeHtml(fullEmail.text || '')}</p>`;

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
        return NextResponse.json({ error: 'Failed to forward email' }, { status: 500 });
      }

      return NextResponse.json({ message: 'Email forwarded successfully' }, { status: 200 });
    }

    return NextResponse.json({ message: 'Event ignored' }, { status: 200 });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ error: 'Failed to process webhook' }, { status: 500 });
  }
}
