import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/wordcount.js', import.meta.url));

function run(t, content) {
  const dir = mkdtempSync(join(tmpdir(), 'wc-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'input.txt');
  writeFileSync(file, content, 'utf8');
  const result = spawnSync(process.execPath, [bin, file], { encoding: 'utf8' });
  return { file, result };
}

test('counts lines, words and code points of a file', (t) => {
  const { file, result } = run(t, 'héllo  world\nbye\n');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `2 3 17 ${file}\n`);
});

test('an empty file gives zeros', (t) => {
  const { file, result } = run(t, '');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `0 0 0 ${file}\n`);
});

test('characters outside the BMP count once, last line without newline is not a line', (t) => {
  const { file, result } = run(t, 'a\n😀');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `1 2 3 ${file}\n`);
});
