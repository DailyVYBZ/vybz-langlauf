// End-to-end S1-04 (and the --lang check of S1-06): vybz-start in an existing project.
// Existing files stay byte-exact, CLAUDE.md (CRLF) only gets the section appended, a second run changes nothing.
// Costs subscription quota: runs only with VYBZ_E2E=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitSubjects, git, makeProject, readJson, readText, remoteRefs, runClaude, skip, snapshot } from './helpers.mjs';

const CRLF = '\r\n';
const FILES = {
  'README.md': '# notes-cli\n\nA tiny Node command line tool that stores short notes in a local JSON file and lists them again.\n',
  'package.json': JSON.stringify({ name: 'notes-cli', version: '0.1.0', type: 'module', scripts: { test: 'node --test' } }, null, 2) + '\n',
  'src/notes.js': [
    'export function addNote(list, text) {',
    "  if (!text.trim()) throw new Error('empty note');",
    '  return [...list, { text: text.trim() }];',
    '}',
    '',
  ].join('\n'),
  'test/notes.test.js': [
    "import { test } from 'node:test';",
    "import assert from 'node:assert/strict';",
    "import { addNote } from '../src/notes.js';",
    '',
    "test('addNote appends a trimmed note', () => {",
    "  assert.deepEqual(addNote([], ' hi '), [{ text: 'hi' }]);",
    '});',
    '',
  ].join('\n'),
  'SPEC.md': '# Notes CLI\n\nOur own spec, written before vybz-langlauf.\n\n- Add a note: `notes add <text>`\n- List all notes: `notes list`\n',
  'CLAUDE.md': ['# Project rules', '', '- Keep the code free of dependencies.', '- Use ES modules.', ''].join(CRLF),
};
const PROMPT = '/vybz-langlauf:vybz-start --lang de --yes';
const START = '<!-- vybz-langlauf:start -->';
const END = '<!-- vybz-langlauf:end -->';
const count = (text, s) => text.split(s).length - 1;

test('vybz-start: existing project stays intact, a second run changes nothing', { skip, timeout: 1_800_000 }, () => {
  const { dir, remote } = makeProject({ files: FILES });
  const before = snapshot(dir);
  const refsBefore = remoteRefs(remote);
  const commitsBefore = commitSubjects(dir);

  const r1 = runClaude({ cwd: dir, name: 'start-bestand-1', prompt: PROMPT, maxTurns: 30, budget: 1.5 });
  const why1 = `exit ${r1.exit}, ${r1.result?.subtype ?? 'no result'}, log ${r1.logFile}`;
  const after1 = snapshot(dir);

  for (const [rel, hash] of before) {
    if (rel !== 'CLAUDE.md') assert.equal(after1.get(rel), hash, `${rel} was changed (${why1})`);
  }
  const oldClaude = Buffer.from(FILES['CLAUDE.md'], 'utf8');
  const newClaude = readFileSync(join(dir, 'CLAUDE.md'));
  assert.ok(newClaude.length > oldClaude.length, `CLAUDE.md got no section (${why1})`);
  assert.ok(newClaude.subarray(0, oldClaude.length).equals(oldClaude), 'old CLAUDE.md (with CRLF) is not an exact prefix');
  const added = newClaude.subarray(oldClaude.length).toString('utf8');
  assert.equal(count(added, START), 1, 'start marker not exactly once');
  assert.equal(count(added, END), 1, 'end marker not exactly once');

  for (const f of ['FEATURES.json', 'PROGRESS.md', 'DECISIONS.md']) {
    assert.ok(!before.has(f) && existsSync(join(dir, f)), `missing template ${f} was not added (${why1})`);
    assert.ok(!readText(dir, f).includes('{{'), `${f} still has a {{placeholder}}`);
  }
  const features = readJson(dir, 'FEATURES.json');
  assert.equal(features.language, 'de', '--lang de must beat the English README');
  assert.match(features.test_command, /node --test/, 'existing node:test project keeps node --test');
  assert.match(readText(dir, 'PROGRESS.md'), /^#{1,6}\s+Nächste Schritte/m, 'PROGRESS.md is not German');

  const commits1 = commitSubjects(dir);
  assert.deepEqual(commits1, ['chore: add project plan files', ...commitsBefore], `exactly one setup commit (${why1})`);
  const committed = git(dir, 'show', '--name-only', '--format=', 'HEAD').split(/\r?\n/).filter(Boolean);
  for (const rel of before.keys()) {
    if (rel !== 'CLAUDE.md') assert.ok(!committed.includes(rel), `${rel} is in the setup commit`);
  }
  assert.ok(committed.includes('CLAUDE.md') && committed.includes('FEATURES.json'), 'setup commit lacks CLAUDE.md or FEATURES.json');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');

  const r2 = runClaude({ cwd: dir, name: 'start-bestand-2', prompt: PROMPT, maxTurns: 20, budget: 1 });
  const why2 = `exit ${r2.exit}, ${r2.result?.subtype ?? 'no result'}, log ${r2.logFile}`;
  assert.deepEqual(Object.fromEntries(snapshot(dir)), Object.fromEntries(after1), `second run changed files (${why2})`);
  assert.deepEqual(commitSubjects(dir), commits1, `second run made a commit (${why2})`);
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
