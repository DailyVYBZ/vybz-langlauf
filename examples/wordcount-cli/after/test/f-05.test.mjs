import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/wordcount.js', import.meta.url));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wordcount-f05-'));
fs.writeFileSync(path.join(dir, 'a.txt'), 'héllo  world\nbye\n');
fs.writeFileSync(path.join(dir, 'b.txt'), 'one\n');
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));

function run(args) {
  return spawnSync(process.execPath, [bin, ...args], { cwd: dir, input: '', encoding: 'utf8', timeout: 10000 });
}

function fails(args, stdout, missing) {
  const result = run(args);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, stdout);
  // The exact messages and nothing else, so no stack trace.
  assert.equal(result.stderr, missing.map((file) => `wordcount: ${file}: no such file\n`).join(''));
}

test('a single missing file is a clear error', () => {
  fails(['nope.txt'], '', ['nope.txt']);
});

test('other files are still counted and the total sums them', () => {
  fails(['a.txt', 'nope.txt', 'b.txt'], '2 3 17 a.txt\n1 1 4 b.txt\n3 4 21 total\n', ['nope.txt']);
});

test('two files with one missing still print a total line', () => {
  fails(['nope.txt', 'b.txt'], '1 1 4 b.txt\n1 1 4 total\n', ['nope.txt']);
});

test('all files missing gives a zero total', () => {
  fails(['x.txt', 'y.txt'], '0 0 0 total\n', ['x.txt', 'y.txt']);
});

test('options still apply when a file is missing', () => {
  fails(['-l', 'a.txt', 'nope.txt'], '2 a.txt\n2 total\n', ['nope.txt']);
});
