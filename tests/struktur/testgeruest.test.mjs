// S1-07: one test scaffold per stack, each with exactly one test file in the runner's usual naming form.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { PLUGIN } from './lib.mjs';

const BASE = join(PLUGIN, 'templates', 'tests');
const TEST_FILE = {
  'node-test': /\.test\.mjs$/,
  playwright: /\.spec\.[cm]?[jt]s$/,
  pytest: /(^|\/)test_\w+\.py$/,
  vitest: /\.(test|spec)\.[cm]?[jt]sx?$/,
};

/** Files of a scaffold, relative to its folder, with "/". */
function files(stack) {
  const dir = join(BASE, stack);
  return readdirSync(dir, { recursive: true })
    .filter((f) => statSync(join(dir, f)).isFile())
    .map((f) => f.split(sep).join('/'))
    .sort();
}

function testFile(stack) {
  const found = files(stack).filter((f) => TEST_FILE[stack].test(f));
  assert.equal(found.length, 1, `${stack}: exactly one test file, found ${found.join(', ') || 'none'}`);
  return join(BASE, stack, found[0]);
}

const read = (path) => readFileSync(path, 'utf8');

test('exactly the four stack scaffolds exist', () => {
  assert.deepEqual(readdirSync(BASE).sort(), Object.keys(TEST_FILE));
});

for (const stack of Object.keys(TEST_FILE)) {
  test(`${stack}: one test file in the usual naming form`, () => {
    testFile(stack);
  });
}

test('node-test imports only node: modules', () => {
  const text = read(testFile('node-test'));
  const specs = [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(specs.length > 0, 'imports found');
  for (const s of specs) assert.ok(s.startsWith('node:'), `not a node: module: ${s}`);
});

test('node-test scaffold passes with a plain `node --test` in its folder', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // otherwise the nested runner reports to this one instead of printing
  const out = execFileSync(process.execPath, ['--test'], { cwd: join(BASE, 'node-test'), env, encoding: 'utf8' });
  assert.match(out, /pass 1\b/);
});

test('vitest and playwright import their runner, pytest defines a test function', () => {
  assert.match(read(testFile('vitest')), /from\s+['"]vitest['"]/);
  assert.match(read(testFile('playwright')), /from\s+['"]@playwright\/test['"]/);
  assert.match(read(testFile('pytest')), /^def test_\w+\(/m);
});

test('playwright is marked as only on explicit request', () => {
  assert.match(read(testFile('playwright')), /only on explicit request/i);
});

test('scaffold files use LF line endings and no BOM', () => {
  for (const stack of Object.keys(TEST_FILE)) {
    for (const f of files(stack)) {
      const raw = read(join(BASE, stack, f));
      assert.notEqual(raw.charCodeAt(0), 0xfeff, `${stack}/${f}: BOM`);
      assert.ok(!raw.includes('\r'), `${stack}/${f}: CR`);
    }
  }
});
