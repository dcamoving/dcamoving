import type { Metadata } from 'next';
import { Cormorant_Garamond } from 'next/font/google';
import WhiteGloveHero from '@/components/WhiteGloveHero';
import WhiteGloveFaq from '@/components/WhiteGloveFaq';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--wg-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'White-Glove & Estate Moving | DCA Moving',
  description:
    'Private client moving services for luxury estates, fine art, antiques, and multi-residence transitions in Toronto & the GTA.',
  alternates: {
    canonical: '/white-glove',
  },
  openGraph: {
    title: 'White-Glove & Luxury Estate Moving | DCA Moving',
    description:
      'Museum-grade fine art crating, antique logistics, multi-residence transitions, and discreet executive oversight across Toronto & the GTA.',
    url: 'https://dcamoving.ca/white-glove',
    siteName: 'DCA Moving',
    locale: 'en_CA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'White-Glove & Luxury Estate Moving | DCA Moving',
    description:
      'Private client logistics for luxury estates, fine art collections, and multi-residence relocations across Toronto & the GTA.',
  },
};

const CONCIERGE_PROCESS = [
  {
    num: '01',
    phase: 'Private Consultation',
    desc: 'Speak directly with Denis about your residences, collections, timing, privacy needs, and building or estate rules.',
  },
  {
    num: '02',
    phase: 'Tailored Move Plan',
    desc: 'We map the sequence, surface protection, crating needs, access logistics, and room-by-room placement before move day.',
  },
  {
    num: '03',
    phase: 'Move Day & Placement',
    desc: 'Your home is protected first, every item is wrapped and transported to plan, and placement is reviewed with you before we finish.',
  },
];

const ESTATE_REVIEWS = [
  {
    name: 'Alayna Lea',
    location: 'Leaside Home Move',
    quote:
      '"ABSOLUTELY PHENOMENAL service! Dennis and his team worked a tireless 16-hour day to ensure every item in our Leaside home was carefully wrapped and moved with precision."',
  },
  {
    name: 'Douglas & Marina S',
    location: '5-Bedroom Vaughan to Barrie',
    quote:
      '"We used Denis and his team for a big move from Vaughan to Barrie. A full 5-bedroom home and they handled everything incredibly professionally."',
  },
  {
    name: 'Sharone Benegbi',
    location: 'Delicate Items & Furniture',
    quote:
      '"DCA movers are by far the best movers I have ever used! All my delicate items were handled with care, wrapped properly and protected from start to finish."',
  },
];

const WHITE_GLOVE_FAQS = [
  {
    question: 'Can you coordinate a move involving more than one residence?',
    answer:
      'Yes. We plan which items go to which address, and in what order. Start with a direct conversation with Denis about each property and your dates.',
  },
  {
    question: 'How do you handle fine art and antiques?',
    answer:
      "Tell us about each significant piece in advance, including size, condition, and any appraiser or conservator instructions. We'll walk through wrapping, crating, and coverage before you book.",
  },
  {
    question: 'Will you sign a non-disclosure agreement?',
    answer:
      'If your household or representative requires an NDA, send it to Denis before the walkthrough so the terms can be reviewed before you share property details.',
  },
  {
    question: 'How far ahead should we book an estate move?',
    answer:
      'As early as you can, especially with fixed closing dates, condo elevator bookings, or custom crating. If your timeline is tight, call (416) 832-7474 to check availability directly.',
  },
];

