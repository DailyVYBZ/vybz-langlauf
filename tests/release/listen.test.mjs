// S3-02: entries in curated lists and the plugin directory (D29, D36).
// The format checks pass now; "submitted" fails on purpose until the owner has sent the submissions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readRows, rowProblems, tableRows } from './protokoll.mjs';

const FILE = 'release/einreichungen.md';
const STATUS = ['offen', 'eingereicht', 'aufgenommen', 'entfällt'];
const REQUIRED = ['Anthropic-Plugin-Verzeichnis', 'awesome-claude-code'];
const AWESOME_EARLIEST = '2026-12-18'; // 14 days after the first commit on main (D29)

const rows = readRows(FILE);
const label = (r) => r.Ziel;

test('log lists the plugin directory and awesome-claude-code', () => {
  for (const name of REQUIRED) assert.ok(rows.some((r) => label(r) === name), `${name} row missing`);
});

test('every row has a known status, and done rows a date and an https link', () => {
  assert.deepEqual(rows.flatMap((r) => rowProblems(r, label(r), STATUS, 'offen', 'entfällt')), []);
});

test('awesome-claude-code not before the 14-day limit', () => {
  const row = rows.find((r) => label(r) === 'awesome-claude-code');
  assert.equal(row.Frühestens, AWESOME_EARLIEST);
  if (row.Datum) assert.ok(row.Datum >= AWESOME_EARLIEST, `submitted on ${row.Datum}, before ${AWESOME_EARLIEST}`);
});

test('submitted: directory and awesome-claude-code are no longer open', () => {
  const open = rows.filter((r) => REQUIRED.includes(label(r)) && r.Status === 'offen').map(label);
  assert.deepEqual(open, [], 'still open');
});

test('tableRows reads header and rows', () => {
  assert.deepEqual(tableRows('| Ziel | Status |\n|---|---|\n| a | offen |\n'), [{ Ziel: 'a', Status: 'offen' }]);
});
