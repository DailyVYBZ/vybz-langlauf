import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/wordcount.js', import.meta.url));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wordcount-f04-'));
fs.writeFileSync(path.join(dir, 'a.txt'), 'héllo  world\nbye\n');
fs.writeFileSync(path.join(dir, 'b.txt'), 'one\n');
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));

function run(args, input = '') {
  return spawnSync(process.execPath, [bin, ...args], { cwd: dir, input, encoding: 'utf8', timeout: 10000 });
}

function prints(args, expected, input) {
  const result = run(args, input);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, expected);
}

test('single options show only that count', () => {
  prints(['-l', 'a.txt'], '2 a.txt\n');
  prints(['-w', 'a.txt'], '3 a.txt\n');
  prints(['-c', 'a.txt'], '17 a.txt\n');
});

test('order is fixed, separate or combined', () => {
  prints(['-w', '-l', 'a.txt'], '2 3 a.txt\n');
  prints(['-wl', 'a.txt'], '2 3 a.txt\n');
  prints(['-c', '-w', 'a.txt'], '3 17 a.txt\n');
  prints(['-cwl', 'a.txt'], '2 3 17 a.txt\n');
});

test('without options all three are shown', () => {
  prints(['a.txt'], '2 3 17 a.txt\n');
});

test('options apply to the total line', () => {
  prints(['-wl', 'a.txt', 'b.txt'], '2 3 a.txt\n1 1 b.txt\n3 4 total\n');
});

test('options apply to standard input', () => {
  prints(['-w'], '2\n', 'a b\n');
  prints(['-cl'], '1 4\n', 'a b\n');
});

test('an unknown option is an error without counts', () => {
  for (const args of [['-x', 'a.txt'], ['a.txt', '-x'], ['-lx', 'a.txt'], ['-x']]) {
    const result = run(args, 'a b\n');
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /-x/);
  }
});