export default function WhiteGlovePage() {
  return (
    <main
      id="main"
      className={`${cormorant.variable} bg-slate-950 text-slate-300 selection:bg-amber-500/30 selection:text-white`}
    >
      <WhiteGloveHero />

      {/* Specialized Services */}
      <section className="wg-capabilities-section">
        <div className="wg-capabilities-glow"></div>

        <div className="container relative z-10">
          <div className="wg-capabilities-header">
            <span className="wg-eyebrow">Bespoke Capabilities</span>
            <h2 className="wg-capabilities-title">Specialized Capabilities</h2>
            <p className="wg-capabilities-desc">
              Our elite relocation teams are strictly vetted and equipped to manage the most
              demanding logistical parameters, ensuring zero-defect execution from high-value fine
              art transport to complex multi-residence synchronizations.
            </p>
          </div>

          <div className="wg-capabilities-grid">
            {/* Capability 1 */}
            <div className="wg-capability-card">
              <div className="wg-capability-head">
                <div className="wg-capability-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                </div>
                <h3 className="wg-capability-name">Fine Art &amp; Antique Logistics</h3>
              </div>
              <p className="wg-capability-text">
                Museum-grade packing and secure transport for priceless collections, heirlooms, and
                investments. We mitigate every risk variable during transit.
              </p>
              <ul className="wg-capability-list">
                <li>Custom-built archival crating designed to exact dimensions.</li>
                <li>Climate-controlled transport protocols to prevent degradation.</li>
                <li>Dedicated handling teams trained in museum conservation standards.</li>
              </ul>
            </div>

            {/* Capability 2 */}
            <div className="wg-capability-card">
              <div className="wg-capability-head">
                <div className="wg-capability-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <h3 className="wg-capability-name">Estate &amp; Multi-Residence</h3>
              </div>
              <p className="wg-capability-text">
                Flawless execution of simultaneous property transitions, ensuring that your
                lifestyle is maintained without interruption during the move.
              </p>
              <ul className="wg-capability-list">
                <li>Complex logistical sequencing and strict timeline management.</li>
                <li>Advanced floor plan analysis for precise spatial planning.</li>
                <li>Single-point-of-contact coordination via your Dedicated Director.</li>
              </ul>
            </div>

            {/* Capability 3 */}
            <div className="wg-capability-card">
              <div className="wg-capability-head">
                <div className="wg-capability-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <h3 className="wg-capability-name">Aesthetic Unpacking</h3>
              </div>
              <p className="wg-capability-text">
                Beyond mere box removal, our teams recreate your living space down to the precise
                placement of designer furniture, décor, and personal items.
              </p>
              <ul className="wg-capability-list">
                <li>Pre-move photo inventory to match existing interior arrangements.</li>
                <li>Wardrobe staging and customized closet organization.</li>
                <li>Complete debris removal and deep cleaning integration.</li>
              </ul>
            </div>

            {/* Capability 4 */}
            <div className="wg-capability-card">
              <div className="wg-capability-head">
                <div className="wg-capability-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                </div>
                <h3 className="wg-capability-name">Premium Storage &amp; Vaulting</h3>
              </div>
              <p className="wg-capability-text">
                Highly secure, climate-stabilized storage facilities designed exclusively for
                high-net-worth inventory, art collections, and temporary staging.
              </p>
              <ul className="wg-capability-list">
                <li>24/7 strictly monitored, discreet facility perimeters.</li>
                <li>Itemized digital inventory management for instant retrieval.</li>
                <li>Specialized racks for fine art, rugs, and oversized antiquities.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Concierge Process */}
      <section className="wg-section" aria-labelledby="wg-process-heading">
        <div className="container">
          <div className="wg-section-header">
            <span className="wg-eyebrow">Our Approach</span>
            <h2 id="wg-process-heading" className="wg-capabilities-title">
              How Private Client Relocations Work
            </h2>
          </div>

          <div className="wg-process-grid">
            {CONCIERGE_PROCESS.map((step) => (
              <article key={step.num} className="wg-process-card">
                <span className="wg-process-num">{step.num}</span>
                <h3 className="wg-process-title">{step.phase}</h3>
                <p className="wg-process-desc">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Estate & Delicate Move Proof */}
      <section className="wg-section wg-section--alt" aria-labelledby="wg-proof-heading">
        <div className="container">
          <div className="wg-section-header">
            <span className="wg-eyebrow">Client Feedback</span>
            <h2 id="wg-proof-heading" className="wg-capabilities-title">
              Trusted With Toronto&apos;s Finest Homes
            </h2>
            <p className="wg-capabilities-desc">
              5.0 stars on Google across 200+ verified reviews — owner-operated by Denis since 2017.
            </p>
          </div>

          <div className="wg-proof-grid">
            {ESTATE_REVIEWS.map((review) => (
              <article key={review.name} className="wg-proof-card">
                <div className="stars" role="img" aria-label="5 out of 5 stars" style={{ marginBottom: '16px' }}>
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="star-icon" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M10 1l2.39 4.84L17.3 6.7l-3.65 3.56.86 5.02L10 13l-4.51 2.37.86-5.02L2.7 6.8l4.91-.86L10 1z" />
                    </svg>
                  ))}
                </div>
                <p className="wg-proof-quote">{review.quote}</p>
                <div className="wg-proof-author">
                  <strong>{review.name}</strong>
                  <span>{review.location}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* White-Glove FAQ */}
      <section className="wg-section" aria-labelledby="wg-faq-heading">
        <div className="container container--narrow">
          <div className="wg-section-header">
            <span className="wg-eyebrow">Common Questions</span>
            <h2 id="wg-faq-heading" className="wg-capabilities-title">
              Private Client FAQ
            </h2>
          </div>

          <WhiteGloveFaq items={WHITE_GLOVE_FAQS} />
        </div>
      </section>

      {/* Closing Concierge CTA */}
      <section className="wg-cta-section" aria-labelledby="wg-cta-heading">
        <div className="container container--narrow text-center">
          <span className="wg-eyebrow">Direct Owner Access</span>
          <h2 id="wg-cta-heading" className="wg-capabilities-title">
            Tell Denis What Matters Most.
          </h2>
          <p className="wg-capabilities-desc wg-cta-desc">
            Owner-operated since 2017, with a 5.0 ★ Google rating and 200+ reviews. Call{' '}
            <a href="tel:+14168327474" className="wg-inline-link">
              (416) 832-7474
            </a>
            , email{' '}
            <a href="mailto:hello@dcamoving.ca" className="wg-inline-link">
              hello@dcamoving.ca
            </a>
            , or request a private walkthrough above.
          </p>
          <div className="wg-cta-actions">
            <a href="#wg-consultation" className="wg-cta-btn">
              Request a Private Consultation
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
