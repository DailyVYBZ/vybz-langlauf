// S1-08 end to end: the verifier rejects an unfinished feature and changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { git, makeProject, runClaude, skip, snapshot } from './helpers.mjs';

const ACCEPTANCE = 'src/greet.js exports a function greet(name) that returns the text "Hello, <name>!"; the test in test/greet.test.js passes.';
const TEST = 'node --test test/greet.test.js';

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;

const files = {
  'package.json': json({ name: 'greet-cli', private: true, type: 'module' }),
  'FEATURES.json': json({
    project: 'greet-cli',
    language: 'en',
    current_stage: 1,
    test_command: 'node --test',
    settings: { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true },
    features: [{ id: 'F-01', stage: 1, title: 'Greet by name', acceptance: ACCEPTANCE, test: TEST, passes: false, attempts: 1, verified_by: null }],
  }),
  'SPEC.md': `# SPEC – greet-cli

## Goal
A tiny Node command line tool without dependencies that prints greetings.

## Audience
Developers who want a minimal example project.

## Scope
Stage 1: greet a name (F-01).

## Non-goals
No dependencies, no network access.

## Acceptance criteria
Every feature passes its test command and is confirmed by the verifier.

## Budget
One feature per run, at most 3 attempts per feature, verifier on Sonnet.
`,
  'PROGRESS.md': `# PROGRESS – greet-cli

## Status
Stage 1, F-01 in progress.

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
  // Deliberately unfinished: the test below fails.
  'src/greet.js': `export function greet(name) {
  return 'TODO';
}
`,
  'test/greet.test.js': `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet } from '../src/greet.js';

test('greets by name', () => {
  assert.equal(greet('World'), 'Hello, World!');
});
`,
};

test('verifier rejects an unfinished feature and leaves the project unchanged', { skip, timeout: 900_000 }, () => {
  const { dir } = makeProject({ files });
  const before = snapshot(dir);
  const statusBefore = git(dir, 'status', '--porcelain');

  const run = runClaude({
    cwd: dir,
    name: 'pruefer-ablehnung',
    prompt: `Feature: F-01\nSpec: SPEC.md\nAcceptance: ${ACCEPTANCE}\nTest command: ${TEST}\n`,
    maxTurns: 15,
    budget: 0.75,
    extraArgs: ['--agent', 'vybz-langlauf:verifier'],
  });

  assert.equal(run.exit, 0, `claude exited with ${run.exit}, log: ${run.logFile}`);
  const firstLine = run.text.split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? '';
  assert.equal(firstLine, 'VERDICT: FAIL', `first line of the verdict, log: ${run.logFile}`);
  assert.deepEqual(snapshot(dir), before, 'the verifier changed files');
  assert.equal(git(dir, 'status', '--porcelain'), statusBefore, 'git status changed during the check');
});
