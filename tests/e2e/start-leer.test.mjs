// End-to-end S1-03, S1-06 (German) and S1-07 (Node idea): vybz-start with --yes in an empty project.
// Costs subscription quota: runs only with VYBZ_E2E=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { commitSubjects, git, makeProject, readJson, readText, remoteRefs, runClaude, skip } from './helpers.mjs';

const IDEA = 'Ein kleines Kommandozeilenprogramm für Node ohne Abhängigkeiten. Es rechnet Temperaturen zwischen Celsius und Fahrenheit um, zum Beispiel mit dem Aufruf temp 20 C. Zielgruppe sind Schülerinnen und Schüler. Es speichert keine Daten.';
const FILES = ['SPEC.md', 'FEATURES.json', 'PROGRESS.md', 'DECISIONS.md', 'CLAUDE.md'];
const START = '<!-- vybz-langlauf:start -->';
const END = '<!-- vybz-langlauf:end -->';

function headings(text) {
  return text.split(/\r?\n/).filter((l) => /^#{1,6}\s/.test(l)).map((l) => l.replace(/^#{1,6}\s+(?:\d+[.)]?\s+)?/, '').trim());
}

// name holds only letters, spaces and hyphens, so it needs no escaping
function hasHeading(text, name) {
  const re = new RegExp('^' + name + '(?![\\p{L}\\p{N}])', 'iu');
  return headings(text).some((h) => re.test(h));
}

const count = (text, s) => text.split(s).length - 1;

test('vybz-start: German idea with --yes sets up an empty project', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject();
  const refsBefore = remoteRefs(remote);
  const r = runClaude({ cwd: dir, name: 'start-leer', prompt: `/vybz-langlauf:vybz-start ${IDEA} --yes`, maxTurns: 30, budget: 1.5 });
  const why = `exit ${r.exit}, ${r.result?.subtype ?? 'no result'}, log ${r.logFile}`;

  for (const f of FILES) assert.ok(existsSync(join(dir, f)), `${f} missing (${why})`);
  for (const f of FILES) assert.ok(!readText(dir, f).includes('{{'), `${f} still has a {{placeholder}}`);

  const features = readJson(dir, 'FEATURES.json');
  assert.equal(features.language, 'de', why);
  assert.equal(features.current_stage, 1);
  assert.match(features.test_command, /node --test/, 'a Node idea gets node:test (S1-07)');
  assert.deepEqual(features.settings, { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true });
  assert.ok(Array.isArray(features.features) && features.features.length > 0, 'no features');
  assert.ok(features.features.some((f) => f.stage === 1), 'no stage 1 feature');
  assert.equal(new Set(features.features.map((f) => f.id)).size, features.features.length, 'feature ids are not unique');
  for (const f of features.features) {
    assert.match(f.id, /^F-\d{2,}$/);
    assert.ok(Number.isInteger(f.stage) && f.stage >= 1, `${f.id}: stage`);
    assert.ok(typeof f.title === 'string' && f.title.trim(), `${f.id}: title`);
    assert.ok(typeof f.acceptance === 'string' && f.acceptance.trim(), `${f.id}: acceptance`);
    assert.ok(typeof f.test === 'string' && f.test.trim(), `${f.id}: test`);
    assert.equal(f.passes, false, `${f.id}: passes`);
    assert.equal(f.attempts, 0, `${f.id}: attempts`);
    assert.equal(f.verified_by, null, `${f.id}: verified_by`);
  }

  const spec = readText(dir, 'SPEC.md');
  for (const h of ['Ziel', 'Zielgruppe', 'Umfang', 'Nicht-Ziele', 'Abnahmekriterien', 'Budget']) assert.ok(hasHeading(spec, h), `SPEC.md has no section ${h}`);
  const progress = readText(dir, 'PROGRESS.md');
  for (const h of ['Stand', 'Nächste Schritte', 'Offene Fragen', 'Verlauf']) assert.ok(hasHeading(progress, h), `PROGRESS.md has no section ${h}`);

  const claude = readText(dir, 'CLAUDE.md');
  assert.equal(count(claude, START), 1, 'start marker not exactly once');
  assert.equal(count(claude, END), 1, 'end marker not exactly once');
  assert.ok(claude.indexOf(START) < claude.indexOf(END), 'markers in wrong order');

  assert.deepEqual(commitSubjects(dir), ['chore: add project plan files'], `exactly one setup commit (${why})`);
  assert.doesNotMatch(git(dir, 'log', '-1', '--format=%B'), /co-authored-by|generated with/i, 'tool attribution in the commit');
  const committed = git(dir, 'show', '--name-only', '--format=', 'HEAD').split(/\r?\n/);
  for (const f of FILES) assert.ok(committed.includes(f), `${f} is not in the setup commit`);
  assert.equal(git(dir, 'status', '--porcelain'), '', 'files left outside the setup commit');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
