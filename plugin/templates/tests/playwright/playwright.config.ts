import { defineConfig } from '@playwright/test';

// Browser tests live in e2e/, apart from unit tests, so each runner only picks up its own files.
export default defineConfig({
  testDir: './e2e',
});
