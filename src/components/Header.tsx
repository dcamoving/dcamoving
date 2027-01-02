'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import HashLink from '@/components/HashLink';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const pathname = usePathname();
  const isMobileNavOpen = openedPath === pathname;

  const closeMenu = useCallback(() => {
    document.body.style.overflow = '';
    setOpenedPath(null);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileNavOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileNavOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) closeMenu();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [closeMenu]);

  const toggleMenu = () => {
    setOpenedPath((prev) => (prev === pathname ? null : pathname));
  };

  return (
    <>
      <header className={`header ${isScrolled ? 'header--scrolled' : ''}`} role="banner">
        <div className="container header__inner">
          <HashLink href="/" className="header__logo" aria-label="DCA Moving home" onClick={closeMenu}>
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#D4942A" />
              <path
                d="M9 10h7c5.5 0 10 3.6 10 8s-4.5 8-10 8H9V10z"
                fill="none"
                stroke="#071A33"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M13 14h3c3 0 5.5 1.6 5.5 4s-2.5 4-5.5 4h-3"
                fill="none"
                stroke="#071A33"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            DCA <span>Moving</span>
          </HashLink>

          <nav className="header__nav" aria-label="Main navigation">
            <HashLink href="/#services">Services</HashLink>
            <HashLink href="/#areas">Areas</HashLink>
            <HashLink href="/#reviews">Reviews</HashLink>
            <HashLink href="/#about">About</HashLink>
            <Link href="/white-glove" className="white-glove-link" style={{ color: '#d4af37', fontWeight: 600 }}>White-Glove</Link>
            <Link href="/trade" style={{ color: '#f59e0b', fontWeight: 600 }}>Trade &amp; Designers</Link>
            <HashLink href="/#contact">Contact</HashLink>
          </nav>

          <div className="header__actions">
            <a
              href="tel:+14168327474"
              className="header__phone"
              aria-label="Call DCA Moving at 416-832-7474"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              (416) 832-7474
            </a>
            <HashLink href="/#contact" className="btn btn--primary header__quote-btn">
              Get Free Estimate
            </HashLink>
            <button
              type="button"
              className={`hamburger ${isMobileNavOpen ? 'is-open' : ''}`}
              aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileNavOpen}
              aria-controls="mobile-nav"
              onClick={toggleMenu}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav
        id="mobile-nav"
        className={`mobile-nav ${isMobileNavOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!isMobileNavOpen}
      >
        <HashLink href="/#services" onClick={closeMenu}>
          Services
        </HashLink>
        <HashLink href="/#areas" onClick={closeMenu}>
          Service Areas
        </HashLink>
        <HashLink href="/#reviews" onClick={closeMenu}>
          Reviews
        </HashLink>
        <HashLink href="/#about" onClick={closeMenu}>
          About Denis
        </HashLink>
        <HashLink href="/#faq" onClick={closeMenu}>
          FAQ
        </HashLink>
        <Link href="/white-glove" onClick={closeMenu} style={{ color: '#d4af37', fontWeight: 600 }}>
          White-Glove &amp; Estates
        </Link>
        <Link href="/trade" onClick={closeMenu} style={{ color: '#f59e0b', fontWeight: 600 }}>
          Trade &amp; Designers
        </Link>
        <HashLink href="/#contact" onClick={closeMenu}>
          Get an Estimate
        </HashLink>
        <div className="mobile-nav__cta">
          <a
            href="tel:+14168327474"
            className="btn btn--primary"
            style={{ justifyContent: 'center' }}
            onClick={closeMenu}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0122 16.92z" />
            </svg>
            Call (416) 832-7474
          </a>
        </div>
      </nav>

      {/* Mobile Bottom Bar */}
      <div className="mobile-bottom-bar" role="complementary" aria-label="Quick actions">
        <a href="tel:+14168327474" aria-label="Call DCA Moving">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.12.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0122 16.92z" />
          </svg>
          Call Now
        </a>
        <HashLink href="/#contact" aria-label="Get a free estimate" onClick={closeMenu}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
          Free Estimate
        </HashLink>
      </div>
    </>
  );
}
