const BASE_URL = process.env.VERIFY_BASE_URL || 'https://dcamoving.ca';

const failures = [];

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
    console.error(`FAIL: ${message}`);
  } else {
    console.log(`PASS: ${message}`);
  }
}

async function main() {
  // 1. Canonical redirects (only checked against default production host)
  if (BASE_URL === 'https://dcamoving.ca') {
    for (const host of ['https://www.dcamoving.ca', 'https://dcamoving.com', 'https://www.dcamoving.com']) {
      const r = await fetch(host, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(8000) });
      assert(
        r.status === 308 && r.headers.get('location') === 'https://dcamoving.ca/',
        `${host} redirects 308 -> https://dcamoving.ca/ (got ${r.status} ${r.headers.get('location')})`,
      );
    }
  }

  // 2. Primary routes return 200
  const localAreaRoutes = [
    '/movers/toronto',
    '/movers/rosedale',
    '/movers/yorkville',
    '/movers/forest-hill',
    '/movers/bridle-path',
    '/movers/lawrence-park',
    '/movers/hoggs-hollow',
    '/movers/leaside',
    '/movers/high-park',
    '/movers/etobicoke',
    '/movers/north-york',
    '/movers/vaughan',
    '/movers/kleinburg',
    '/movers/woodbridge',
    '/movers/concord',
    '/movers/thornhill',
    '/movers/richmond-hill',
    '/movers/markham',
    '/movers/stouffville',
    '/movers/king-city',
    '/movers/aurora',
    '/movers/newmarket',
    '/movers/oakville',
    '/movers/burlington',
    '/movers/mississauga',
    '/movers/mississauga-road',
    '/movers/ancaster',
    '/movers/niagara-on-the-lake',
  ];
  for (const path of ['/', '/white-glove', '/trade', '/contact', '/privacy', '/robots.txt', '/sitemap.xml', ...localAreaRoutes]) {
    const r = await fetch(`${BASE_URL}${path}`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(8000) });
    assert(r.status === 200, `GET ${path} returns 200 (got ${r.status})`);
  }

  // 2b. Branded Open Graph PNG images return 200 image/png
  for (const ogPath of ['/opengraph-image', '/white-glove/opengraph-image', '/trade/opengraph-image']) {
    const r = await fetch(`${BASE_URL}${ogPath}`, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(10000) });
    const ct = r.headers.get('content-type') || '';
    const buf = await r.arrayBuffer();
    assert(
      r.status === 200 && ct.includes('image/png') && buf.byteLength > 1000,
      `GET ${ogPath} returns 200 image/png (${buf.byteLength} bytes)`,
    );
  }

  // 2c. Vercel Web Analytics & Speed Insights same-origin endpoints return 200
  if (BASE_URL === 'https://dcamoving.ca') {
    for (const telemetryPath of ['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js']) {
      const r = await fetch(`${BASE_URL}${telemetryPath}`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(8000) });
      assert(r.status === 200, `GET ${telemetryPath} returns 200 (got ${r.status})`);
    }
  }
  for (const path of ['/index.html', '/test-voice.html', '/welcome.wav', '/preview']) {
    const r = await fetch(`${BASE_URL}${path}`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(8000) });
    assert(r.status === 404, `Removed route ${path} returns 404 (got ${r.status})`);
  }

  // 4. Security headers on homepage
  const homeRes = await fetch(BASE_URL, { signal: AbortSignal.timeout(8000) });
  const requiredHeaders = [
    'strict-transport-security',
    'content-security-policy',
    'x-frame-options',
    'x-content-type-options',
    'referrer-policy',
    'permissions-policy',
    'cross-origin-opener-policy',
    'cross-origin-resource-policy',
    'x-permitted-cross-domain-policies',
  ];
  for (const header of requiredHeaders) {
    assert(Boolean(homeRes.headers.get(header)), `Header ${header} is present`);
  }
  assert(!homeRes.headers.get('x-powered-by'), 'Header x-powered-by is stripped');
  assert(
    (homeRes.headers.get('content-security-policy') || '').includes('va.vercel-scripts.com'),
    'CSP permits va.vercel-scripts.com for Vercel Analytics & Speed Insights',
  );

  // 5. Content & SEO assertions
  const homeHtml = await homeRes.text();
  assert(homeHtml.includes('https://dcamoving.ca'), 'Homepage includes canonical https://dcamoving.ca');
  assert(homeHtml.includes('hello@dcamoving.ca'), 'Homepage includes hello@dcamoving.ca');
  assert(!homeHtml.includes('info@dcamoving.com'), 'Homepage does not contain legacy info@dcamoving.com');
  assert(homeHtml.includes('hasOfferCatalog'), 'Homepage JSON-LD includes Service OfferCatalog schema');
  assert(
    homeHtml.includes('opengraph-image') && !homeHtml.includes('og:image" content="https://images.unsplash.com'),
    'Homepage uses branded opengraph-image instead of Unsplash stock',
  );

  const wgHtml = await (await fetch(`${BASE_URL}/white-glove`, { signal: AbortSignal.timeout(8000) })).text();
  assert(!wgHtml.includes('Preview Environment'), '/white-glove has no Preview Environment banner');

  const robotsTxt = await (await fetch(`${BASE_URL}/robots.txt`, { signal: AbortSignal.timeout(8000) })).text();
  assert(robotsTxt.includes('https://dcamoving.ca/sitemap.xml'), 'robots.txt references sitemap.xml');

  const sitemapXml = await (await fetch(`${BASE_URL}/sitemap.xml`, { signal: AbortSignal.timeout(8000) })).text();
  assert(
    ['https://dcamoving.ca', '/white-glove', '/trade', '/contact', '/privacy', '/movers/toronto', '/movers/rosedale', '/movers/bridle-path', '/movers/vaughan'].every((s) =>
      sitemapXml.includes(s),
    ),
    'sitemap.xml lists all public, trade, and local GTA routes',
  );

  // 6. API security assertions
  const inboundRes = await fetch(`${BASE_URL}/api/inbound`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'email.received', data: { email_id: 'smoke-test' } }),
    signal: AbortSignal.timeout(8000),
  });
  assert(inboundRes.status === 401, `Unsigned POST /api/inbound rejected with 401 (got ${inboundRes.status})`);

  const quoteRes = await fetch(`${BASE_URL}/api/quote`, {
    method: 'POST',
    body: new FormData(),
    signal: AbortSignal.timeout(8000),
  });
  assert(quoteRes.status === 400 || quoteRes.status === 403, `Unverified POST /api/quote rejected (got ${quoteRes.status})`);

  const tradeRes = await fetch(`${BASE_URL}/api/trade-inquiry`, {
    method: 'POST',
    body: new FormData(),
    signal: AbortSignal.timeout(8000),
  });
  assert(tradeRes.status === 400 || tradeRes.status === 403, `Unverified POST /api/trade-inquiry rejected (got ${tradeRes.status})`);

  if (failures.length > 0) {
    console.error(`\n${failures.length} production verification check(s) failed.`);
    process.exit(1);
  }
  console.log('\nAll production verification checks passed!');
}

main().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
