// Smoke test: shows that `node --test` finds and runs the tests of this project.
// One file per feature keeps each feature's test command short,
// e.g. test/f-01.test.mjs with the command `node --test test/f-01.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the test runner works', () => {
  assert.equal(1 + 1, 2);
});
