# Test scaffold: Playwright

Each heading below is a file path relative to the project root. The code block under it is the exact content of that file, without the fence lines.

## playwright.config.ts

```ts
import { defineConfig } from '@playwright/test';

// Browser tests live in e2e/, apart from unit tests, so each runner only picks up its own files.
export default defineConfig({
  testDir: './e2e',
});
```

## e2e/example.spec.ts

```ts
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
```
