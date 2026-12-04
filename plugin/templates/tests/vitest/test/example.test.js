// Smoke test: shows that `npx vitest run` finds and runs the tests of this project.
// One file per feature keeps each feature's test command short,
// e.g. test/f-01.test.js with the command `npx vitest run test/f-01.test.js`.
import { expect, test } from 'vitest';

test('the test runner works', () => {
  expect(1 + 1).toBe(2);
});
