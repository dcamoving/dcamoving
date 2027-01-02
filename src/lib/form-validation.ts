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

export function isValidEmail(value: string): boolean {
  if (!value || value.length > 254) return false;
  if (value.includes('..')) return false;
  return STRICT_EMAIL_REGEX.test(value);
}

interface FieldRule {
  label: string;
  required?: boolean;
  maxLength: number;
  type?: 'email';
  excludeFromCustomerReceipt?: boolean;
}

const QUOTE_FIELD_RULES: Record<string, FieldRule> = {
  Name: { label: 'Name', required: true, maxLength: 120 },
  Phone: { label: 'Phone', required: true, maxLength: 40 },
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
  Phone: { label: 'Contact Number', required: true, maxLength: 40 },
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

export interface ValidatedFormResult {
  ok: true;
  fields: Record<string, string>;
  htmlSummary: string;
  customerHtmlSummary: string;
}

export interface ValidationErrorResult {
  ok: false;
  error: string;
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
  kind: 'quote' | 'estate',
): ValidatedFormResult | ValidationErrorResult {
  const rules = kind === 'estate' ? ESTATE_FIELD_RULES : QUOTE_FIELD_RULES;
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

    if (str && rule.type === 'email' && !isValidEmail(str)) {
      return { ok: false, error: 'Please provide a valid email address.' };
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
