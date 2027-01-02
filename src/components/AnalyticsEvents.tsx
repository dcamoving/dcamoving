'use client';

import { useEffect } from 'react';
import {
  trackPhoneClick,
  trackEmailClick,
  trackReviewsClick,
  trackWhiteGloveCtaClick,
} from '@/lib/analytics';

function detectLocation(el: HTMLElement): string {
  if (el.closest('.mobile-bottom-bar')) return 'mobile_bottom_bar';
  if (el.closest('#mobile-nav')) return 'mobile_nav';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  if (el.closest('.hero')) return 'hero';
  if (el.closest('#about')) return 'about';
  if (el.closest('#reviews')) return 'reviews';
  if (el.closest('#contact')) return 'contact_section';
  return 'page';
}

export default function AnalyticsEvents() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute('href') || '';
      const location = detectLocation(anchor);

      if (href.startsWith('tel:')) {
        trackPhoneClick(location);
      } else if (href.startsWith('mailto:')) {
        trackEmailClick(location);
      } else if (href.includes('maps.app.goo.gl')) {
        trackReviewsClick(location);
      } else if (href === '/white-glove') {
        trackWhiteGloveCtaClick(location);
      }
    };

    document.addEventListener('click', handleClick, { passive: true });
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, []);

  return null;
}
