// End-to-end S1-07: the test scaffold follows the stack. A Python idea gets pytest, a project with Vitest keeps Vitest,
// another language (Go) keeps its named test command and gets no scaffold.
// Costs subscription quota: runs only with VYBZ_E2E=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { DEFAULT_TOOLS, PLUGIN_DIR, commitSubjects, makeProject, readJson, remoteRefs, runClaude, skip, snapshot } from './helpers.mjs';

/** Files of a scaffold template, relative to its folder; vybz-start writes them to the same paths in the project. */
function scaffoldFiles(stack) {
  const base = join(PLUGIN_DIR, 'templates', 'tests', stack);
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(base, p).split(sep).join('/'));
    }
  };
  walk(base);
  return out;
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
  for (const rel of scaffoldFiles('pytest')) assert.ok(existsSync(join(dir, rel)), `pytest scaffold ${rel} missing (${why(r)})`);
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
  for (const rel of scaffoldFiles('vitest')) assert.ok(existsSync(join(dir, rel)), `Vitest scaffold ${rel} missing (${why(r)})`);
  const after = snapshot(dir);
  for (const [rel, hash] of before) assert.equal(after.get(rel), hash, `${rel} was changed`);
  assert.ok(!existsSync(join(dir, 'node_modules')), 'packages were installed');
  assert.ok(commitSubjects(dir).includes('chore: add project plan files'), 'setup commit missing');
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
