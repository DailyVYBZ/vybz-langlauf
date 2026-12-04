// S1-10: cost brake. Templates come from agent B, the run rules from vybz-next.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, readText } from './lib.mjs';

const NEXT = 'plugin/skills/vybz-next/SKILL.md';

for (const lang of ['de', 'en']) {
  test(`FEATURES template (${lang}) has features_per_run 1 and max_attempts 3`, () => {
    const { settings } = readJson(`plugin/templates/${lang}/FEATURES.json`);
    assert.equal(settings?.features_per_run, 1);
    assert.equal(settings?.max_attempts, 3);
  });

  test(`SPEC template (${lang}) has a Budget section`, () => {
    assert.match(readText(`plugin/templates/${lang}/SPEC.md`), /^#{1,6}\s.*\bBudget\b/m);
  });
}

test('vybz-next enforces max_attempts, features_per_run and the stop report', () => {
  const text = readText(NEXT);
  for (const s of ['`max_attempts`', '`features_per_run`', '`STOP <id>`', '`STOPP <id>`']) {
    assert.ok(text.includes(s), `vybz-next: ${s} missing`);
  }
  assert.match(text, /never (?:change|edit|modify)[^.\n]*`acceptance`[^.\n]*`test`/i, 'vybz-next: must forbid changing acceptance and test');
});

test('vybz-next commits locally, by file name and without tool attribution', () => {
  const text = readText(NEXT);
  assert.match(text, /never `git add -A`/i, 'vybz-next: must forbid git add -A');
  assert.match(text, /never push/i, 'vybz-next: must forbid pushing');
  assert.ok(text.includes('feat(<id>): <title>'), 'vybz-next: commit subject feat(<id>): <title> missing');
  assert.match(text, /no `Co-Authored-By` line/, 'vybz-next: must forbid Co-Authored-By');
  assert.match(text, /no "Generated with" line/, 'vybz-next: must forbid "Generated with"');
});
