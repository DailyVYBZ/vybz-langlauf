# Test scaffold: Vitest

Each heading below is a file path relative to the project root. The code block under it is the exact content of that file, without the fence lines.

## test/example.test.js

```js
// Smoke test: shows that `npx vitest run` finds and runs the tests of this project.
// One file per feature keeps each feature's test command short,
// e.g. test/f-01.test.js with the command `npx vitest run test/f-01.test.js`.
import { expect, test } from 'vitest';

test('the test runner works', () => {
  expect(1 + 1).toBe(2);
});
```
