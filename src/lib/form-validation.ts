export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim();
}

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const DISALLOWED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'localhost',
  'invalid',
]);

const DISALLOWED_EMAIL_TLDS = ['.example', '.invalid', '.test', '.localhost'];

const FAKE_PHONE_DIGITS = new Set([
  '0000000000',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '1234567890',
  '0123456789',
  '5550001111',
]);

const SQLI_PROBE_REGEX =
  /(?:'\s*or\s+sleep\s*\(|union\s+(?:all\s+)?select\b|;\s*drop\s+table\b|--\s*-|\bwaitfor\s+delay\b|\bbenchmark\s*\()/i;

export function isValidEmail(value: string): boolean {
  if (!value || value.length > 254) return false;
  if (value.includes('..')) return false;
  return STRICT_EMAIL_REGEX.test(value);
}

export function isDisallowedEmailDomain(email: string): boolean {
  const atIdx = email.lastIndexOf('@');
  if (atIdx < 0) return false;
  const domain = email.slice(atIdx + 1).toLowerCase().trim();
  if (DISALLOWED_EMAIL_DOMAINS.has(domain)) return true;
  return DISALLOWED_EMAIL_TLDS.some((tld) => domain.endsWith(tld));
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return false;
  const national10 = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (FAKE_PHONE_DIGITS.has(national10)) return false;
  if (/^(\d)\1{9,}$/.test(national10)) return false;
  return true;
}

export function hasSqlInjectionPattern(value: string): boolean {
  return SQLI_PROBE_REGEX.test(value);
}

interface FieldRule {
  label: string;
  required?: boolean;
  maxLength: number;
  type?: 'email' | 'phone';
  excludeFromCustomerReceipt?: boolean;
}

const QUOTE_FIELD_RULES: Record<string, FieldRule> = {
  Name: { label: 'Name', required: true, maxLength: 120 },
  Phone: { label: 'Phone', required: true, maxLength: 40, type: 'phone' },
  Email: { label: 'Email', required: true, maxLength: 254, type: 'email' },
  Move_Date: { label: 'Move Date', maxLength: 40 },
  Move_From: { label: 'Moving From', maxLength: 200 },
  Move_To: { label: 'Moving To', maxLength: 200 },
  Home_Size: { label: 'Home Size', maxLength: 60 },
  Contact_Method: { label: 'Preferred Contact Method', maxLength: 40 },
  Notes: { label: 'Additional Notes', maxLength: 2000, excludeFromCustomerReceipt: true },
};

const ESTATE_FIELD_RULES: Record<string, FieldRule> = {
  Name: { label: 'Name or Representative', required: true, maxLength: 120 },
  Phone: { label: 'Contact Number', required: true, maxLength: 40, type: 'phone' },
  Email: { label: 'Email Address', required: true, maxLength: 254, type: 'email' },
  Nature_of_Relocation: { label: 'Nature of Relocation', maxLength: 120 },
  Origin: { label: 'Origin Location', required: true, maxLength: 200 },
  Destination: { label: 'Destination Location', required: true, maxLength: 200 },
  Target_Date: { label: 'Target Timeframe', maxLength: 100 },
  Additional_Context: {
    label: 'Additional Context',
    maxLength: 2000,
    excludeFromCustomerReceipt: true,
  },
};

const TRADE_FIELD_RULES: Record<string, FieldRule> = {
  Name: { label: 'Full Name', required: true, maxLength: 120 },
  Company: { label: 'Company / Studio', required: true, maxLength: 160 },
  Phone: { label: 'Phone Number', required: true, maxLength: 40, type: 'phone' },
  Email: { label: 'Email Address', required: true, maxLength: 254, type: 'email' },
  Trade_Type: { label: 'Trade Category', required: true, maxLength: 80 },
  Service_Needed: { label: 'Service Needed', required: true, maxLength: 120 },
  Pickup_Location: { label: 'Pickup Area or Address', maxLength: 200 },
  Delivery_Location: { label: 'Delivery Area or Address', maxLength: 200 },
  Preferred_Date: { label: 'Preferred Date or Window', maxLength: 100 },
  COI_Required: { label: 'COI Required', maxLength: 40 },
  Notes: {
    label: 'Items, Access Notes & Extra Stops',
    maxLength: 2000,
    excludeFromCustomerReceipt: true,
  },
};

export interface ValidatedFormResult {
  ok: true;
  fields: Record<string, string>;
  htmlSummary: string;
  customerHtmlSummary: string;
}

export interface ValidationErrorResult {
  ok: false;
  error: string;
  code?: 'blocked_test_domain' | 'sqli_probe' | 'invalid_input';
}

function renderSummary(
  rules: Record<string, FieldRule>,
  fields: Record<string, string>,
  forCustomer: boolean,
): string {
  return Object.entries(rules)
    .filter(([key, rule]) => key in fields && (!forCustomer || !rule.excludeFromCustomerReceipt))
    .map(([key, rule]) => {
      const safeLabel = escapeHtml(rule.label);
      const safeValue = escapeHtml(fields[key]).replace(/\r?\n/g, '<br/>');
      return `<p style="margin: 0 0 12px 0;"><strong>${safeLabel}:</strong><br/>${safeValue}</p>`;
    })
    .join('');
}

export function validateLeadForm(
  formData: FormData,
  kind: 'quote' | 'estate' | 'trade',
): ValidatedFormResult | ValidationErrorResult {
  const rules =
    kind === 'estate'
      ? ESTATE_FIELD_RULES
      : kind === 'trade'
        ? TRADE_FIELD_RULES
        : QUOTE_FIELD_RULES;
  const fields: Record<string, string> = {};

  for (const [key, rule] of Object.entries(rules)) {
    const raw = formData.get(key);
    const str = typeof raw === 'string' ? raw.trim() : '';

    if (rule.required && !str) {
      return { ok: false, error: `Please provide your ${rule.label.toLowerCase()}.` };
    }

    if (str.length > rule.maxLength) {
      return {
        ok: false,
        error: `${rule.label} is too long (maximum ${rule.maxLength} characters).`,
      };
    }

    if (str && hasSqlInjectionPattern(str)) {
      return {
        ok: false,
        error: `Please provide a valid ${rule.label.toLowerCase()}.`,
        code: 'sqli_probe',
      };
    }

    if (str && rule.type === 'email') {
      if (!isValidEmail(str)) {
        return { ok: false, error: 'Please provide a valid email address.', code: 'invalid_input' };
      }
      if (isDisallowedEmailDomain(str)) {
        return {
          ok: false,
          error: 'Please provide a valid personal or business email address.',
          code: 'blocked_test_domain',
        };
      }
    }

    if (str && rule.type === 'phone' && !isValidPhone(str)) {
      return {
        ok: false,
        error: 'Please provide a valid 10-digit phone number.',
        code: 'invalid_input',
      };
    }

    if (str) {
      fields[key] = str;
    }
  }

  return {
    ok: true,
    fields,
    htmlSummary: renderSummary(rules, fields, false),
    customerHtmlSummary: renderSummary(rules, fields, true),
  };
}
