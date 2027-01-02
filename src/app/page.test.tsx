import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Home from './page';
import { SERVICE_AREAS, getServiceAreaBySlug, VERIFIED_REVIEWS_BY_NAME } from '@/lib/service-areas';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Home Page', () => {
  it('renders core DCA Moving sections and headline', () => {
    render(<Home />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Toronto's Top-Rated Movers/i }),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Every Move, Handled With Care/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /What Our Clients Say/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Common Questions/i })).toBeTruthy();
  });
});

describe('GTA Local SEO Service Areas', () => {
  it('defines 20 valid, unique neighborhood pages with valid cross-links and canonical facts', () => {
    expect(SERVICE_AREAS).toHaveLength(20);
    const seen = new Set<string>();

    for (const area of SERVICE_AREAS) {
      expect(seen.has(area.slug)).toBe(false);
      seen.add(area.slug);
      expect(area.localIntro.length).toBeGreaterThanOrEqual(2);
      expect(area.highlights.length).toBe(3);
      expect(area.faqs.length).toBe(3);
      expect(area.metaTitle.length).toBeLessThanOrEqual(65);
      expect(area.metaDescription.length).toBeLessThanOrEqual(165);
      expect(JSON.stringify(area)).not.toContain('dcamoving.com');

      for (const nearby of area.nearbySlugs) {
        expect(getServiceAreaBySlug(nearby)).toBeDefined();
      }
      if (area.featuredReviewName) {
        expect(VERIFIED_REVIEWS_BY_NAME[area.featuredReviewName]).toBeDefined();
      }
    }
  });
});
