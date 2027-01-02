import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AnalyticsEvents from '@/components/AnalyticsEvents';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://dcamoving.ca'),
  alternates: {
    canonical: '/',
  },
  title: "DCA Moving — Toronto's Top-Rated Movers | 5.0 ★ Google Reviews",
  description:
    "DCA Moving is Toronto's top-rated owner-operated moving company. 5.0 stars on Google with 200+ reviews. Free in-home estimates and moving quotes. Zero-damage guarantee. Call (416) 832-7474.",
  keywords: [
    'Toronto movers',
    'moving company',
    'moving quote',
    'moving estimate',
    'GTA movers',
    'local movers',
    'white glove movers Toronto',
    'DCA moving',
  ],
  openGraph: {
    title: "DCA Moving — Toronto's Top-Rated Movers",
    description:
      'Owner-operated. 5.0★ on Google. 200+ reviews. Zero-damage guarantee. Free in-home estimates and moving quotes by Denis himself. Serving Toronto & the GTA.',
    url: 'https://dcamoving.ca',
    siteName: 'DCA Moving',
    locale: 'en_CA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "DCA Moving — Toronto's Top-Rated Movers",
    description:
      'Owner-operated. 5.0★ on Google. 200+ reviews. Zero-damage guarantee. Free in-home estimates and moving quotes.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const areaServed = [
    'Toronto',
    'Rosedale',
    'Yorkville',
    'Forest Hill',
    'Lawrence Park',
    'Bridle Path',
    "Hogg's Hollow",
    'High Park',
    'North York',
    'Etobicoke',
    'Scarborough',
    'Vaughan',
    'Kleinburg',
    'Woodbridge',
    'Concord',
    'Thornhill',
    'Richmond Hill',
    'Markham',
    'King City',
    'Stouffville',
    'Aurora',
    'Newmarket',
    'Pickering',
    'Ajax',
    'Whitby',
    'Oshawa',
    'Clarington',
    'Mississauga',
    'Mississauga Road & Lorne Park',
    'Brampton',
    'Caledon',
    'Oakville',
    'Burlington',
    'Milton',
    'Halton Hills',
    'Leaside',
    'Hamilton',
    'Ancaster',
    'St. Catharines',
    'Niagara Falls',
    'Niagara-on-the-Lake',
    'Guelph',
    'Kitchener',
    'Waterloo',
    'Cambridge',
    'Brantford',
    'London',
    'Barrie',
    'Orillia',
    'Peterborough',
    'Belleville',
    'Huntsville',
    'Ottawa',
  ];

  // Schema.org MovingCompany + LocalBusiness + Service OfferCatalog JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['MovingCompany', 'LocalBusiness'],
    '@id': 'https://dcamoving.ca/#organization',
    name: 'DCA Moving',
    image: 'https://dcamoving.ca/opengraph-image',
    url: 'https://dcamoving.ca',
    telephone: '+14168327474',
    email: 'hello@dcamoving.ca',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '53 Sherwood Park Dr',
      addressLocality: 'Concord',
      addressRegion: 'ON',
      postalCode: 'L4K 4X7',
      addressCountry: 'CA',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 43.8344923,
      longitude: -79.5098687,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      bestRating: '5',
      worstRating: '1',
      ratingCount: '200',
    },
    priceRange: '$$',
    openingHours: 'Mo-Sa 08:00-20:00',
    areaServed,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'DCA Moving Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Local & Long-Distance Residential Moving',
            serviceType: 'Residential Moving',
            description:
              'Owner-operated condo, house, and long-distance moving across Toronto, the GTA, Ontario, and cross-Canada with transparent hourly pricing.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'White-Glove & Luxury Estate Relocation',
            serviceType: 'Estate Moving',
            url: 'https://dcamoving.ca/white-glove',
            description:
              'Private client moving for luxury estates and multi-residence transitions with floor plan coordination, aesthetic unpacking, and strict discretion.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Fine Art & Antique Logistics',
            serviceType: 'Fine Art Moving',
            url: 'https://dcamoving.ca/white-glove',
            description:
              'Museum-grade archival wrapping, custom wooden crating, and specialized handling for fine art, heirlooms, and antiques.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Piano & Heavy Specialty Item Moving',
            serviceType: 'Specialty Moving',
            description:
              'Experienced handling and equipment for pianos, pool tables, safes, home gyms, and heavy commercial fixtures.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Office & Commercial Relocation',
            serviceType: 'Commercial Moving',
            description:
              'Low-downtime office and corporate relocations including executive suites, workstations, and equipment.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Trade Partner White-Glove Delivery & Showroom Logistics',
            serviceType: 'Designer & Showroom Delivery',
            url: 'https://dcamoving.ca/trade',
            description:
              'Blanket-wrapped delivery, room-of-choice placement, multi-stop showroom pickups, install-day support, and staging transfers for GTA interior designers, showrooms, realtors, and stagers.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Full-Service Packing & Secure Storage',
            serviceType: 'Packing and Storage',
            description:
              'Complete packing materials, wardrobe boxes, full-service packing/unpacking, POD loading, and climate-controlled storage options.',
            areaServed: 'Toronto & Greater Toronto Area',
            provider: { '@id': 'https://dcamoving.ca/#organization' },
          },
        },
      ],
    },
    description:
      "Toronto's top-rated owner-operated moving company. 5.0 stars on Google with 200+ reviews. Free in-home estimates and moving quotes, zero-damage guarantee, transparent pricing.",
  };

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <AnalyticsEvents />
        <Analytics />
        <SpeedInsights />
        {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      </body>
    </html>
  );
}
