'use client';

import { useState, useRef, useEffect } from 'react';
import SlideToVerify from '@/components/SlideToVerify';
import {
  trackQuoteStep,
  trackHumanCheckComplete,
  trackQuoteSubmitted,
  trackFormError,
} from '@/lib/analytics';

export default function QuoteFormV2({ idPrefix = 'q' }: { idPrefix?: string }) {
  const [step, setStep] = useState(1);
  const [showHumanCheck, setShowHumanCheck] = useState(false);
  const [humanToken, setHumanToken] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);
  
  // Form State
  const [formData, setFormData] = useState({
    Move_From: '',
    Move_To: '',
    Move_Date: '',
    Home_Size: '',
    Name: '',
    Phone: '',
    Email: '',
    Contact_Method: 'Phone'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSizeSelect = (size: string) => {
    setFormData(prev => ({ ...prev, Home_Size: size }));
  };

  const advanceFromStep = () => {
    if (step === 1) {
      if (!humanToken) {
        setShowHumanCheck(true);
        trackQuoteStep(idPrefix, 'human_check');
        return;
      }
      setStep(2);
      trackQuoteStep(idPrefix, 2);
      return;
    }
    if (step === 2 && formData.Home_Size) {
      setStep(3);
      trackQuoteStep(idPrefix, 3);
    }
  };

  const prevStep = () => {
    if (showHumanCheck) {
      setShowHumanCheck(false);
      return;
    }
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleHumanVerified = (token: string) => {
    setHumanToken(token);
    trackHumanCheckComplete(idPrefix);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = setTimeout(() => {
      setShowHumanCheck(false);
      setStep(2);
      trackQuoteStep(idPrefix, 2);
    }, 350);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (showHumanCheck) {
      return;
    }
    if (step < 3) {
      advanceFromStep();
      return;
    }

    if (!humanToken) {
      setStep(1);
      setShowHumanCheck(true);
      return;
    }
    
    setStatus('submitting');
    setErrorMsg('');
    
    const dataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      dataToSend.append(key, value);
    });
    dataToSend.append('Human_Check_Token', humanToken);
    dataToSend.append('Website_URL', websiteUrl);

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        body: dataToSend,
      });

      if (!response.ok) {
        trackFormError(idPrefix, response.status);
        const body = await response.json().catch(() => null);
        if (response.status === 400) {
          setHumanToken('');
        }
        setErrorMsg(
          typeof body?.error === 'string'
            ? body.error
            : 'Please try again or contact us directly.',
        );
        setStatus('error');
        return;
      }
      trackQuoteSubmitted(idPrefix, formData.Home_Size, formData.Contact_Method);
      setStatus('success');
    } catch (error) {
      console.error(error);
      setErrorMsg('Please try again or contact us directly.');
      setStatus('error');
    }
  };

  // We will render success state inside the main section

  return (
    <section className="quote" aria-labelledby={`${idPrefix}-quote-heading`}>
      <div className="container">
        <div style={{ textAlign: 'center' }}>
          <h2 id={`${idPrefix}-quote-heading`} className="section-title" style={{ color: '#fff' }}>
            Lock in an Exact Guaranteed Hourly Rate
          </h2>
          <div className="quote-progress" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '30px', color: '#fff' }}>
            {[
              { num: 1, label: '1. Details' },
              { num: 2, label: '2. Size' },
              { num: 3, label: '3. Contact' },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                className={`progress-step ${step >= s.num ? 'active' : ''}`}
                disabled={(s.num >= step && !(showHumanCheck && s.num === 1)) || status === 'success'}
                onClick={() => {
                  if (status !== 'success' && (s.num < step || (showHumanCheck && s.num === 1))) {
                    setStatus('idle');
                    setShowHumanCheck(false);
                    setStep(s.num);
                  }
                }}
                style={{
                  color: '#fff',
                  opacity: step >= s.num ? 1 : 0.5,
                  fontWeight: step === s.num && !showHumanCheck ? 'bold' : 'normal',
                  cursor: (s.num < step || (showHumanCheck && s.num === 1)) && status !== 'success' ? 'pointer' : 'default',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {status === 'success' ? (
          <div className="quote__form" style={{ textAlign: 'center', color: '#fff', padding: '60px 0', display: 'block' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#FF7A1A" strokeWidth="2" style={{ width: '64px', height: '64px', margin: '0 auto 16px' }}>
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <h3 style={{ fontSize: '28px', marginBottom: '12px' }}>Request Sent!</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '18px', marginInline: 'auto' }}>Denis will be in touch with you shortly.</p>
          </div>
        ) : status === 'error' ? (
          <div className="quote__form" style={{ textAlign: 'center', color: '#fff', padding: '60px 0', display: 'block' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#ff4444" strokeWidth="2" style={{ width: '64px', height: '64px', margin: '0 auto 16px' }}>
              <circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
            <h3 style={{ fontSize: '28px', marginBottom: '12px' }}>Request Not Sent</h3>
            <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '17px', marginBottom: '24px', marginInline: 'auto' }}>
              {errorMsg || 'Please try again or contact us directly.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <a href="tel:+14168327474" className="btn btn--outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>
                Call (416) 832-7474
              </a>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setStatus('idle');
                  setErrorMsg('');
                  if (!humanToken) {
                    setStep(1);
                    setShowHumanCheck(true);
                  }
                }}
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <form className="quote__form progressive-form" onSubmit={handleSubmit}>
          {/* Hidden honeypot field for bots */}
          <div className="hp-field" aria-hidden="true">
            <label htmlFor={`${idPrefix}-website`}>Website</label>
            <input
              id={`${idPrefix}-website`}
              type="text"
              name="Website_URL"
              tabIndex={-1}
              autoComplete="off"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
            />
          </div>

          {step === 1 && !showHumanCheck && (
            <div className="form-step slide-in">
              <div className="quote__field">
                <label className="quote__label" htmlFor={`${idPrefix}-from`}>Moving From (Address)</label>
                <input className="quote__input" type="text" id={`${idPrefix}-from`} name="Move_From" placeholder="Current address" value={formData.Move_From} onChange={handleInputChange} required />
              </div>
              <div className="quote__field">
                <label className="quote__label" htmlFor={`${idPrefix}-to`}>Moving To (Address)</label>
                <input className="quote__input" type="text" id={`${idPrefix}-to`} name="Move_To" placeholder="New address" value={formData.Move_To} onChange={handleInputChange} required />
              </div>
              <div className="quote__field quote__field--full">
                <label className="quote__label" htmlFor={`${idPrefix}-date`}>Target Move Date</label>
                <input className="quote__input" type="date" id={`${idPrefix}-date`} name="Move_Date" value={formData.Move_Date} onChange={handleInputChange} required />
              </div>
            </div>
          )}

          {showHumanCheck && (
            <div className="form-step form-step--single slide-in quote__field--full">
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h3 style={{ color: '#fff', fontSize: '20px', fontWeight: 700, marginBottom: '6px' }}>
                  Quick Human Check
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: '14px', marginInline: 'auto' }}>
                  Slide the moving truck across to continue with your estimate.
                </p>
              </div>
              <SlideToVerify
                onVerified={handleHumanVerified}
                label="Slide the moving truck across to continue"
              />
            </div>
          )}

          {step === 2 && !showHumanCheck && (
            <div className="form-step form-step--single slide-in quote__field--full">
              <label className="quote__label" style={{ marginBottom: '16px', display: 'block', textAlign: 'center' }}>Select Property Size</label>
              <div className="size-selector-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '16px' }}>
                {['Studio', '1 Bedroom', '2 Bedrooms', '3+ Bedrooms', 'Office'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={formData.Home_Size === size}
                    className={`size-card ${formData.Home_Size === size ? 'selected' : ''}`}
                    style={{ 
                      padding: '20px', 
                      background: formData.Home_Size === size ? 'var(--orange)' : 'var(--white)',
                      color: formData.Home_Size === size ? 'var(--white)' : 'var(--navy)',
                      border: '1px solid var(--gray-200)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'all var(--transition)'
                    }}
                    onClick={() => handleSizeSelect(size)}
                  >
                    <div className="size-card-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '32px', height: '32px' }}>
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                      </svg>
                    </div>
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{size}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && !showHumanCheck && (
            <div className="form-step slide-in">
              <div className="quote__field">
                <label className="quote__label" htmlFor={`${idPrefix}-name`}>Your Name</label>
                <input className="quote__input" type="text" id={`${idPrefix}-name`} name="Name" value={formData.Name} onChange={handleInputChange} required />
              </div>
              <div className="quote__field">
                <label className="quote__label" htmlFor={`${idPrefix}-phone`}>Phone Number</label>
                <input className="quote__input" type="tel" id={`${idPrefix}-phone`} name="Phone" value={formData.Phone} onChange={handleInputChange} required />
              </div>
              <div className="quote__field quote__field--full">
                <label className="quote__label" htmlFor={`${idPrefix}-email`}>Email Address</label>
                <input className="quote__input" type="email" id={`${idPrefix}-email`} name="Email" value={formData.Email} onChange={handleInputChange} required />
              </div>
              <div className="quote__field quote__field--full">
                <label className="quote__label" htmlFor={`${idPrefix}-contact-method`}>Preferred Contact Method</label>
                <select className="quote__select" id={`${idPrefix}-contact-method`} name="Contact_Method" value={formData.Contact_Method} onChange={handleInputChange} style={{ color: '#fff' }}>
                  <option value="Phone" style={{ color: '#fff', backgroundColor: '#0b2545' }}>Phone</option>
                  <option value="SMS" style={{ color: '#fff', backgroundColor: '#0b2545' }}>SMS / Text</option>
                  <option value="Email" style={{ color: '#fff', backgroundColor: '#0b2545' }}>Email</option>
                </select>
              </div>
              <div className="quote__field--full" style={{ textAlign: 'center', marginTop: '16px' }}>
                <p className="privacy-microcopy" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', marginInline: 'auto' }}>
                  🔒 Your information is secure. We will never share or sell your contact details.
                </p>
              </div>
            </div>
          )}

          <div className="quote__submit form-nav" style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '24px' }}>
            {(step > 1 || showHumanCheck) && (
              <button type="button" className="btn btn--outline" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} onClick={prevStep}>
                Back
              </button>
            )}
            {!showHumanCheck && (
              <button 
                type={step < 3 ? 'button' : 'submit'} 
                className="btn btn--primary" 
                disabled={status === 'submitting' || (step === 2 && !formData.Home_Size)}
                onClick={(e) => {
                  if (step < 3) {
                    const form = e.currentTarget.closest('form');
                    if (form && form.checkValidity()) {
                      advanceFromStep();
                    } else {
                      form?.reportValidity();
                    }
                  }
                }}
              >
                {step < 3 ? 'Continue' : (status === 'submitting' ? 'Sending...' : 'Request Estimate')}
              </button>
            )}
          </div>
        </form>
        )}
      </div>
    </section>
  );
}
