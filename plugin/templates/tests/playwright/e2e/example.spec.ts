// Optional browser test, set up only on explicit request.
// Setup: npm install --save-dev @playwright/test
//        npx playwright install chromium
// Run:   npx playwright test
// Once the app runs, replace setContent with page.goto('<app URL>').
import { expect, test } from '@playwright/test';

test('the page shows its heading', async ({ page }) => {
  await page.setContent('<h1>Hello</h1>');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello');
});
