import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | DCA Moving',
  description: 'Privacy Policy for DCA Moving, including how we handle quote requests, cookies, analytics, and your rights under Canadian privacy law (PIPEDA).',
  alternates: {
    canonical: '/privacy',
  },
};

export default function PrivacyPolicy() {
  return (
    <main id="main" className="container container--narrow" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="section-title">Privacy Policy</h1>
        <p style={{ marginBottom: '32px', color: 'var(--gray-500)' }}>
          Last updated: January 2, 2027
        </p>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>1. Introduction</h2>
          <p style={{ marginBottom: '16px' }}>
            Welcome to DCA Moving. We respect your privacy and are committed to protecting your personal information in accordance with Canada&apos;s Personal Information Protection and Electronic Documents Act (PIPEDA). This policy explains what information we collect when you visit dcamoving.ca or request a moving estimate, how we use it, and your rights regarding that information.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>2. Information We Collect</h2>
          <p style={{ marginBottom: '16px' }}>
            We collect only the information needed to prepare your estimate, coordinate your move, and protect our forms against automated spam:
          </p>
          <ul style={{ listStyleType: 'disc', paddingLeft: '24px', marginBottom: '16px' }}>
            <li style={{ marginBottom: '8px' }}><strong>Contact &amp; Identity Details:</strong> Name, phone number, email address, and preferred contact method that you voluntarily submit in our estimate or consultation forms.</li>
            <li style={{ marginBottom: '8px' }}><strong>Move Details:</strong> Origin and destination addresses, target move date, property size, and any notes you share to help us quote your move accurately.</li>
            <li style={{ marginBottom: '8px' }}><strong>Security &amp; Usage Information:</strong> Technical request metadata — including your IP address, approximate city/region/country, network ASN, browser headers, and anonymized analytics metrics — used strictly for anti-spam protection, rate limiting, and security incident logging.</li>
          </ul>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>3. How We Use Your Personal Information</h2>
          <ul style={{ listStyleType: 'disc', paddingLeft: '24px', marginBottom: '16px' }}>
            <li style={{ marginBottom: '8px' }}>To respond to your inquiry, provide a moving estimate, and coordinate moving or packing services you request.</li>
            <li style={{ marginBottom: '8px' }}>To send a confirmation email summarizing the details you submitted.</li>
            <li style={{ marginBottom: '8px' }}>To prevent spam, fraud, and abusive automated submissions on our forms.</li>
            <li style={{ marginBottom: '8px' }}>To understand general website traffic and improve our site experience.</li>
          </ul>
          <p style={{ marginBottom: '16px' }}>
            We never sell, rent, or trade your personal information to third parties.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>4. Cookies, Analytics &amp; Third-Party Services</h2>
          <p style={{ marginBottom: '16px' }}>
            Our website uses a limited set of trusted service providers and cookies:
          </p>
          <ul style={{ listStyleType: 'disc', paddingLeft: '24px', marginBottom: '16px' }}>
            <li style={{ marginBottom: '8px' }}><strong>Essential Security Cookie (<code>dca_req_cd</code>):</strong> When you submit an estimate request, we set a signed, HttpOnly cookie lasting 12 hours solely to prevent duplicate or automated spam submissions.</li>
            <li style={{ marginBottom: '8px' }}><strong>Google Analytics:</strong> We use Google Analytics to measure aggregated page visits, anonymized interaction events (such as form step completions, property size, preferred contact method, move type, and phone clicks — without sending names, email addresses, phone numbers, or street addresses), and site performance. You may opt out via your browser settings or Google&apos;s opt-out tools.</li>
            <li style={{ marginBottom: '8px' }}><strong>Vercel Web Analytics &amp; Speed Insights:</strong> We use cookieless, privacy-friendly Vercel telemetry to monitor aggregated page traffic and real-user Core Web Vitals loading speed.</li>
            <li style={{ marginBottom: '8px' }}><strong>Email Delivery (Resend):</strong> Form submissions are transmitted securely via Resend to deliver your inquiry to Denis and send you a confirmation receipt.</li>
            <li style={{ marginBottom: '8px' }}><strong>Google Maps:</strong> Our Service Areas section embeds a Google Map showing our Concord, ON office location.</li>
          </ul>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>5. Data Security &amp; Your Privacy Rights</h2>
          <p style={{ marginBottom: '16px' }}>
            We use HTTPS encryption, server-side input validation, and strict access controls to protect your personal information. Under Canadian privacy law (PIPEDA), you may request access to, correction of, or deletion of any personal information we hold about you at any time by contacting us below.
          </p>
        </section>

        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '16px', color: 'var(--navy)' }}>6. Contact Us</h2>
          <p style={{ marginBottom: '16px' }}>
            If you have any questions about this privacy policy or wish to make a privacy request, please contact us:
          </p>
          <p style={{ marginBottom: '8px' }}><strong>Email:</strong> <a href="mailto:hello@dcamoving.ca" style={{ color: 'var(--orange-text)', textDecoration: 'underline' }}>hello@dcamoving.ca</a></p>
          <p style={{ marginBottom: '8px' }}><strong>Phone:</strong> <a href="tel:+14168327474" style={{ color: 'var(--orange-text)', textDecoration: 'underline' }}>(416) 832-7474</a></p>
          <p style={{ marginBottom: '8px' }}><strong>Address:</strong> 53 Sherwood Park Dr, Concord, ON L4K 4X7</p>
        </section>

        <div style={{ marginTop: '48px' }}>
          <Link href="/" className="btn btn--primary">
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
