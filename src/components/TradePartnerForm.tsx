'use client';

import { useState, useRef, useEffect } from 'react';
import SlideToVerify from '@/components/SlideToVerify';
import {
  trackHumanCheckComplete,
  trackTradeSubmitted,
  trackFormError,
} from '@/lib/analytics';

export default function TradePartnerForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [humanToken, setHumanToken] = useState('');
  const [sliderResetKey, setSliderResetKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [submitted]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!humanToken) {
      setErrorMsg('Please slide the moving truck across to verify you are human.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);
    formData.set('Human_Check_Token', humanToken);

    try {
      const response = await fetch('/api/trade-inquiry', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        trackFormError('trade', response.status);
        const body = await response.json().catch(() => null);
        if (
          response.status === 400 &&
          typeof body?.error === 'string' &&
          body.error.toLowerCase().includes('verif')
        ) {
          setHumanToken('');
          setSliderResetKey((k) => k + 1);
        }
        setErrorMsg(
          typeof body?.error === 'string'
            ? body.error
            : 'Unable to send your trade inquiry right now. Please call (416) 832-7474.',
        );
        return;
      }

      const tradeType = formData.get('Trade_Type');
      const serviceNeeded = formData.get('Service_Needed');
      trackTradeSubmitted(
        typeof tradeType === 'string' ? tradeType : undefined,
        typeof serviceNeeded === 'string' ? serviceNeeded : undefined,
      );
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setErrorMsg('Unable to send your trade inquiry right now. Please call (416) 832-7474.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="wg-form-container">
      {submitted ? (
        <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '28px 0' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.12)',
              color: '#fbbf24',
              marginBottom: '18px',
              border: '1px solid rgba(245, 158, 11, 0.25)',
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ width: '28px', height: '28px' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="wg-form-title" style={{ color: '#fbbf24', marginBottom: '12px' }}>
            Partner Request Received
          </h3>
          <p style={{ color: '#cbd5e1', lineHeight: '1.6', fontWeight: 300, marginInline: 'auto' }}>
            Denis has received your details and will follow up directly to confirm timing, access,
            and any building COI requirements.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="wg-form-header">
            <h3 className="wg-form-title">Book Delivery or Partner Account</h3>
            <p className="wg-form-subtitle">
              White-glove client deliveries, showroom pickups, and priority trade rates — scheduled
              directly with Denis.
            </p>
          </div>

          <div className="wg-form-grid">
            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-name">
                Full Name
              </label>
              <input
                id="trade-name"
                type="text"
                name="Name"
                required
                maxLength={120}
                autoComplete="name"
                className="wg-form-input"
                placeholder="Your name"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-company">
                Company / Studio
              </label>
              <input
                id="trade-company"
                type="text"
                name="Company"
                required
                maxLength={160}
                autoComplete="organization"
                className="wg-form-input"
                placeholder="Studio, showroom or brokerage"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-email">
                Email Address
              </label>
              <input
                id="trade-email"
                type="email"
                name="Email"
                required
                maxLength={254}
                autoComplete="email"
                className="wg-form-input"
                placeholder="you@studio.com"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-phone">
                Phone Number
              </label>
              <input
                id="trade-phone"
                type="tel"
                name="Phone"
                required
                maxLength={40}
                autoComplete="tel"
                className="wg-form-input"
                placeholder="(416) 000-0000"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-type">
                Trade Category
              </label>
              <select id="trade-type" name="Trade_Type" className="wg-form-select" required>
                <option>Interior Designer</option>
                <option>Furniture Showroom</option>
                <option>Custom Maker</option>
                <option>Luxury Realtor</option>
                <option>Home Stager</option>
                <option>Other Trade Partner</option>
              </select>
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-service">
                Service Needed
              </label>
              <select id="trade-service" name="Service_Needed" className="wg-form-select" required>
                <option>Delivery &amp; Placement</option>
                <option>Multi-Stop Pickup</option>
                <option>Install Day Support</option>
                <option>Staging Transfer</option>
                <option>Client Home Move</option>
              </select>
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-pickup">
                Pickup Area or Address
              </label>
              <input
                id="trade-pickup"
                type="text"
                name="Pickup_Location"
                maxLength={200}
                className="wg-form-input"
                placeholder="e.g., Castlefield, King East, Concord"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-delivery">
                Delivery Area or Address
              </label>
              <input
                id="trade-delivery"
                type="text"
                name="Delivery_Location"
                maxLength={200}
                className="wg-form-input"
                placeholder="e.g., Rosedale, Yorkville, Oakville"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-date">
                Preferred Date
              </label>
              <input
                id="trade-date"
                type="text"
                name="Preferred_Date"
                maxLength={100}
                className="wg-form-input"
                placeholder="e.g., Next Tuesday or ongoing"
              />
            </div>

            <div className="wg-form-group">
              <label className="wg-form-label" htmlFor="trade-coi">
                Building COI Required?
              </label>
              <select id="trade-coi" name="COI_Required" className="wg-form-select">
                <option>Not sure yet</option>
                <option>Yes — Condo COI</option>
                <option>No — Private Home</option>
              </select>
            </div>

            <div className="wg-form-group wg-form-group--full">
              <label className="wg-form-label" htmlFor="trade-notes">
                Items, Access Notes &amp; Extra Stops (Optional)
              </label>
              <textarea
                id="trade-notes"
                name="Notes"
                rows={2}
                maxLength={2000}
                className="wg-form-textarea"
                placeholder="Piece dimensions, elevator windows, extra showroom stops, or billing preference..."
              ></textarea>
            </div>

            <div className="hp-field" aria-hidden="true">
              <label htmlFor="trade-website">Website</label>
              <input
                id="trade-website"
                type="text"
                name="Website_URL"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="wg-form-group wg-form-group--full">
              <SlideToVerify
                key={sliderResetKey}
                variant="white-glove"
                onVerified={(token) => {
                  setHumanToken(token);
                  setErrorMsg('');
                  trackHumanCheckComplete('trade');
                }}
                label="Slide the moving truck across to verify"
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="wg-form-group--full"
                style={{ color: '#fca5a5', fontSize: '13.5px', margin: 0 }}
              >
                {errorMsg}
              </p>
            )}

            <div className="wg-form-group--full">
              <button
                type="submit"
                className="wg-form-submit"
                disabled={loading || !humanToken}
              >
                {loading ? 'Sending...' : 'Request Partner Rates & Availability'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
