import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Home from './page';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Home Page', () => {
  it('renders core DCA Moving sections and headline', () => {
    render(<Home />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Toronto's Top-Rated Movers/i }),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Logistics for Every Tier/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /What Our Clients Say/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Common Questions/i })).toBeTruthy();
  });
});
