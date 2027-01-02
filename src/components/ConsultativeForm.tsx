'use client';
import { useState } from 'react';
import SlideToVerify from '@/components/SlideToVerify';
import {
  trackHumanCheckComplete,
  trackEstateSubmitted,
  trackFormError,
} from '@/lib/analytics';

export default function ConsultativeForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [humanToken, setHumanToken] = useState('');
  const [sliderResetKey, setSliderResetKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!humanToken) {
      setErrorMsg('Please slide the moving truck across to verify you are human.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('Human_Check_Token', humanToken);

    try {
      const response = await fetch('/api/estate-quote', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        trackFormError('white_glove', response.status);
        const body = await response.json().catch(() => null);
        if (response.status === 400 && typeof body?.error === 'string' && body.error.toLowerCase().includes('verif')) {
          setHumanToken('');
          setSliderResetKey((k) => k + 1);
        }
        setErrorMsg(
          typeof body?.error === 'string'
            ? body.error
            : 'There was an error submitting your request. Please try again or call us directly.',
        );
        return;
      }

      const nature = formData.get('Nature_of_Relocation');
      trackEstateSubmitted(typeof nature === 'string' ? nature : undefined);
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setErrorMsg('There was an error submitting your request. Please try again or call us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wg-form-container">
      {submitted ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', marginBottom: '24px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '32px', height: '32px' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="wg-form-title" style={{ color: '#f59e0b', marginBottom: '16px' }}>Request Received</h3>
          <p style={{ color: '#cbd5e1', lineHeight: '1.6', fontWeight: 300 }}>
            Our Dedicated Relocation Director has been notified. You will be contacted shortly to coordinate your private consultation.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="wg-form-header">
            <h3 className="wg-form-title">Request a Private Consultation</h3>
            <p className="wg-form-subtitle">For complex estates and high-value collections.</p>
          </div>
          
          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-name">Name or Representative</label>
            <input 
              id="wg-name"
              type="text" 
              name="Name"
              required 
              className="wg-form-input"
              placeholder="Enter full name"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-phone">Contact Number</label>
            <input 
              id="wg-phone"
              type="tel" 
              name="Phone"
              required 
              className="wg-form-input"
              placeholder="(555) 000-0000"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-email">Email Address</label>
            <input 
              id="wg-email"
              type="email" 
              name="Email"
              required 
              className="wg-form-input"
              placeholder="your@email.com"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-nature">Nature of Relocation</label>
            <select id="wg-nature" name="Nature_of_Relocation" className="wg-form-select">
              <option>Primary Residence / Estate</option>
              <option>Fine Art / Antique Collection</option>
              <option>Executive Corporate Transfer</option>
              <option>Multi-Residence Transition</option>
            </select>
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-origin">Origin Location</label>
            <input 
              id="wg-origin"
              type="text" 
              name="Origin"
              required 
              className="wg-form-input"
              placeholder="Current address or city"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-destination">Destination Location</label>
            <input 
              id="wg-destination"
              type="text" 
              name="Destination"
              required 
              className="wg-form-input"
              placeholder="New address or city"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-target-date">Target Timeframe</label>
            <input 
              id="wg-target-date"
              type="text" 
              name="Target_Date"
              required 
              className="wg-form-input"
              placeholder="e.g., Mid-October, ASAP, or specific date"
            />
          </div>

          <div className="wg-form-group">
            <label className="wg-form-label" htmlFor="wg-context">Additional Context (Optional)</label>
            <textarea 
              id="wg-context"
              name="Additional_Context"
              className="wg-form-textarea"
              placeholder="Note any specific requirements (custom crating, art handling, strict privacy)..."
            ></textarea>
          </div>

          <div className="hp-field" aria-hidden="true">
            <label htmlFor="wg-website">Website</label>
            <input
              id="wg-website"
              type="text"
              name="Website_URL"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="wg-form-group">
            <SlideToVerify
              key={sliderResetKey}
              variant="white-glove"
              onVerified={(token) => {
                setHumanToken(token);
                setErrorMsg('');
                trackHumanCheckComplete('white_glove');
              }}
              label="Slide the moving truck across to verify"
            />
          </div>

          {errorMsg && <p style={{ color: '#ef4444', marginBottom: '16px', fontSize: '14px' }}>{errorMsg}</p>}

          <button type="submit" className="wg-form-submit" disabled={loading || !humanToken}>
            {loading ? 'Submitting...' : 'Request Consultation'}
          </button>
        </form>
      )}
    </div>
  );
}
