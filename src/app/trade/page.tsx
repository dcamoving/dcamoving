import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Cormorant_Garamond } from 'next/font/google';
import TradePartnerForm from '@/components/TradePartnerForm';
import WhiteGloveFaq from '@/components/WhiteGloveFaq';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--wg-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Trade Moving for Designers, Showrooms & Realtors | DCA Moving',
  description:
    'Blanket-wrapped white-glove delivery, room-of-choice placement, and staging transfers for GTA interior designers, furniture showrooms, realtors, and stagers. Owner-operated since 2017. (416) 832-7474.',
  alternates: {
    canonical: '/trade',
  },
  openGraph: {
    title: 'Trade Partner Logistics for GTA Designers, Showrooms & Realtors | DCA Moving',
    description:
      'Wrapped white-glove delivery, multi-stop showroom pickups, install-day support, and staging transfers scheduled directly with Denis across Toronto & the GTA.',
    url: 'https://dcamoving.ca/trade',
    siteName: 'DCA Moving',
    images: [
      {
        url: '/trade/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Trade Partner Logistics for GTA Designers, Showrooms & Realtors | DCA Moving',
      },
    ],
    locale: 'en_CA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Trade Moving for GTA Designers, Showrooms & Realtors | DCA Moving',
    description:
      'Blanket-wrapped delivery, placement, and staging transfers scheduled directly with Denis across Toronto & the GTA.',
    images: ['/trade/opengraph-image'],
  },
};

const TRADE_PILLARS = [
  {
    title: 'Designers & Design Studios',
    desc: 'Install day has enough moving parts. We bring your pieces in wrapped, set them exactly where your floor plan calls for them, and clear away every bit of packaging.',
    bullets: [
      'Room-of-choice placement from your floor plan',
      'White-glove support on installation day',
      'Complete packaging and debris removal',
    ],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    title: 'Showrooms & Custom Makers',
    desc: 'Your work should arrive at your client’s home looking exactly as it did on your showroom floor. We blanket-wrap each piece and plan the route around access at both ends.',
    bullets: [
      'Blanket-wrapped delivery to your client’s room of choice',
      'Multi-stop showroom and workshop pickups',
      'Stairs, elevators, and tight turns reviewed in advance',
    ],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M7 18v2M17 18v2M3 10h18" />
      </svg>
    ),
  },
  {
    title: 'Realtors & Home Stagers',
    desc: 'Listing dates and photo shoots don’t wait. We move staging inventory in, out, and between properties on a schedule you coordinate directly with Denis.',
    bullets: [
      'Staging installations and rapid removals',
      'Property-to-property furniture transfers',
      'Timing planned around photography, showings, and closings',
    ],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    title: 'Condo & Building Coordination',
    desc: 'A missing certificate or tight elevator booking can stall an entire install. Send us the building’s rules early and we coordinate COI paperwork and dock timing with you.',
    bullets: [
      'COI paperwork coordinated to management requirements',
      'Deliveries timed around service elevator and dock windows',
      'One direct point of contact for changes: Denis',
    ],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
];

const TRADE_FAQS = [
  {
    question: 'Can you provide a Certificate of Insurance (COI) for a condo delivery?',
    answer:
      'Yes. Send us the building’s insurance requirements, named parties, and deadline as early as possible and we’ll start coordinating the same day. Please confirm with management that the certificate is on file before your booked elevator window.',
  },
  {
    question: 'Can you pick up from several showrooms or workshops in one run?',
    answer:
      'Yes. Send every pickup address, ready time, site contact, and item list, and Denis will plan the cleanest stop sequence across Castlefield, King East, Vaughan, Mississauga, or Oakville. Let us know if any vendor has strict dock hours.',
  },
  {
    question: 'How do scheduling and billing work for studios and showrooms?',
    answer:
      'You schedule directly with Denis — no dispatcher handoffs. DCA uses transparent hourly pricing; let us know upfront whether we should bill your studio/showroom or your client directly and we’ll confirm terms before booking.',
  },
  {
    question: 'How do you handle custom furniture, marble, mirrors, and fine art?',
    answer:
      'Share dimensions, finishes, and any fragile details in advance. Every piece is wrapped with heavy blankets and protective materials before entering the residence, with floor runners and doorway guards placed along the carry path.',
  },
];

