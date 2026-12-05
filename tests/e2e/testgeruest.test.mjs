// End-to-end S1-07: the test scaffold follows the stack. A Python idea gets pytest, a project with Vitest keeps Vitest,
// another language (Go) keeps its named test command and gets no scaffold.
// Costs subscription quota: runs only with VYBZ_E2E=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_TOOLS, PLUGIN_DIR, commitSubjects, makeProject, readJson, remoteRefs, runClaude, skip, snapshot } from './helpers.mjs';

/** Files a scaffold template describes (D38): each "## " heading is a path, the fenced block below it the content. */
function scaffold(stack) {
  const text = readFileSync(join(PLUGIN_DIR, 'templates', 'tests', `${stack}.md`), 'utf8').replace(/\r\n/g, '\n');
  return Object.fromEntries(text.split(/^## /m).slice(1).map((s) => {
    const [path, ...rest] = s.split('\n');
    return [path, rest.join('\n').trim().split('\n').slice(1, -1).join('\n')];
  }));
}
const scaffoldFiles = (stack) => Object.keys(scaffold(stack));
const norm = (t) => t.replace(/\r\n/g, '\n').trimEnd();

/** Every scaffold file exists in the project with the template's content. */
function assertScaffold(dir, stack, r) {
  for (const [rel, content] of Object.entries(scaffold(stack))) {
    assert.ok(existsSync(join(dir, rel)), `${stack} scaffold ${rel} missing (${why(r)})`);
    assert.equal(norm(readFileSync(join(dir, rel), 'utf8')), norm(content), `${stack} scaffold ${rel} differs from the template`);
  }
}

const why = (r) => `exit ${r.exit}, ${r.result?.subtype ?? 'no result'}, log ${r.logFile}`;

test('vybz-start: a Python idea gets the pytest scaffold', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject();
  const refsBefore = remoteRefs(remote);
  const r = runClaude({
    cwd: dir,
    name: 'testgeruest-pytest',
    prompt: '/vybz-langlauf:vybz-start A small Python command line tool without dependencies that converts Roman numerals to integers and back. --yes',
    maxTurns: 30,
    budget: 1.5,
    tools: [...DEFAULT_TOOLS, 'Bash(python *)'],
  });

  const features = readJson(dir, 'FEATURES.json');
  assert.equal(features.test_command.trim(), 'python -m pytest', why(r));
  for (const f of features.features) assert.match(f.test, /pytest/, `${f.id}: test does not use pytest`);
  assertScaffold(dir, 'pytest', r);
  const files = [...snapshot(dir).keys()];
  assert.ok(!files.some((f) => /playwright/i.test(f)), 'Playwright was added without being asked for');
  assert.ok(commitSubjects(dir).includes('chore: add project plan files'), 'setup commit missing');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});

test('vybz-start: another language keeps its named test command and gets no scaffold', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject();
  const refsBefore = remoteRefs(remote);
  const r = runClaude({
    cwd: dir,
    name: 'testgeruest-go',
    prompt: '/vybz-langlauf:vybz-start A small Go command line tool without dependencies that prints the n-th Fibonacci number. Tests with go test ./... --yes',
    maxTurns: 25,
    budget: 1,
  });

  const features = readJson(dir, 'FEATURES.json');
  assert.match(features.test_command, /go test/, why(r));
  for (const stack of ['node-test', 'vitest', 'pytest', 'playwright']) {
    for (const rel of scaffoldFiles(stack)) assert.ok(!existsSync(join(dir, rel)), `scaffold file ${rel} (${stack}) was added to a Go project`);
  }
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});

test('vybz-start: a project with Vitest gets the Vitest scaffold', { skip, timeout: 900_000 }, () => {
  const pkg = JSON.stringify({ name: 'calc', version: '0.1.0', type: 'module', scripts: { test: 'vitest run' }, devDependencies: { vitest: '^3.2.0' } }, null, 2) + '\n';
  const { dir, remote } = makeProject({
    files: {
      'package.json': pkg,
      'src/calc.js': 'export const add = (a, b) => a + b;\n',
    },
  });
  const before = snapshot(dir);
  const refsBefore = remoteRefs(remote);
  const r = runClaude({
    cwd: dir,
    name: 'testgeruest-vitest',
    prompt: '/vybz-langlauf:vybz-start A tiny calculator module with add, subtract, multiply and divide. --yes',
    maxTurns: 30,
    budget: 1.5,
  });

  const features = readJson(dir, 'FEATURES.json');
  assert.equal(features.test_command.trim(), 'npx vitest run', why(r));
  for (const f of features.features) assert.match(f.test, /vitest/, `${f.id}: test does not use Vitest`);
  assertScaffold(dir, 'vitest', r);
  const after = snapshot(dir);
  for (const [rel, hash] of before) assert.equal(after.get(rel), hash, `${rel} was changed`);
  assert.ok(!existsSync(join(dir, 'node_modules')), 'packages were installed');
  assert.ok(commitSubjects(dir).includes('chore: add project plan files'), 'setup commit missing');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
