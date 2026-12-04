import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/wordcount.js', import.meta.url));

function run(input) {
  return spawnSync(process.execPath, [bin], { input, encoding: 'utf8', timeout: 10000 });
}

test('standard input is counted and printed without a name', () => {
  const result = run('a b\n');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '1 2 4\n');
});

test('empty standard input gives zeros', () => {
  const result = run('');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '0 0 0\n');
});

test('standard input is read to its end, counting code points', () => {
  const result = run('héllo 😀\n'.repeat(50000));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '50000 100000 400000\n');
});
