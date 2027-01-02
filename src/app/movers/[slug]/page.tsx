import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import QuoteFormV2 from '@/components/QuoteFormV2';
import {
  SERVICE_AREAS,
  VERIFIED_REVIEWS_BY_NAME,
  getServiceAreaBySlug,
} from '@/lib/service-areas';

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_AREAS.map((area) => ({ slug: area.slug }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const area = getServiceAreaBySlug(slug);
  if (!area) {
    return { title: 'Service Area Not Found | DCA Moving' };
  }

  const ogImage = area.isLuxuryEstateMarket
    ? '/white-glove/opengraph-image'
    : '/opengraph-image';

  return {
    title: area.metaTitle,
    description: area.metaDescription,
    alternates: {
      canonical: `/movers/${area.slug}`,
    },
    openGraph: {
      title: area.metaTitle,
      description: area.metaDescription,
      url: `https://dcamoving.ca/movers/${area.slug}`,
      siteName: 'DCA Moving',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: area.metaTitle,
        },
      ],
      locale: 'en_CA',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: area.metaTitle,
      description: area.metaDescription,
      images: [ogImage],
    },
  };
}

export default async function LocalMoverPage({ params }: PageProps) {
  const { slug } = await params;
  const area = getServiceAreaBySlug(slug);
  if (!area) {
    notFound();
  }

  const featuredReview = area.featuredReviewName
    ? VERIFIED_REVIEWS_BY_NAME[area.featuredReviewName]
    : undefined;

  const nearbyAreas = area.nearbySlugs
    .map((s) => getServiceAreaBySlug(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://dcamoving.ca',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Service Areas',
            item: 'https://dcamoving.ca/#areas',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${area.name} Movers`,
            item: `https://dcamoving.ca/movers/${area.slug}`,
          },
        ],
      },
      {
        '@type': 'Service',
        name: `${area.name} Moving Services`,
        serviceType: area.isLuxuryEstateMarket
          ? 'White-Glove & Residential Moving'
          : 'Residential & Commercial Moving',
        description: area.metaDescription,
        url: `https://dcamoving.ca/movers/${area.slug}`,
        areaServed: {
          '@type': 'Place',
          name: `${area.name}, ${area.region}, ON, Canada`,
        },
        provider: {
          '@id': 'https://dcamoving.ca/#organization',
        },
      },
    ],
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(pageJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Local Hero + Inline Quote Form */}
      <section className="local-hero" aria-labelledby="local-hero-heading">
        <div className="container">
          <nav className="local-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#areas">Service Areas</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{area.name}</span>
          </nav>

          <div className="local-hero__grid">
            <div>
              <span className="section-label">{area.heroEyebrow}</span>
              <h1 id="local-hero-heading" className="local-hero__title">
                {area.heroTitle}
              </h1>
              <p className="local-hero__subtitle">{area.heroSubtitle}</p>

              <div className="local-tags" role="group" aria-label="Featured local services">
                {area.serviceFocus.map((tag) => (
                  <span key={tag} className="local-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <a href="tel:+14168327474" className="btn btn--primary">
                  Call Denis: (416) 832-7474
                </a>
                {area.isLuxuryEstateMarket && (
                  <Link
                    href="/white-glove"
                    className="btn btn--outline"
                    style={{
                      borderColor: '#d4af37',
                      color: '#d4af37',
                      whiteSpace: 'normal',
                      textAlign: 'center',
                    }}
                  >
                    Explore White-Glove &amp; Estates
                  </Link>
                )}
              </div>

              <div className="hero__trust" style={{ marginTop: '28px' }}>
                <span className="hero__trust-item">5.0 ★ Google · 200+ Reviews</span>
                <span className="hero__trust-divider" aria-hidden="true"></span>
                <span className="hero__trust-item">Owner-Operated Since 2017</span>
                <span className="hero__trust-divider" aria-hidden="true"></span>
                <span className="hero__trust-item">Fully Insured</span>
              </div>
            </div>

            <div className="local-hero__form" style={{ minWidth: 0 }}>
              <QuoteFormV2 idPrefix={`area-${area.slug}`} />
            </div>
          </div>
        </div>
      </section>

      {/* Local Logistics & Highlights */}
      <section className="local-section local-section--white" aria-labelledby="local-overview-heading">
        <div className="container">
          <span className="section-label">{area.region}</span>
          <h2 id="local-overview-heading" className="section-title">
            Moving in {area.name}: Local Logistics Planned Properly
          </h2>

          <div className="local-intro">
            {area.localIntro.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="local-highlights">
            {area.highlights.map((item, idx) => (
              <article key={idx} className="local-card">
                <h3 className="local-card__title">{item.title}</h3>
                <p className="local-card__desc">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Local Review (only where genuinely applicable) */}
      {featuredReview && (
        <section className="local-section" aria-labelledby="local-review-heading">
          <div className="container">
            <div className="local-review-box">
              <h2 className="section-label" id="local-review-heading">
                Verified Google Review
              </h2>
              <div className="stars" role="img" aria-label="5 out of 5 stars" style={{ display: 'flex' }}>
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="star-icon" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 1l2.39 4.84L17.3 6.7l-3.65 3.56.86 5.02L10 13l-4.51 2.37.86-5.02L2.7 6.8l4.91-.86L10 1z" />
                  </svg>
                ))}
              </div>
              <p>{featuredReview.text}</p>
              <footer>— {featuredReview.name}</footer>
            </div>
          </div>
        </section>
      )}

      {/* Area-Specific FAQ */}
      <section
        className={`local-section ${featuredReview ? 'local-section--white' : ''}`}
        aria-labelledby="local-faq-heading"
      >
        <div className="container">
          <span className="section-label">{area.name} FAQ</span>
          <h2 id="local-faq-heading" className="section-title">
            Common Questions About Moving in {area.name}
          </h2>

          <div className="local-highlights">
            {area.faqs.map((faq, idx) => (
              <article key={idx} className="local-card">
                <h3 className="local-card__title">{faq.question}</h3>
                <p className="local-card__desc">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby GTA Service Areas */}
      <section
        className={`local-section ${featuredReview ? '' : 'local-section--white'}`}
        aria-labelledby="nearby-areas-heading"
      >
        <div className="container">
          <span className="section-label">Nearby Service Areas</span>
          <h2 id="nearby-areas-heading" className="section-title">
            Also Serving Neighbouring GTA Communities
          </h2>
          <p className="section-subtitle">
            Based at 53 Sherwood Park Dr in Concord, Denis and the DCA Moving crew serve all of
            Toronto, the GTA, and long-distance Ontario routes.
          </p>

          <div className="local-nearby">
            {nearbyAreas.map((nearby) => (
              <Link key={nearby.slug} href={`/movers/${nearby.slug}`} className="area-chip">
                {nearby.name} Movers
              </Link>
            ))}
            <Link href="/white-glove" className="area-chip">
              White-Glove &amp; Estate Moving
            </Link>
            <Link href="/contact" className="area-chip">
              Request Full Estimate
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
