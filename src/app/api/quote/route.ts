import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { consumeHumanToken, verifyHumanToken } from '@/lib/human-check';
import {
  escapeHtml,
  sanitizeHeaderValue,
  validateLeadForm,
} from '@/lib/form-validation';
import {
  acquireSubmissionSlot,
  releaseSubmissionSlot,
  setRateLimitCookie,
  RATE_LIMIT_ERROR_MESSAGE,
} from '@/lib/rate-limit';
import {
  NO_STORE_HEADERS,
  verifySameOrigin,
  isRequestTooLarge,
  hasFormContentType,
} from '@/lib/request-security';
import {
  assessLeadSubmissionRisk,
  extractRequestTelemetry,
  renderTelemetryHtmlBlock,
  scheduleBlockedAttempt,
} from '@/lib/security-telemetry';

const MAX_FORM_BYTES = 32 * 1024;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function POST(request: Request) {
  let slotAcquired = false;
  try {
    if (!verifySameOrigin(request)) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'csrf_origin_blocked',
        statusCode: 403,
      });
      return NextResponse.json(
        { error: 'Forbidden origin.' },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }

    if (isRequestTooLarge(request, MAX_FORM_BYTES)) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'payload_too_large',
        statusCode: 413,
      });
      return NextResponse.json(
        { error: 'Submission is too large. Please shorten your message.' },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    if (!hasFormContentType(request)) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'invalid_content_type',
        statusCode: 415,
      });
      return NextResponse.json(
        { error: 'Unsupported content type.' },
        { status: 415, headers: NO_STORE_HEADERS },
      );
    }

    const formData = await request.formData();

    // Honeypot check: silently succeed without sending email if bot filled hidden field
    const honeypot = formData.get('Website_URL');
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'honeypot_tripped',
        statusCode: 200,
        formData,
        detail: 'Hidden Website_URL field filled',
      });
      return NextResponse.json(
        { message: 'Estimate request received successfully!' },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }

    // Check human token validity (non-consuming) before input validation
    const humanToken = formData.get('Human_Check_Token');
    if (!verifyHumanToken(humanToken)) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'missing_or_invalid_human_token',
        statusCode: 400,
        formData,
      });
      return NextResponse.json(
        { error: 'Please complete the human verification check before submitting.' },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    // Validate fields BEFORE burning single-use token or rate-limit slot
    const validation = validateLeadForm(formData, 'quote');
    if (!validation.ok) {
      const reason =
        validation.code === 'blocked_test_domain'
          ? 'blocked_test_domain'
          : validation.code === 'sqli_probe'
            ? 'sqli_probe'
            : 'validation_rejected';
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason,
        statusCode: 400,
        formData,
        detail: validation.error,
      });
      return NextResponse.json(
        { error: validation.error },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    // Atomically reserve 12-hour submission slot (prevents TOCTOU race condition)
    slotAcquired = await acquireSubmissionSlot(request);
    if (!slotAcquired) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'rate_limited',
        statusCode: 429,
        formData,
      });
      return NextResponse.json(
        { error: RATE_LIMIT_ERROR_MESSAGE },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    // Consume single-use server-signed human check token
    if (!(await consumeHumanToken(humanToken))) {
      await releaseSubmissionSlot(request);
      slotAcquired = false;
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/quote',
        reason: 'replayed_human_token',
        statusCode: 400,
        formData,
      });
      return NextResponse.json(
        { error: 'Verification already used or expired. Please slide to verify again.' },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const { fields, htmlSummary, customerHtmlSummary } = validation;
    const resend = getResendClient();
    if (!resend) {
      await releaseSubmissionSlot(request);
      slotAcquired = false;
      console.error('RESEND_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Unable to send your request right now. Please call (416) 832-7474.' },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }

    const safeNameSubject = sanitizeHeaderValue(fields.Name || 'a customer');
    const safeNameHtml = escapeHtml(fields.Name || 'there');
    const safeReplyTo = sanitizeHeaderValue(fields.Email);
    const telemetry = extractRequestTelemetry(request);
    const risk = assessLeadSubmissionRisk(fields, 'quote');
    const ownerSubjectPrefix = risk.suspicious ? '[POSSIBLE SPAM] ' : '';
    const telemetryHtml = renderTelemetryHtmlBlock(telemetry, {
      riskReasons: risk.reasons,
    });

    const { error } = await resend.emails.send({
      from: 'DCA Moving <hello@dcamoving.ca>',
      to: ['dcamoving@gmail.com'],
      replyTo: safeReplyTo,
      subject: `${ownerSubjectPrefix}New Moving Estimate Request from ${safeNameSubject}`,
      html: `<h2>New Estimate Request Details</h2><div style="font-family: Arial, sans-serif; line-height: 1.6;">${htmlSummary}</div>${telemetryHtml}`,
    });

    if (error) {
      await releaseSubmissionSlot(request);
      slotAcquired = false;
      console.error('Resend API Error:', error);
      return NextResponse.json(
        { error: 'Unable to send your request right now. Please call (416) 832-7474.' },
        { status: 502, headers: NO_STORE_HEADERS },
      );
    }

    // Send confirmation email to the customer (omits free-text notes & skipped when flagged as spam)
    if (!risk.suspicious) {
      const { error: customerEmailError } = await resend.emails.send({
        from: 'DCA Moving <hello@dcamoving.ca>',
        to: [safeReplyTo],
        replyTo: 'hello@dcamoving.ca',
        subject: "You're one step closer to a stress-free move! 🚚",
        html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
          <div style="text-align: center; padding: 30px 0; border-bottom: 2px solid #f59e0b;">
            <h2 style="color: #020617; margin-bottom: 0; font-weight: 300; letter-spacing: 1px;">DCA <span style="color: #f59e0b;">Moving</span></h2>
            <p style="font-size: 14px; color: #64748b; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px;">Moving Estimate Request</p>
          </div>
          
          <div style="padding: 30px 20px;">
            <p style="font-size: 18px; margin-top: 0; color: #0f172a;">Hi ${safeNameHtml},</p>
            
            <p style="font-size: 16px;">Thanks for reaching out to DCA Moving! We have received your estimate request and our team is already reviewing the details. Moving can be overwhelming, but you've just taken the best first step toward a seamless, zero-drama transition.</p>
            
            <div style="background-color: #f8fafc; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
              <p style="font-size: 16px; margin-top: 0; font-weight: bold;">What happens next?</p>
              <ul style="font-size: 16px; padding-left: 20px; color: #334155; margin-bottom: 0;">
                <li style="margin-bottom: 10px;">Denis or one of our relocation specialists will personally review your move details.</li>
                <li style="margin-bottom: 10px;">We will prepare a transparent, no-obligation hourly estimate tailored specifically to your needs.</li>
                <li>We'll reach out to you shortly (usually within a few hours) via your preferred contact method.</li>
              </ul>
            </div>

            <div style="padding-top: 10px;">
              <h3 style="color: #0f172a; font-weight: 500;">Here is a summary of your request:</h3>
              <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 4px; padding: 20px; font-size: 15px; color: #475569;">
                ${customerHtmlSummary}
              </div>
            </div>

            <p style="font-size: 16px; margin-top: 30px;">If you remember any additional details you'd like us to know, or if you have immediate questions, simply <strong>reply to this email</strong> and it will go directly to our team.</p>
            
            <p style="font-size: 16px; margin-top: 20px;">We look forward to taking the heavy lifting off your shoulders!</p>
            
            <p style="font-size: 16px; color: #475569; margin-top: 40px;">
              Warm regards,<br/>
              <strong style="color: #0f172a;">Denis &amp; The DCA Moving Team</strong><br/>
              <span style="font-size: 14px;">Toronto's Top-Rated Movers &middot; (416) 832-7474</span>
            </p>
          </div>
          
          <div style="text-align: center; padding: 20px; background-color: #020617; color: #94a3b8; font-size: 12px;">
            DCA Moving &middot; hello@dcamoving.ca &middot; dcamoving.ca
          </div>
        </div>
      `,
      });

      if (customerEmailError) {
        console.error('Resend API Error (Customer Email):', customerEmailError);
      }
    }

    const response = NextResponse.json(
      { message: 'Estimate request received successfully!' },
      { status: 200, headers: NO_STORE_HEADERS },
    );
    setRateLimitCookie(response);
    return response;
  } catch (error) {
    if (slotAcquired) {
      await releaseSubmissionSlot(request);
    }
    console.error('Error parsing estimate request:', error);
    return NextResponse.json(
      { error: 'Failed to process request. Please try again or call (416) 832-7474.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
