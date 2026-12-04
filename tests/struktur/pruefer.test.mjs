// S1-08: the verifier agent follows the contract, and vybz-next starts it correctly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontmatter, readText } from './lib.mjs';

const VERIFIER = 'plugin/agents/verifier.md';
const NEXT = 'plugin/skills/vybz-next/SKILL.md';

// "Read, Grep" or a YAML list both become a sorted array.
const names = (v) => String(v ?? '').split(',').map((s) => s.trim()).filter(Boolean).sort();

test('verifier frontmatter follows the contract exactly', () => {
  const { data } = frontmatter(VERIFIER);
  assert.ok(data, `${VERIFIER}: no frontmatter`);
  assert.deepEqual(Object.keys(data).sort(), ['background', 'description', 'disallowedTools', 'maxTurns', 'model', 'name', 'tools'], `${VERIFIER}: unexpected frontmatter keys`);
  assert.equal(data.name, 'verifier');
  assert.ok(typeof data.description === 'string' && data.description.length >= 20, `${VERIFIER}: description too short`);
  assert.equal(data.model, 'sonnet');
  assert.deepEqual(names(data.tools), ['Bash', 'Glob', 'Grep', 'Read']);
  assert.deepEqual(names(data.disallowedTools), ['Edit', 'NotebookEdit', 'Write']);
  assert.equal(data.background, false);
  assert.match(String(data.maxTurns), /^[1-9][0-9]*$/, `${VERIFIER}: maxTurns must be a positive integer`);
});

test('verifier runs the test itself, changes nothing and starts with a VERDICT line', () => {
  const { body } = frontmatter(VERIFIER);
  assert.match(body, /^VERDICT: PASS$/m, 'verifier: line "VERDICT: PASS" missing');
  assert.match(body, /^VERDICT: FAIL$/m, 'verifier: line "VERDICT: FAIL" missing');
  assert.match(body, /first line/i, 'verifier: must say the verdict is the first line');
  assert.match(body, /run the test command yourself/i, 'verifier: must run the test itself');
  assert.match(body, /never create, change, move or delete a file, also not through Bash/i, 'verifier: must forbid changes, also through Bash');
});

test('vybz-next starts vybz-langlauf:verifier without a model parameter and waits', () => {
  const text = readText(NEXT);
  assert.ok(text.includes('`vybz-langlauf:verifier`'), 'vybz-next: must name vybz-langlauf:verifier');
  assert.match(text, /without a `model` parameter/i, 'vybz-next: must start the verifier without a model parameter');
  assert.match(text, /foreground/i, 'vybz-next: must start the verifier in the foreground');
  assert.match(text, /wait for its answer/i, 'vybz-next: must wait for the verdict');
  assert.ok(text.includes('`VERDICT: PASS`'), 'vybz-next: must evaluate VERDICT: PASS');
  assert.ok(text.includes('`git status --porcelain`') && text.includes('`git diff`'), 'vybz-next: must compare git status and git diff before and after');
});
