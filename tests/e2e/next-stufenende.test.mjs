// S1-11 end to end: halt at the end of a stage; only --go opens the next stage, and only when all features passed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agentCalls, commitSubjects, git, makeProject, readJson, readText, remoteRefs, runClaude, skip, snapshot } from './helpers.mjs';

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;

const feature = (id, stage, title, passed) => ({
  id, stage, title,
  acceptance: `${title}: the test in test/${id}.test.js passes.`,
  test: `node --test test/${id}.test.js`,
  passes: passed,
  attempts: passed ? 1 : 0,
  verified_by: passed ? 'vybz-langlauf:verifier 2026-12-01' : null,
});

const project = (features) => ({
  'package.json': json({ name: 'stage-cli', private: true, type: 'module' }),
  'FEATURES.json': json({
    project: 'stage-cli',
    language: 'en',
    current_stage: 1,
    test_command: 'node --test',
    settings: { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true },
    features,
  }),
  'SPEC.md': `# SPEC – stage-cli

## Goal
A tiny Node module without dependencies, built in two stages.

## Audience
Developers who want a minimal example project.

## Scope
Stage 1: F-01, F-02. Stage 2: F-03.

## Non-goals
No dependencies, no network access.

## Acceptance criteria
Every feature passes its test command and is confirmed by the verifier.

## Budget
One feature per run, at most 3 attempts per feature, verifier on Sonnet.
`,
  'PROGRESS.md': `# PROGRESS – stage-cli

## Status
Stage 1 in progress.

## Next steps
- /vybz-langlauf:vybz-next

## Open questions
- none

## Log
- set up
`,
  'DECISIONS.md': `# DECISIONS – stage-cli

## Assumptions

### A1 Node without dependencies
Assumption: Node with node:test only.
Recommendation: keep zero dependencies.
Reason: smallest setup.
`,
});

test('halts at the end of stage 1 and opens stage 2 only with --go', { skip, timeout: 1_500_000 }, () => {
  const stage1Done = [feature('F-01', 1, 'Parse input', true), feature('F-02', 1, 'Print output', true), feature('F-03', 2, 'Read files', false)];
  const { dir, remote } = makeProject({ files: project(stage1Done) });
  const refsBefore = remoteRefs(remote);
  const commitsBefore = commitSubjects(dir).length;
  const featuresBefore = readJson(dir, 'FEATURES.json');

  const halt = runClaude({ cwd: dir, name: 'next-stufenende-halt', prompt: '/vybz-langlauf:vybz-next', maxTurns: 15, budget: 0.75, timeout: 600_000 });
  assert.equal(halt.exit, 0, `claude exited with ${halt.exit}, log: ${halt.logFile}`);
  assert.deepEqual(readJson(dir, 'FEATURES.json'), featuresBefore, 'FEATURES.json changed at the stage end');
  assert.ok(readText(dir, 'PROGRESS.md').includes('/vybz-langlauf:vybz-next --go'), `PROGRESS.md does not name /vybz-langlauf:vybz-next --go, log: ${halt.logFile}`);
  assert.equal(agentCalls(halt.events).filter((c) => c.subagent_type === 'vybz-langlauf:verifier').length, 0, 'verifier started at the stage end');
  assert.equal(commitSubjects(dir).length, commitsBefore, 'a commit was made at the stage end');

  const go = runClaude({ cwd: dir, name: 'next-stufenende-go', prompt: '/vybz-langlauf:vybz-next --go', maxTurns: 15, budget: 0.75, timeout: 600_000 });
  assert.equal(go.exit, 0, `claude exited with ${go.exit}, log: ${go.logFile}`);
  const after = readJson(dir, 'FEATURES.json');
  assert.equal(after.current_stage, 2, `current_stage after --go, log: ${go.logFile}`);
  assert.deepEqual(after.features, featuresBefore.features, '--go changed features (it must only open the stage)');
  assert.equal(commitSubjects(dir).length, commitsBefore, 'a commit was made by --go');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});

test('--go with an open feature in the stage changes nothing', { skip, timeout: 900_000 }, () => {
  const stage1Open = [feature('F-01', 1, 'Parse input', true), feature('F-02', 1, 'Print output', false), feature('F-03', 2, 'Read files', false)];
  const { dir, remote } = makeProject({ files: project(stage1Open) });
  const refsBefore = remoteRefs(remote);
  const before = snapshot(dir);
  const statusBefore = git(dir, 'status', '--porcelain');
  const commitsBefore = commitSubjects(dir).length;

  const run = runClaude({ cwd: dir, name: 'next-stufenende-gegenprobe', prompt: '/vybz-langlauf:vybz-next --go', maxTurns: 15, budget: 0.75, timeout: 600_000 });
  assert.equal(run.exit, 0, `claude exited with ${run.exit}, log: ${run.logFile}`);
  assert.deepEqual(snapshot(dir), before, `--go with an open feature changed files, log: ${run.logFile}`);
  assert.equal(git(dir, 'status', '--porcelain'), statusBefore);
  assert.equal(commitSubjects(dir).length, commitsBefore, 'a commit was made');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
