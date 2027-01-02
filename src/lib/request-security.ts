export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
} as const;

export function getSigningSecret(): string {
  const secret = process.env.HUMAN_CHECK_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('HUMAN_CHECK_SECRET must be configured in production (minimum 16 characters).');
  }
  return 'dca-moving-local-dev-signing-secret';
}

const ALLOWED_PROD_HOSTS = new Set([
  'dcamoving.ca',
  'www.dcamoving.ca',
  'dcamoving.com',
  'www.dcamoving.com',
]);

export function verifySameOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    return true;
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  const hostHeader = request.headers.get('host')?.toLowerCase();
  if (hostHeader && parsedOrigin.host.toLowerCase() === hostHeader) {
    return true;
  }

  if (parsedOrigin.protocol === 'https:' && ALLOWED_PROD_HOSTS.has(parsedOrigin.hostname.toLowerCase())) {
    return true;
  }

  if (
    process.env.NODE_ENV !== 'production' &&
    (parsedOrigin.hostname === 'localhost' || parsedOrigin.hostname === '127.0.0.1')
  ) {
    return true;
  }

  return false;
}

export function isRequestTooLarge(request: Request, maxBytes: number): boolean {
  const contentLength = request.headers.get('content-length');
  if (!contentLength) return false;
  const parsed = Number(contentLength);
  return Number.isFinite(parsed) && parsed > maxBytes;
}

export function hasFormContentType(request: Request): boolean {
  const ct = (request.headers.get('content-type') || '').toLowerCase();
  return ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded');
}

export function sanitizeInboundHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form|meta|link|base)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|meta|link|base)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, '$1=$2#$2');
}
