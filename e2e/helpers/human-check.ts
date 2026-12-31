import { Locator, Page, expect } from '@playwright/test';

/**
 * Simulates a real user sliding the moving truck handle across the human-check track.
 */
export async function completeSlideToVerify(page: Page, scope: Locator) {
  const track = scope.getByTestId('human-check-track');
  const thumb = scope.getByTestId('human-check-thumb');

  await track.scrollIntoViewIfNeeded();
  await expect(thumb).toBeVisible();

  const trackBox = await track.boundingBox();
  const thumbBox = await thumb.boundingBox();

  if (!trackBox || !thumbBox) {
    throw new Error('Human check slider bounding box not available');
  }

  const startX = thumbBox.x + thumbBox.width / 2;
  const startY = thumbBox.y + thumbBox.height / 2;
  const endX = trackBox.x + trackBox.width - thumbBox.width / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();

  // Drag smoothly across the track in several steps so durationMs >= 100ms
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    const x = startX + ((endX - startX) * i) / steps;
    await page.mouse.move(x, startY);
    await page.waitForTimeout(15);
  }

  await page.mouse.up();
}
