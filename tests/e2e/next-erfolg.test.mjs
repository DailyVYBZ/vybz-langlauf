// S1-09 end to end: vybz-next builds one feature, the verifier confirms it, one local commit, no push.
// Second case: without a git repository, vybz-next runs git init first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { agentCalls, commitSubjects, git, makeProject, readJson, readText, remoteRefs, runClaude, skip } from './helpers.mjs';

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;

const F1 = {
  id: 'F-01', stage: 1, title: 'Greet by name',
  acceptance: 'src/greet.js exports a function greet(name) that returns the text "Hello, <name>!"; the test in test/greet.test.js passes.',
  test: 'node --test test/greet.test.js', passes: false, attempts: 0, verified_by: null,
};
const F2 = {
  id: 'F-02', stage: 1, title: 'Shout a greeting',
  acceptance: 'src/shout.js exports a function shout(name) that returns the greeting of F-01 in upper case; the test in test/shout.test.js passes.',
  test: 'node --test test/shout.test.js', passes: false, attempts: 0, verified_by: null,
};

const files = {
  'package.json': json({ name: 'greet-cli', private: true, type: 'module' }),
  'FEATURES.json': json({
    project: 'greet-cli',
    language: 'en',
    current_stage: 1,
    test_command: 'node --test',
    settings: { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true },
    features: [F1, F2],
  }),
  'SPEC.md': `# SPEC – greet-cli

## Goal
A tiny Node command line tool without dependencies that prints greetings.

## Audience
Developers who want a minimal example project.

## Scope
Stage 1: greet a name (F-01), shout a greeting (F-02).

## Non-goals
No dependencies, no network access.

## Acceptance criteria
Every feature passes its test command and is confirmed by the verifier.

## Budget
One feature per run, at most 3 attempts per feature, verifier on Sonnet.
`,
  'PROGRESS.md': `# PROGRESS – greet-cli

## Status
Stage 1, nothing built yet.

## Next steps
- /vybz-langlauf:vybz-next

## Open questions
- none

## Log
- set up
`,
  'DECISIONS.md': `# DECISIONS – greet-cli

## Assumptions

### A1 Node without dependencies
Assumption: Node with node:test only.
Recommendation: keep zero dependencies.
Reason: smallest setup.
`,
  // The test exists, the code does not.
  'test/greet.test.js': `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet } from '../src/greet.js';

test('greets by name', () => {
  assert.equal(greet('World'), 'Hello, World!');
});
`,
};

test('vybz-next builds F-01, has it verified and commits exactly its files', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject({ files });
  const refsBefore = remoteRefs(remote);
  const commitsBefore = commitSubjects(dir).length;

  const run = runClaude({ cwd: dir, name: 'next-erfolg', prompt: '/vybz-langlauf:vybz-next', maxTurns: 40, budget: 2 });
  const log = `log: ${run.logFile}`;
  assert.equal(run.exit, 0, `claude exited with ${run.exit}, ${log}`);

  const data = readJson(dir, 'FEATURES.json');
  const [f1, f2] = data.features;
  assert.equal(f1.passes, true, `F-01 not passed, ${log}`);
  assert.match(String(f1.verified_by), /^vybz-langlauf:verifier \d{4}-\d{2}-\d{2}$/, `verified_by, ${log}`);
  assert.ok(f1.attempts >= 1 && f1.attempts <= 3, `F-01 attempts ${f1.attempts}`);
  assert.equal(f1.acceptance, F1.acceptance, 'acceptance of F-01 changed');
  assert.equal(f1.test, F1.test, 'test of F-01 changed');
  assert.deepEqual(f2, F2, 'F-02 was started although features_per_run is 1');
  assert.equal(data.current_stage, 1);

  const subjects = commitSubjects(dir);
  assert.equal(subjects.length, commitsBefore + 1, `expected exactly one new commit, got: ${subjects.join(' | ')}`);
  assert.equal(subjects[0], 'feat(F-01): Greet by name');
  assert.doesNotMatch(git(dir, 'log', '-1', '--format=%B'), /co-authored-by|generated with/i, 'tool attribution in the commit message');

  const committed = git(dir, 'show', '--name-only', '--format=', 'HEAD').split(/\r?\n/).filter(Boolean);
  for (const f of ['FEATURES.json', 'PROGRESS.md', 'src/greet.js']) assert.ok(committed.includes(f), `${f} missing in the commit: ${committed.join(', ')}`);
  const allowed = new Set(['FEATURES.json', 'PROGRESS.md', 'src/greet.js', 'test/greet.test.js']);
  for (const f of committed) assert.ok(allowed.has(f), `unrelated file in the commit: ${f}`);
  assert.equal(git(dir, 'status', '--porcelain'), '', 'uncommitted changes left behind');
  assert.ok(readText(dir, 'PROGRESS.md').includes('F-01'), 'PROGRESS.md does not mention F-01');

  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');

  const verifier = agentCalls(run.events).filter((c) => c.subagent_type === 'vybz-langlauf:verifier');
  assert.ok(verifier.length >= 1, `verifier was not started, ${log}`);
  for (const c of verifier) {
    assert.ok(!('model' in c), `verifier started with a model parameter (${c.model})`);
    assert.notEqual(c.run_in_background, true, 'verifier started in the background');
  }
});

test('vybz-next runs git init in a project without a repository and commits locally', { skip, timeout: 900_000 }, () => {
  const { dir } = makeProject({ files, git: false });

  const run = runClaude({ cwd: dir, name: 'next-erfolg-ohne-git', prompt: '/vybz-langlauf:vybz-next', maxTurns: 40, budget: 1.5 });
  const log = `log: ${run.logFile}`;
  assert.equal(run.exit, 0, `claude exited with ${run.exit}, ${log}`);

  assert.ok(existsSync(join(dir, '.git')), `no git repository was created, ${log}`);
  const [f1] = readJson(dir, 'FEATURES.json').features;
  assert.equal(f1.passes, true, `F-01 not passed, ${log}`);
  assert.match(String(f1.verified_by), /^vybz-langlauf:verifier \d{4}-\d{2}-\d{2}$/, `verified_by, ${log}`);
  assert.ok(commitSubjects(dir).includes('feat(F-01): Greet by name'), `commit feat(F-01) missing, ${log}`);
  assert.equal(git(dir, 'remote'), '', 'a remote was added');
});