const TRADE_CORRIDORS = [
  { name: 'Rosedale', slug: 'rosedale' },
  { name: 'Yorkville', slug: 'yorkville' },
  { name: 'Forest Hill', slug: 'forest-hill' },
  { name: 'Bridle Path', slug: 'bridle-path' },
  { name: "Hogg's Hollow", slug: 'hoggs-hollow' },
  { name: 'Oakville', slug: 'oakville' },
  { name: 'Vaughan', slug: 'vaughan' },
  { name: 'King City', slug: 'king-city' },
];

const tradeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://dcamoving.ca' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Trade & Designers',
          item: 'https://dcamoving.ca/trade',
        },
      ],
    },
    {
      '@type': 'Service',
      name: 'Trade Partner White-Glove Delivery & Moving',
      serviceType: 'Designer, Showroom, Realtor & Staging Logistics',
      description:
        'Blanket-wrapped white-glove delivery, room-of-choice placement, multi-stop showroom pickups, and staging transfers across Toronto & the GTA.',
      url: 'https://dcamoving.ca/trade',
      areaServed: { '@type': 'Place', name: 'Toronto & Greater Toronto Area, ON, Canada' },
      provider: { '@id': 'https://dcamoving.ca/#organization' },
    },
  ],
};

export default function TradePage() {
  return (
    <main
      id="main"
      className={`${cormorant.variable} bg-slate-950 text-slate-300 selection:bg-amber-500/30 selection:text-white`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(tradeJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Compact Top-Aligned Hero + 2-Column Trade Form */}
      <section className="relative overflow-hidden bg-slate-950" aria-label="Trade Partner Services">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop"
            alt="Luxury GTA interior installation"
            fill
            style={{ objectFit: 'cover', objectPosition: 'center' }}
            preload
          />
        </div>
        <div className="absolute inset-0 z-10 bg-slate-950/85 md:bg-gradient-to-r md:from-slate-950/96 md:via-slate-900/86 md:to-slate-900/60"></div>

        <div className="container relative z-20 flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-10 pt-8 pb-12 lg:pt-12 lg:pb-14">
          <div className="flex-1 text-white w-full lg:pr-6 lg:pt-2 min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <div className="h-[1px] w-10 bg-amber-500"></div>
              <span className="text-amber-400 uppercase tracking-widest text-xs font-semibold">
                Trade Partner Services &middot; Toronto &amp; the GTA
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light leading-tight mb-5">
              Your client sees the reveal.{' '}
              <span className="wg-serif-accent text-amber-400">We handle the move.</span>
            </h1>

            <p className="text-base md:text-lg text-slate-300 font-light leading-relaxed mb-5 max-w-xl">
              Wrapped delivery, careful placement, and packaging taken away — scheduled directly
              with Denis. Built for interior designers, luxury furniture showrooms, custom makers,
              realtors, and stagers from Castlefield and King East to Yorkville, Rosedale, and
              Oakville.
            </p>

            <div className="mb-6 rounded-xl border border-amber-500/30 bg-slate-900/75 p-4 sm:p-5 max-w-xl backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-2.5">
                What Our Trade Partnership Includes
              </p>
              <ul className="space-y-1.5 text-sm text-slate-200 font-light leading-snug">
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold" aria-hidden="true">✓</span>
                  <span>
                    <strong className="font-semibold text-white">Your brand protected in every home:</strong>{' '}
                    Denis&apos;s own vetted crew (never subcontracted brokers), full floor and wall
                    protection, and every box removed.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold" aria-hidden="true">✓</span>
                  <span>
                    <strong className="font-semibold text-white">Priority scheduling direct with Denis:</strong>{' '}
                    Locked install, photoshoot, and closing windows without dispatcher handoffs.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold" aria-hidden="true">✓</span>
                  <span>
                    <strong className="font-semibold text-white">Preferred trade terms &amp; condo COIs:</strong>{' '}
                    Bill your studio/showroom or your client directly, with fast COI coordination.
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 mb-7">
              <a href="#trade-inquiry" className="wg-cta-btn lg:hidden">
                Request Partner Rates
              </a>
              <a href="tel:+14168327474" className="btn btn--outline wg-cta-outline">
                Call Denis: (416) 832-7474
              </a>
              <a
                href="mailto:hello@dcamoving.ca?subject=White-Glove%20Trade%20Delivery%20%2F%20Partner%20Account"
                className="btn btn--outline"
              >
                Email Your Pickup List
              </a>
              <Link href="/white-glove" className="btn btn--outline">
                Full Estate Moves
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300/90 pt-4 border-t border-white/10">
              <span>5.0 ★ Google · 200+ Reviews</span>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <span>Owner-Operated Since 2017</span>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <span>Based in Concord, ON</span>
            </div>
          </div>

          <div
            id="trade-inquiry"
            className="w-full lg:w-[560px] flex-shrink-0 scroll-mt-24 min-w-0"
          >
            <TradePartnerForm />
          </div>
        </div>
      </section>

      {/* 4 Trade Partner Pillars */}
      <section className="wg-capabilities-section" aria-labelledby="trade-pillars-heading">
        <div className="wg-capabilities-glow"></div>
        <div className="container relative z-10">
          <div className="wg-capabilities-header">
            <span className="wg-eyebrow">Who We Partner With</span>
            <h2 id="trade-pillars-heading" className="wg-capabilities-title">
              Built for Quality-First Trade Partners
            </h2>
            <p className="wg-capabilities-desc">
              When your reputation rides on how a client&apos;s furniture arrives, you need the same
              owner-led care every single run — not an unpredictable third-party carrier.
            </p>
          </div>

          <div className="wg-capabilities-grid">
            {TRADE_PILLARS.map((pillar) => (
              <article key={pillar.title} className="wg-capability-card">
                <div className="wg-capability-head">
                  <div className="wg-capability-icon">{pillar.icon}</div>
                  <h3 className="wg-capability-name">{pillar.title}</h3>
                </div>
                <p className="wg-capability-text">{pillar.desc}</p>
                <ul className="wg-capability-list">
                  {pillar.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Key GTA Trade Corridors */}
      <section className="wg-section wg-section--alt" aria-labelledby="trade-areas-heading">
        <div className="container">
          <div className="wg-section-header">
            <span className="wg-eyebrow">GTA Coverage</span>
            <h2 id="trade-areas-heading" className="wg-capabilities-title">
              Serving Every High-Value GTA Corridor
            </h2>
            <p className="wg-capabilities-desc">
              Dispatched from 53 Sherwood Park Dr in Concord — minutes from Vaughan design showrooms
              and Highway 400/407 access across central Toronto, York Region, Peel, and Halton.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {TRADE_CORRIDORS.map((corridor) => (
              <Link
                key={corridor.slug}
                href={`/movers/${corridor.slug}`}
                className="px-4 py-2 rounded-full text-sm font-medium text-slate-200 bg-slate-900/80 border border-amber-500/25 hover:border-amber-400 hover:text-amber-300 transition"
              >
                {corridor.name} &rarr;
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trade FAQ */}
      <section className="wg-section" aria-labelledby="trade-faq-heading">
        <div className="container container--narrow">
          <div className="wg-section-header">
            <span className="wg-eyebrow">Trade Logistics FAQ</span>
            <h2 id="trade-faq-heading" className="wg-capabilities-title">
              Common Questions From Designers &amp; Showrooms
            </h2>
          </div>

          <WhiteGloveFaq items={TRADE_FAQS} />
        </div>
      </section>

      {/* Closing Direct CTA */}
      <section className="wg-cta-section" aria-labelledby="trade-cta-heading">
        <div className="container container--narrow text-center">
          <span className="wg-eyebrow">Direct Owner Line</span>
          <h2 id="trade-cta-heading" className="wg-capabilities-title">
            Have an Install or Delivery Coming Up?
          </h2>
          <p className="wg-capabilities-desc wg-cta-desc">
            Talk directly with Denis at{' '}
            <a href="tel:+14168327474" className="wg-inline-link">
              (416) 832-7474
            </a>{' '}
            or send your pickup list to{' '}
            <a href="mailto:hello@dcamoving.ca" className="wg-inline-link">
              hello@dcamoving.ca
            </a>
            .
          </p>
          <div className="wg-cta-actions">
            <a href="#trade-inquiry" className="wg-cta-btn">
              Request Partner Rates &amp; Availability
            </a>
            <a
              href="mailto:hello@dcamoving.ca?subject=White-Glove%20Trade%20Delivery%20%2F%20Partner%20Account"
              className="btn btn--outline wg-cta-outline"
            >
              Email Your Pickup List
            </a>
            <a href="tel:+14168327474" className="btn btn--outline wg-cta-outline">
              Call Denis: (416) 832-7474
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
