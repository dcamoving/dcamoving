'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps, MouseEvent } from 'react';

type HashLinkProps = ComponentProps<typeof Link>;

export default function HashLink({ href, onClick, ...props }: HashLinkProps) {
  const pathname = usePathname();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    const hrefStr = typeof href === 'string' ? href : '';

    // Same-page scroll to top when clicking home logo while already on /
    if (hrefStr === '/' && pathname === '/') {
      e.preventDefault();
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Same-page hash scroll (works repeatedly even if URL hash hasn't changed)
    if (hrefStr.startsWith('/#') && pathname === '/') {
      const targetId = hrefStr.slice(2);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        if (window.location.hash !== `#${targetId}`) {
          window.history.pushState(null, '', hrefStr);
        }
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}
