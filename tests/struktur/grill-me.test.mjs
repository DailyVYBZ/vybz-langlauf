// Structure test S1-05: the Grill-Me rules in the text of vybz-start (D16, D17).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontmatter } from './lib.mjs';

const { body } = frontmatter('plugin/skills/vybz-start/SKILL.md');
const lower = body.toLowerCase();

test('at most 10 questions per round, bundled in one message', () => {
  assert.match(body, /at most 10 questions/i);
  assert.match(body, /round is one message/i, 'questions must be bundled per round');
});

test('every question carries a recommendation and a one-sentence reason', () => {
  for (const s of ['`Recommendation:`', '`Reason:`', '`Empfehlung:`', '`Grund:`']) assert.ok(body.includes(s), `missing ${s}`);
  assert.match(body, /one sentence/i);
});

test('"all as recommended" is a valid answer', () => {
  assert.ok(body.includes('all as recommended'));
  assert.ok(body.includes('alles wie empfohlen'));
});

test('the eight fields are named', () => {
  for (const field of ['Goal', 'Audience', 'Stage 1 scope', 'Non-goals', 'Acceptance criteria', 'Technology and tests', 'Data and security', 'Budget']) {
    assert.ok(body.includes(field), `field ${field} missing`);
  }
});

test('reads the project first and asks only for gaps', () => {
  for (const s of ['README', 'package.json', 'git log']) assert.ok(body.includes(s), `does not read ${s}`);
  assert.ok(body.indexOf('git log') < body.indexOf('at most 10 questions'), 'reading must come before asking');
  assert.match(body, /never ask what the project already answers/i);
});

test('stops when all fields are filled and every feature has acceptance and test command', () => {
  assert.match(body, /stop as soon as all eight fields are filled and every feature has a checkable acceptance criterion and a test command/i);
});

test('--yes or a run without dialog records recommendations as assumptions', () => {
  assert.ok(body.includes('--yes'));
  assert.ok(body.includes('claude -p'), 'headless runs must count as without dialog');
  assert.match(body, /take your recommendations as the answers/i);
  assert.ok(body.includes('### A1'), 'assumption heading format ### A<n> missing');
  for (const s of ['Assumption:', 'Recommendation:', 'Reason:', '`Annahme:`', '`Empfehlung:`', '`Grund:`']) assert.ok(body.includes(s), `missing ${s}`);
  assert.match(body, /at most 10 assumptions/i);
  assert.ok(lower.includes('decisions.md'), 'assumptions belong in DECISIONS.md');
  assert.match(body, /open for approval/i);
});
