import { test, expect } from '@playwright/test';

test.describe('Cross-Device Layout QA', () => {
  const routes = ['/', '/contact', '/white-glove', '/trade', '/privacy', '/movers/toronto', '/movers/rosedale', '/movers/bridle-path'];

  for (const route of routes) {
    test(`Check for horizontal overflow, CSP errors, and anomalies on ${route}`, async ({ page }) => {
      const cspViolations: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error' && msg.text().toLowerCase().includes('content security policy')) {
          cspViolations.push(msg.text());
        }
      });

      await page.goto(route);

      // Check for body overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      expect(hasHorizontalScroll).toBe(false);

      // Check for elements overflowing their containers
      const overflowingElements = await page.evaluate(() => {
        const all = document.querySelectorAll('*');
        const overflows: string[] = [];
        all.forEach((el) => {
          if (['HTML', 'BODY', 'SCRIPT', 'STYLE', 'META', 'HEAD'].includes(el.tagName)) return;
          if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
            if (['INPUT', 'TEXTAREA'].includes(el.tagName)) return;
            overflows.push(`${el.tagName}.${el.className}`);
          }
        });
        return overflows;
      });

      expect(overflowingElements).toEqual([]);
      expect(cspViolations).toEqual([]);

      // Basic visibility checks for key elements
      if (route === '/') {
        await expect(page.locator('.header')).toBeVisible();
        await expect(page.locator('.hero')).toBeVisible();
        await expect(page.locator('.footer')).toBeVisible();
      }
    });
  }
});
