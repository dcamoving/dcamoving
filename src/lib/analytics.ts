'use client';

import { sendGAEvent } from '@next/third-parties/google';

function emitEvent(eventName: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined' || !process.env.NEXT_PUBLIC_GA_ID) return;
  try {
    sendGAEvent('event', eventName, params);
  } catch {
    // Ignore analytics errors so user flows are never disrupted
  }
}

export function trackQuoteStep(formLocation: string, step: number | 'human_check') {
  emitEvent('quote_step_view', {
    form_location: formLocation,
    step: String(step),
  });
}

export function trackHumanCheckComplete(formLocation: string) {
  emitEvent('human_check_complete', {
    form_location: formLocation,
  });
}

export function trackQuoteSubmitted(
  formLocation: string,
  homeSize?: string,
  contactMethod?: string,
) {
  const params: Record<string, string> = {
    form_location: formLocation,
    lead_type: 'standard_quote',
  };
  if (homeSize) params.home_size = homeSize;
  if (contactMethod) params.contact_method = contactMethod;

  emitEvent('generate_lead', params);
  emitEvent('quote_submitted', params);
}

export function trackEstateSubmitted(relocationType?: string) {
  const params: Record<string, string> = {
    form_location: 'white_glove',
    lead_type: 'estate_consultation',
  };
  if (relocationType) params.relocation_type = relocationType;

  emitEvent('generate_lead', params);
  emitEvent('estate_consultation_submitted', params);
}

export function trackTradeSubmitted(tradeType?: string, serviceNeeded?: string) {
  const params: Record<string, string> = {
    form_location: 'trade',
    lead_type: 'trade_partner_inquiry',
  };
  if (tradeType) params.trade_type = tradeType;
  if (serviceNeeded) params.service_needed = serviceNeeded;

  emitEvent('generate_lead', params);
  emitEvent('trade_inquiry_submitted', params);
}

export function trackFormError(formLocation: string, statusCode: number) {
  emitEvent('quote_form_error', {
    form_location: formLocation,
    status_code: statusCode,
  });
}

export function trackPhoneClick(location: string) {
  emitEvent('phone_click', { click_location: location });
}

export function trackEmailClick(location: string) {
  emitEvent('email_click', { click_location: location });
}

export function trackReviewsClick(location: string) {
  emitEvent('google_reviews_click', { click_location: location });
}

export function trackWhiteGloveCtaClick(location: string) {
  emitEvent('white_glove_cta_click', { click_location: location });
}
