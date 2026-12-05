// S3-03: announcement and feedback channel (D36).
// The format checks pass now; "announced" fails on purpose until every channel is published or dropped.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readText } from '../struktur/lib.mjs';
import { readRows, rowProblems } from './protokoll.mjs';

const FILE = 'release/ankuendigung.md';
const STATUS = ['offen', 'veröffentlicht', 'entfällt'];
const rows = readRows(FILE);
const label = (r) => `${r.Kanal} (${r.Sprache})`;

test('log has the GitHub release and at least one more channel', () => {
  assert.ok(rows.some((r) => r.Kanal === 'GitHub-Release v1.0.0'), 'GitHub release row');
  assert.ok(rows.length >= 2, 'at least two channels');
});

test('every row has a known status, and published rows a date and an https link', () => {
  assert.deepEqual(rows.flatMap((r) => rowProblems(r, label(r), STATUS, 'offen', 'entfällt')), []);
});

test('feedback channel: GitHub issue forms only, named in the log and in CONTRIBUTING', () => {
  for (const f of ['bug_report.yml', 'feature_request.yml', 'config.yml']) assert.ok(existsSync(join(ROOT, '.github', 'ISSUE_TEMPLATE', f)), `${f} missing`);
  assert.match(readText('.github/ISSUE_TEMPLATE/config.yml'), /blank_issues_enabled:\s*false/, 'blank issues off');
  assert.ok(readText(FILE).includes('GitHub-Issues'), 'log names GitHub issues as the channel');
  assert.match(readText('CONTRIBUTING.md'), /issue/i, 'CONTRIBUTING points to issues');
});

test('announced: no channel is still open', () => {
  assert.deepEqual(rows.filter((r) => r.Status === 'offen').map(label), [], 'still open');
});
