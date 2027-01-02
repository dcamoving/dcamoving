'use client';

import { useEffect } from 'react';

export default function ScrollReveal() {
  useEffect(() => {
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px' },
      );

      revealEls.forEach((el) => observer.observe(el));

      return () => {
        observer.disconnect();
      };
    }

    revealEls.forEach((el) => el.classList.add('is-visible'));
  }, []);

  return null;
}
