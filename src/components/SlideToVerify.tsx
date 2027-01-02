'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface SlideToVerifyProps {
  onVerified: (token: string) => void;
  variant?: 'default' | 'white-glove';
  label?: string;
}

const THUMB_SIZE = 48;
const TRACK_PADDING = 4;
const COMPLETE_THRESHOLD = 0.92;

export default function SlideToVerify({
  onVerified,
  variant = 'default',
  label = 'Slide the moving truck across to verify',
}: SlideToVerifyProps) {
  const [status, setStatus] = useState<'idle' | 'dragging' | 'verifying' | 'verified' | 'error'>(
    'idle',
  );
  const [progress, setProgress] = useState(0);
  const [errorText, setErrorText] = useState('');
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef(0);
  const dragStartProgressRef = useRef(0);
  const dragStartTimeRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);
  const progressRef = useRef(0);

  const fetchChallenge = useCallback(async (): Promise<{ token: string | null; rateLimited?: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/human-check', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          token: null,
          rateLimited: res.status === 429,
          error: typeof data?.error === 'string' ? data.error : undefined,
        };
      }
      if (data && typeof data.challengeToken === 'string') {
        setChallengeToken(data.challengeToken);
        return { token: data.challengeToken };
      }
      return { token: null };
    } catch {
      return { token: null };
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/human-check', { cache: 'no-store' })
      .then(async (res) => ({ status: res.status, data: await res.json().catch(() => null) }))
      .then(({ status, data }) => {
        if (!active) return;
        if (status === 200 && data && typeof data.challengeToken === 'string') {
          setChallengeToken(data.challengeToken);
        } else if (status === 429 && typeof data?.error === 'string') {
          setErrorText(data.error);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const getMaxTravel = () => {
    const track = trackRef.current;
    if (!track) return 1;
    return Math.max(1, track.clientWidth - THUMB_SIZE - TRACK_PADDING * 2);
  };

  const completeVerification = useCallback(
    async (durationMs: number) => {
      setStatus('verifying');
      setErrorText('');
      setProgress(1);
      progressRef.current = 1;

      let rateLimited = false;
      try {
        let activeChallenge = challengeToken;
        if (!activeChallenge) {
          const fetched = await fetchChallenge();
          if (fetched.rateLimited) {
            rateLimited = true;
            throw new Error(fetched.error || 'Too many verification requests. Please wait a few minutes.');
          }
          activeChallenge = fetched.token;
        }
        if (!activeChallenge) {
          throw new Error('Could not initialize verification. Please try again.');
        }

        const res = await fetch('/api/human-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            challengeToken: activeChallenge,
            progress: 1,
            durationMs,
          }),
        });

        const data = await res.json().catch(() => null);
        if (res.status === 429) {
          rateLimited = true;
        }
        if (!res.ok || !data?.token) {
          throw new Error(
            typeof data?.error === 'string' ? data.error : 'Verification failed. Please try again.',
          );
        }

        setStatus('verified');
        onVerified(data.token);
      } catch (err) {
        setStatus('error');
        setProgress(0);
        progressRef.current = 0;
        setChallengeToken(null);
        setErrorText(err instanceof Error ? err.message : 'Please slide across again to verify.');
        if (!rateLimited) {
          void fetchChallenge();
        }
      }
    },
    [challengeToken, fetchChallenge, onVerified],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (status === 'verifying' || status === 'verified') return;
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartProgressRef.current = progressRef.current;
    dragStartTimeRef.current = performance.now();
    setStatus('dragging');
    setErrorText('');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId || status !== 'dragging') return;
    const maxTravel = getMaxTravel();
    const deltaX = e.clientX - dragStartXRef.current;
    const nextProgress = Math.max(0, Math.min(1, dragStartProgressRef.current + deltaX / maxTravel));
    progressRef.current = nextProgress;
    setProgress(nextProgress);

    if (nextProgress >= COMPLETE_THRESHOLD) {
      activePointerIdRef.current = null;
      const durationMs = Math.max(100, Math.round(performance.now() - dragStartTimeRef.current));
      void completeVerification(durationMs);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (progressRef.current >= COMPLETE_THRESHOLD) {
      const durationMs = Math.max(100, Math.round(performance.now() - dragStartTimeRef.current));
      void completeVerification(durationMs);
    } else {
      progressRef.current = 0;
      setProgress(0);
      setStatus('idle');
    }
  };

  // Accessible keyboard support for users who cannot drag with a mouse/touch
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (status === 'verifying' || status === 'verified') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (progressRef.current === 0) {
        dragStartTimeRef.current = performance.now();
      }
      const next = Math.min(1, progressRef.current + 0.25);
      progressRef.current = next;
      setProgress(next);
      if (next >= COMPLETE_THRESHOLD) {
        const durationMs = Math.max(150, Math.round(performance.now() - dragStartTimeRef.current));
        void completeVerification(durationMs);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(0, progressRef.current - 0.25);
      progressRef.current = next;
      setProgress(next);
    } else if (e.key === 'End' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      void completeVerification(220);
    }
  };

  const percent = Math.round(progress * 100);
  const isVerified = status === 'verified';
  const isVerifying = status === 'verifying';
  const isDragging = status === 'dragging';

  return (
    <div
      className={`human-check human-check--${variant} ${isVerified ? 'is-verified' : ''}`}
      data-testid="human-check"
    >
      <div className="human-check__header">
        <span className="human-check__badge">Human Verification</span>
        {isVerified && <span className="human-check__status">Verified</span>}
      </div>

      <div
        ref={trackRef}
        className={`human-check__track ${isDragging ? 'is-dragging' : ''} ${isVerified ? 'is-verified' : ''}`}
        data-testid="human-check-track"
      >
        {/* Fill bar behind the sliding truck */}
        <div
          className="human-check__fill"
          style={{
            width: isVerified
              ? '100%'
              : `calc(${progress} * (100% - ${THUMB_SIZE + TRACK_PADDING * 2}px) + ${THUMB_SIZE + TRACK_PADDING}px)`,
            transition: isDragging ? 'none' : 'width 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {/* Instruction / verified label */}
        <span
          className="human-check__label"
          style={{
            opacity: isVerified || isVerifying ? 1 : Math.max(0.15, 1 - progress * 1.4),
          }}
        >
          {isVerified
            ? "Verified — You're human!"
            : isVerifying
              ? 'Verifying...'
              : label}
        </span>

        {/* Draggable truck handle */}
        <div
          role="slider"
          tabIndex={isVerified ? -1 : 0}
          aria-label="Slide the moving truck across to verify you are human"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={isVerified ? 'Verified' : `${percent}%`}
          data-testid="human-check-thumb"
          className={`human-check__thumb ${isDragging ? 'is-dragging' : ''} ${isVerified ? 'is-verified' : ''}`}
          style={{
            left: `calc(${TRACK_PADDING}px + ${progress} * (100% - ${THUMB_SIZE + TRACK_PADDING * 2}px))`,
            transition: isDragging ? 'none' : 'left 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onKeyDown={handleKeyDown}
        >
          {isVerified ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="1" y="5" width="14" height="11" rx="1.5" />
              <path d="M15 9h4l3 3v4h-7V9z" />
              <circle cx="5.5" cy="18" r="2" />
              <circle cx="18.5" cy="18" r="2" />
            </svg>
          )}
        </div>
      </div>

      {errorText && (
        <p className="human-check__error" role="alert">
          {errorText}
        </p>
      )}
    </div>
  );
}
