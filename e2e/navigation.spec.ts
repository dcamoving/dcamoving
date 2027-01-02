import { test, expect } from '@playwright/test';

test.describe('Navigation and Mobile Menu', () => {
  test('desktop navigation links should be visible and functional', async ({ page, isMobile }) => {
    if (isMobile) return;
    await page.goto('/');

    const nav = page.locator('.header__nav');
    await expect(nav).toBeVisible();

    // Verify all desktop links are present
    const links = ['Services', 'Areas', 'Reviews', 'About', 'White-Glove', 'Trade & Designers', 'Contact'];
    for (const linkText of links) {
      await expect(nav.locator(`text=${linkText}`)).toBeVisible();
    }

    // Verify sticky top header stays pinned at top of viewport while scrolling
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' as ScrollBehavior }));
    await page.waitForTimeout(100);
    const headerBox = await page.locator('.header').boundingBox();
    expect(headerBox).not.toBeNull();
    expect(Math.round(headerBox!.y)).toBe(0);
    await expect(page.locator('.header')).toHaveClass(/header--scrolled/);
  });

  test('mobile hamburger menu should open and close correctly', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const hamburger = page.locator('button.hamburger');
    const mobileNav = page.locator('#mobile-nav');

    // Wait for the hamburger to be interactable
    await expect(hamburger).toBeVisible();

    // Initially, the mobile nav should not be "is-open"
    await expect(mobileNav).not.toHaveClass(/is-open/);

    // Click hamburger to open
    await hamburger.click();
    await expect(mobileNav).toHaveClass(/is-open/);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    // Click a link inside mobile nav to test closing
    await mobileNav.locator('text=Services').click();

    // Menu should close
    await expect(mobileNav).not.toHaveClass(/is-open/);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('mobile bottom bar should be visible on mobile devices', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const bottomBar = page.locator('.mobile-bottom-bar');
    await expect(bottomBar).toBeVisible();
    await expect(bottomBar.locator('text=Call Now')).toBeVisible();
    await expect(bottomBar.locator('text=Free Estimate')).toBeVisible();
  });

  test('repeated clicks on the same anchor link should re-scroll to the section every time', async ({ page, isMobile }) => {
    await page.goto('/');

    const scrollToBottom = async () => {
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' as ScrollBehavior }));
      await page.waitForTimeout(150);
    };

    const clickServices = async () => {
      if (isMobile) {
        await page.locator('button.hamburger').click();
        await page.locator('#mobile-nav a:has-text("Services")').click();
      } else {
        await page.locator('.header__nav a:has-text("Services")').click();
      }
    };

    // First click from bottom
    await scrollToBottom();
    const bottomY1 = await page.evaluate(() => window.scrollY);
    await clickServices();
    await expect.poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(bottomY1 - 500);

    // Scroll back to bottom while URL is ALREADY /#services, then click Services a SECOND time
    await scrollToBottom();
    const bottomY2 = await page.evaluate(() => window.scrollY);
    expect(page.url()).toContain('#services');
    await clickServices();
    await expect.poll(async () => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(bottomY2 - 500);

    // Test About twice from bottom: must scroll to #about (not top of page!) both times
    const clickAbout = async () => {
      if (isMobile) {
        await page.locator('button.hamburger').click();
        await page.locator('#mobile-nav a:has-text("About Denis")').click();
      } else {
        await page.locator('.header__nav a:has-text("About")').click();
      }
    };

    for (let attempt = 1; attempt <= 2; attempt++) {
      await scrollToBottom();
      await clickAbout();
      await expect
        .poll(
          async () => {
            const rect = await page.locator('#about').boundingBox();
            return rect ? Math.abs(rect.y) : 99999;
          },
          { timeout: 5000 },
        )
        .toBeLessThan(200);
      const y = await page.evaluate(() => window.scrollY);
      expect(y).toBeGreaterThan(500); // Must NOT jump to top of page (0)
    }
  });
});
