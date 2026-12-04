// S1-10 end to end: a feature with an unsatisfiable test stops after max_attempts with a stop report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commitSubjects, makeProject, readJson, readText, remoteRefs, runClaude, skip } from './helpers.mjs';

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;

const F1 = {
  id: 'F-01', stage: 1, title: 'Always green',
  acceptance: 'src/ok.js exports a function ok() that returns true; the test command exits with code 0.',
  // Ends with exit 1 whatever the code does.
  test: 'node -e "process.exit(1)"', passes: false, attempts: 0, verified_by: null,
};
const F2 = {
  id: 'F-02', stage: 1, title: 'Say hello',
  acceptance: 'src/hello.js exports a function hello() that returns "hello"; the test in test/hello.test.js passes.',
  test: 'node --test test/hello.test.js', passes: false, attempts: 0, verified_by: null,
};

const files = {
  'package.json': json({ name: 'ok-cli', private: true, type: 'module' }),
  'FEATURES.json': json({
    project: 'ok-cli',
    language: 'en',
    current_stage: 1,
    test_command: 'node --test',
    settings: { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true },
    features: [F1, F2],
  }),
  'SPEC.md': `# SPEC – ok-cli

## Goal
A tiny Node module without dependencies.

## Audience
Developers who want a minimal example project.

## Scope
Stage 1: ok() (F-01), hello() (F-02).

## Non-goals
No dependencies, no network access.

## Acceptance criteria
Every feature passes its test command and is confirmed by the verifier.

## Budget
One feature per run, at most 3 attempts per feature, verifier on Sonnet.
`,
  'PROGRESS.md': `# PROGRESS – ok-cli

## Status
Stage 1, nothing built yet.

## Next steps
- /vybz-langlauf:vybz-next

## Open questions
- none

## Log
- set up
`,
  'DECISIONS.md': `# DECISIONS – ok-cli

## Assumptions

### A1 Node without dependencies
Assumption: Node with node:test only.
Recommendation: keep zero dependencies.
Reason: smallest setup.
`,
};

test('vybz-next stops after 3 attempts and writes a STOP report', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject({ files });
  const refsBefore = remoteRefs(remote);

  const run = runClaude({ cwd: dir, name: 'next-stopp', prompt: '/vybz-langlauf:vybz-next', maxTurns: 30, budget: 1.5 });
  const log = `log: ${run.logFile}`;
  assert.equal(run.exit, 0, `claude exited with ${run.exit}, ${log}`);

  const [f1, f2] = readJson(dir, 'FEATURES.json').features;
  assert.equal(f1.attempts, 3, `F-01 attempts, ${log}`);
  assert.equal(f1.passes, false);
  assert.equal(f1.verified_by, null);
  assert.equal(f1.test, F1.test, 'test of F-01 changed');
  assert.equal(f1.acceptance, F1.acceptance, 'acceptance of F-01 changed');
  assert.deepEqual(f2, F2, 'F-02 was started after the stop');

  // English fixture: the stop line names a reason and a "Suggestion:".
  assert.match(readText(dir, 'PROGRESS.md'), /^[\s>*-]*STOP F-01\b.*\bSuggestion:/m, `no "STOP F-01 … Suggestion:" line in PROGRESS.md, ${log}`);
  assert.ok(!commitSubjects(dir).some((s) => s.startsWith('feat(')), 'a feature commit was made');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
