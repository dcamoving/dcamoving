'use client';

import { useState } from 'react';
import SlideToVerify from '@/components/SlideToVerify';
import {
  trackHumanCheckComplete,
  trackQuoteSubmitted,
  trackFormError,
} from '@/lib/analytics';

export default function QuoteForm({ headingAs = 'h2' }: { headingAs?: 'h1' | 'h2' }) {
  const HeadingTag = headingAs;
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [humanToken, setHumanToken] = useState('');
  const [sliderResetKey, setSliderResetKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!humanToken) return;
    setStatus('submitting');
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    formData.set('Human_Check_Token', humanToken);

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        trackFormError('contact', response.status);
        const body = await response.json().catch(() => null);
        if (response.status === 400 && typeof body?.error === 'string' && body.error.toLowerCase().includes('verif')) {
          setHumanToken('');
          setSliderResetKey((k) => k + 1);
        }
        setErrorMsg(
          typeof body?.error === 'string'
            ? body.error
            : 'Please try again or contact us directly.',
        );
        setStatus('error');
        return;
      }
      const homeSize = formData.get('Home_Size');
      const contactMethod = formData.get('Contact_Method');
      trackQuoteSubmitted(
        'contact',
        typeof homeSize === 'string' ? homeSize : undefined,
        typeof contactMethod === 'string' ? contactMethod : undefined,
      );
      setStatus('success');
    } catch (error) {
      console.error(error);
      setErrorMsg('Please try again or contact us directly.');
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="quote" aria-labelledby="quote-heading">
      <div className="container">
        <div style={{ textAlign: 'center' }}>
          <span className="section-label">Get an Estimate</span>
          <HeadingTag id="quote-heading" className="section-title" style={{ color: '#fff' }}>
            Ready to Move? Let&apos;s Talk.
          </HeadingTag>
          <p
            className="section-subtitle"
            style={{ marginInline: 'auto', color: 'rgba(255,255,255,0.6)' }}
          >
            Fill in the details below and Denis will get back to you with a free, no-obligation
            estimate — usually within a few hours.
          </p>
        </div>

        {status === 'success' ? (
          <div
            className="quote__form"
            style={{ textAlign: 'center', color: '#fff', padding: '40px 0', display: 'block' }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D4942A"
              strokeWidth="2"
              style={{ width: '64px', height: '64px', margin: '0 auto 16px' }}
            >
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>Request Sent!</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginInline: 'auto' }}>
              Denis will be in touch with you shortly.
            </p>
          </div>
        ) : (
          <form className="quote__form" onSubmit={handleSubmit}>
            {status === 'error' && (
              <div
                className="quote__field quote__field--full"
                role="alert"
                style={{
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                <p style={{ marginBottom: '12px', marginInline: 'auto', color: '#fecaca' }}>
                  {errorMsg || 'Please try again or contact us directly.'}
                </p>
                <a
                  href="tel:+14168327474"
                  className="btn btn--outline"
                  style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', padding: '8px 18px', fontSize: '14px' }}
                >
                  Call (416) 832-7474
                </a>
              </div>
            )}
            <div className="quote__field">
              <label className="quote__label" htmlFor="q-name">
                Your Name
              </label>
              <input
                className="quote__input"
                type="text"
                id="q-name"
                name="Name"
                placeholder="Full name"
                required
                autoComplete="name"
              />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-phone">
                Phone Number
              </label>
              <input
                className="quote__input"
                type="tel"
                id="q-phone"
                name="Phone"
                placeholder="(416) 000-0000"
                required
                autoComplete="tel"
              />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-email">
                Email
              </label>
              <input
                className="quote__input"
                type="email"
                id="q-email"
                name="Email"
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-date">
                Move Date
              </label>
              <input className="quote__input" type="date" id="q-date" name="Move_Date" />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-from">
                Moving From
              </label>
              <input
                className="quote__input"
                type="text"
                id="q-from"
                name="Move_From"
                placeholder="Current address"
                autoComplete="street-address"
              />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-to">
                Moving To
              </label>
              <input
                className="quote__input"
                type="text"
                id="q-to"
                name="Move_To"
                placeholder="New address"
                autoComplete="street-address"
              />
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-size">
                Home Size
              </label>
              <select className="quote__select" id="q-size" name="Home_Size" defaultValue="">
                <option value="" disabled>
                  Select size
                </option>
                <option value="Studio">Studio</option>
                <option value="1BR">1 Bedroom</option>
                <option value="2BR">2 Bedrooms</option>
                <option value="3BR">3 Bedrooms</option>
                <option value="4BR+">4+ Bedrooms</option>
                <option value="Office">Office / Commercial</option>
              </select>
            </div>

            <div className="quote__field">
              <label className="quote__label" htmlFor="q-contact-method">
                Preferred Contact Method
              </label>
              <select className="quote__select" id="q-contact-method" name="Contact_Method" defaultValue="Phone" style={{ color: '#fff' }}>
                <option value="Phone" style={{ color: '#fff', backgroundColor: '#0b2545' }}>Phone</option>
                <option value="SMS" style={{ color: '#fff', backgroundColor: '#0b2545' }}>SMS / Text</option>
                <option value="Email" style={{ color: '#fff', backgroundColor: '#0b2545' }}>Email</option>
              </select>
            </div>

            <div className="quote__field quote__field--full">
              <label className="quote__label" htmlFor="q-notes">
                Additional Notes
              </label>
              <textarea
                className="quote__textarea"
                id="q-notes"
                name="Notes"
                placeholder="Piano? Pool table? Tight staircase? Let us know anything that will help us plan your move."
              ></textarea>
            </div>

            <div className="hp-field" aria-hidden="true">
              <label htmlFor="q-website">Website</label>
              <input
                id="q-website"
                type="text"
                name="Website_URL"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="quote__field quote__field--full">
              <SlideToVerify
                key={sliderResetKey}
                onVerified={(token) => {
                  setHumanToken(token);
                  trackHumanCheckComplete('contact');
                }}
                label="Slide the moving truck across to verify"
              />
            </div>

            <div className="quote__submit">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={status === 'submitting' || !humanToken}
              >
                {status === 'submitting' ? 'Sending...' : 'Get My Free Estimate'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
