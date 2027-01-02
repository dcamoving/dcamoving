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
        endpoint: '/api/estate-quote',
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
        endpoint: '/api/estate-quote',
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
        endpoint: '/api/estate-quote',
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
        endpoint: '/api/estate-quote',
        reason: 'honeypot_tripped',
        statusCode: 200,
        formData,
        detail: 'Hidden Website_URL field filled',
      });
      return NextResponse.json(
        { message: 'Estate consultation request received successfully!' },
        { status: 200, headers: NO_STORE_HEADERS },
      );
    }

    // Check human token validity (non-consuming) before input validation
    const humanToken = formData.get('Human_Check_Token');
    if (!verifyHumanToken(humanToken)) {
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/estate-quote',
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
    const validation = validateLeadForm(formData, 'estate');
    if (!validation.ok) {
      const reason =
        validation.code === 'blocked_test_domain'
          ? 'blocked_test_domain'
          : validation.code === 'sqli_probe'
            ? 'sqli_probe'
            : 'validation_rejected';
      scheduleBlockedAttempt({
        request,
        endpoint: '/api/estate-quote',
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
        endpoint: '/api/estate-quote',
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
        endpoint: '/api/estate-quote',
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

    const safeNameSubject = sanitizeHeaderValue(fields.Name || 'a VIP client');
    const safeNameHtml = escapeHtml(fields.Name || 'Client');
    const safeReplyTo = sanitizeHeaderValue(fields.Email);
    const telemetry = extractRequestTelemetry(request);
    const risk = assessLeadSubmissionRisk(fields, 'estate');
    const ownerSubjectPrefix = risk.suspicious ? '[POSSIBLE SPAM] ' : '';
    const telemetryHtml = renderTelemetryHtmlBlock(telemetry, {
      riskReasons: risk.reasons,
    });

    const { error } = await resend.emails.send({
      from: 'DCA Moving <hello@dcamoving.ca>',
      to: ['dcamoving@gmail.com'],
      replyTo: safeReplyTo,
      subject: `${ownerSubjectPrefix}[ESTATE LEAD] New Private Consultation Request from ${safeNameSubject}`,
      html: `<h2>New Estate Lead / Consultation Request</h2><div style="font-family: Arial, sans-serif; line-height: 1.6;">${htmlSummary}</div>${telemetryHtml}`,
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

    // Send premium confirmation email to the customer (omits free-text context & skipped when flagged as spam)
    if (!risk.suspicious) {
      const { error: customerEmailError } = await resend.emails.send({
        from: 'DCA Moving <hello@dcamoving.ca>',
        to: [safeReplyTo],
        replyTo: 'hello@dcamoving.ca',
        subject: 'Your Private Consultation Request is Confirmed | DCA Moving',
        html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
          <div style="text-align: center; padding: 30px 0; border-bottom: 2px solid #f59e0b;">
            <h2 style="color: #020617; margin-bottom: 0; font-weight: 300; letter-spacing: 1px;">DCA <span style="color: #f59e0b;">Moving</span></h2>
            <p style="font-size: 14px; color: #64748b; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px;">Private Client Services</p>
          </div>
          
          <div style="padding: 30px 20px;">
            <p style="font-size: 18px; margin-top: 0; color: #0f172a;">Dear ${safeNameHtml},</p>
            
            <p style="font-size: 16px;">Thank you for requesting a private consultation with our Estate Relocation Team. We have successfully received your inquiry and our Dedicated Relocation Director has been immediately notified.</p>
            
            <p style="font-size: 16px;">We understand that high-value transitions—whether involving fine art, complex estates, or multi-residence synchronizations—require zero-defect execution, absolute discretion, and uncompromising protection.</p>
            
            <div style="background-color: #f8fafc; border-left: 4px solid #f59e0b; padding: 20px; margin: 30px 0;">
              <p style="font-size: 16px; margin-top: 0; font-weight: bold;">What to expect next:</p>
              <ul style="font-size: 16px; padding-left: 20px; color: #334155; margin-bottom: 0;">
                <li style="margin-bottom: 10px;">Our Director will personally review your submission.</li>
                <li style="margin-bottom: 10px;">We will contact you shortly to coordinate an in-depth private consultation (either virtual or in-person).</li>
                <li>During our consultation, we will establish a precise logistical timeline tailored strictly to your parameters.</li>
              </ul>
            </div>

            <div style="padding-top: 10px;">
              <h3 style="color: #0f172a; font-weight: 500;">Summary of your inquiry:</h3>
              <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 4px; padding: 20px; font-size: 15px; color: #475569;">
                ${customerHtmlSummary}
              </div>
            </div>

            <p style="font-size: 16px; margin-top: 30px;">If there are any immediate details or non-disclosure agreements you wish to provide prior to our call, you may securely reply directly to this email.</p>
            
            <p style="font-size: 16px; margin-top: 20px;">We look forward to orchestrating a flawless transition for you.</p>
            
            <p style="font-size: 16px; color: #475569; margin-top: 40px;">
              Respectfully,<br/>
              <strong style="color: #0f172a;">Denis &amp; The DCA Moving Team</strong><br/>
              <span style="font-size: 14px;">Toronto's Premier Logistics for High-Value Assets &middot; (416) 832-7474</span>
            </p>
          </div>
          
          <div style="text-align: center; padding: 20px; background-color: #020617; color: #94a3b8; font-size: 12px;">
            DCA Moving | Private Client Services &middot; hello@dcamoving.ca
          </div>
        </div>
      `,
      });

      if (customerEmailError) {
        console.error('Resend API Error (Customer Email):', customerEmailError);
      }
    }

    const response = NextResponse.json(
      { message: 'Estate consultation request received successfully!' },
      { status: 200, headers: NO_STORE_HEADERS },
    );
    setRateLimitCookie(response);
    return response;
  } catch (error) {
    if (slotAcquired) {
      await releaseSubmissionSlot(request);
    }
    console.error('Error parsing estate request:', error);
    return NextResponse.json(
      { error: 'Failed to process request. Please try again or call (416) 832-7474.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
