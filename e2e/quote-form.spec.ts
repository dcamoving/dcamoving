import { test, expect } from '@playwright/test';
import { completeSlideToVerify } from './helpers/human-check';

test.describe('Progressive Quote Form', () => {
  test('should successfully complete the 3-step quote form on the homepage', async ({ page }) => {
    // Intercept the API call to avoid sending a real email during the test
    await page.route('/api/quote', async route => {
      const json = { message: 'Estimate request received successfully!' };
      await route.fulfill({ json, status: 200 });
    });

    await page.goto('/');
    const form = page.locator('.hero__form-wrapper');

    // Step 1: Details
    await page.screenshot({ path: 'screenshots/step1.png', fullPage: true });
    await form.locator('input[name="Move_From"]').fill('123 Test St, Toronto');
    await form.locator('input[name="Move_To"]').fill('456 New Home Ave, Vaughan');
    await form.locator('input[name="Move_Date"]').fill('2027-01-01');
    
    await form.locator('button:has-text("Continue")').click();

    // Human Check gate right after Step 1
    await expect(form.locator('h3:has-text("Quick Human Check")')).toBeVisible();
    await completeSlideToVerify(page, form);

    // Step 2: Size (auto-advances after sliding truck across)
    const sizeButton = form.locator('button:has-text("2 Bedrooms")');
    await sizeButton.waitFor({ state: 'visible' });
    await page.screenshot({ path: 'screenshots/step2.png', fullPage: true });
    await sizeButton.click();
    
    await form.locator('button:has-text("Continue")').click();

    // Step 3: Contact
    const phoneInput = form.locator('input[name="Phone"]');
    await phoneInput.waitFor({ state: 'visible' });
    // Expand the dropdown so we can visually check it
    await form.locator('select[name="Contact_Method"]').click();
    await page.screenshot({ path: 'screenshots/step3.png', fullPage: true });
    
    await form.locator('input[name="Name"]').fill('Test User');
    await form.locator('input[name="Phone"]').fill('(416) 555-0000');
    await form.locator('input[name="Email"]').fill('test@example.com');
    await form.locator('select[name="Contact_Method"]').selectOption('Email');

    // Submit the form
    await form.locator('button:has-text("Request Estimate")').click();

    // Verify Success State
    const successMessage = form.locator('h3:has-text("Request Sent!")');
    await successMessage.waitFor({ state: 'visible' });
    
    await expect(successMessage).toBeVisible();
  });

  test('should support back-and-forth step navigation while preserving inputs', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('.hero__form-wrapper');

    // Fill Step 1 and go to human check
    await form.locator('input[name="Move_From"]').fill('100 King St W');
    await form.locator('input[name="Move_To"]').fill('200 Bay St');
    await form.locator('input[name="Move_Date"]').fill('2027-05-01');
    await form.locator('button:has-text("Continue")').click();

    // Back from human check should return to Step 1 with inputs preserved
    await expect(form.locator('h3:has-text("Quick Human Check")')).toBeVisible();
    await form.locator('button:has-text("Back")').click();
    await expect(form.locator('input[name="Move_From"]')).toHaveValue('100 King St W');

    // Proceed again and complete human check
    await form.locator('button:has-text("Continue")').click();
    await completeSlideToVerify(page, form);

    // Step 2: Continue should be disabled before selecting a property size
    await expect(form.locator('button:has-text("3+ Bedrooms")')).toBeVisible();
    await expect(form.locator('button:has-text("Continue")')).toBeDisabled();

    // Go Back to Step 1 and confirm inputs are preserved & human check is not re-asked
    await form.locator('button:has-text("Back")').click();
    await expect(form.locator('input[name="Move_From"]')).toHaveValue('100 King St W');
    await expect(form.locator('input[name="Move_To"]')).toHaveValue('200 Bay St');

    // Go forward directly to Step 2 (already verified), select size, go to Step 3
    await form.locator('button:has-text("Continue")').click();
    await form.locator('button:has-text("3+ Bedrooms")').click();
    await expect(form.locator('button:has-text("Continue")')).toBeEnabled();
    await form.locator('button:has-text("Continue")').click();
    await expect(form.locator('input[name="Name"]')).toBeVisible();

    // Click progress step 1 to jump back directly and confirm state is intact
    await form.locator('button:has-text("1. Details")').click();
    await expect(form.locator('input[name="Move_From"]')).toHaveValue('100 King St W');
  });

  test('contact page form should require human verification and submit successfully', async ({ page }) => {
    await page.route('/api/quote', async route => {
      await route.fulfill({ json: { message: 'Estimate request received successfully!' }, status: 200 });
    });

    await page.goto('/contact');
    const form = page.locator('form.quote__form');
    await expect(form).toBeVisible();
    await expect(form).toHaveCSS('opacity', '1');

    // Submit should be disabled before sliding truck across
    const submitBtn = form.locator('button[type="submit"]');
    await expect(submitBtn).toBeDisabled();

    await form.locator('input[name="Name"]').fill('Contact Tester');
    await form.locator('input[name="Phone"]').fill('(416) 555-2222');
    await form.locator('input[name="Email"]').fill('contact@example.com');

    await completeSlideToVerify(page, form);
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    await expect(page.locator('h3:has-text("Request Sent!")')).toBeVisible();
  });

  test('quote and estate APIs should reject submissions missing valid human verification token', async ({ request }) => {
    const quoteRes = await request.post('/api/quote', {
      multipart: {
        Name: 'Bot User',
        Phone: '4165550000',
        Email: 'bot@example.com',
      },
    });
    expect(quoteRes.status()).toBe(400);

    const estateRes = await request.post('/api/estate-quote', {
      multipart: {
        Name: 'Bot Estate',
        Phone: '4165550000',
        Email: 'bot@example.com',
        Human_Check_Token: 'forged.token',
      },
    });
    expect(estateRes.status()).toBe(400);
  });

  test('should display friendly 12-hour rate limit message when server returns 429', async ({ page }) => {
    await page.route('/api/quote', async route => {
      await route.fulfill({
        status: 429,
        json: {
          error:
            'We already received your request within the last 12 hours. Need to make a change or speak with Denis sooner? Call (416) 832-7474.',
        },
      });
    });

    await page.goto('/contact');
    const form = page.locator('form.quote__form');
    await form.locator('input[name="Name"]').fill('Repeat User');
    await form.locator('input[name="Phone"]').fill('(416) 555-3333');
    await form.locator('input[name="Email"]').fill('repeat@example.com');
    await completeSlideToVerify(page, form);
    await form.locator('button[type="submit"]').click();

    await expect(page.locator('#contact')).toContainText('within the last 12 hours');
    await expect(page.locator('#contact a[href="tel:+14168327474"]')).toBeVisible();
  });
});
