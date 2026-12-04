import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin/wordcount.js', import.meta.url));

function run(t, contents) {
  const dir = mkdtempSync(join(tmpdir(), 'wc-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = contents.map((content, i) => {
    const file = join(dir, `input-${i}.txt`);
    writeFileSync(file, content, 'utf8');
    return file;
  });
  const result = spawnSync(process.execPath, [bin, ...files], { encoding: 'utf8' });
  return { files, result };
}

test('two files give one line each and a total line', (t) => {
  const { files, result } = run(t, ['héllo  world\nbye\n', 'a b\n']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `2 3 17 ${files[0]}\n1 2 4 ${files[1]}\n3 5 21 total\n`);
});

test('three files keep the given order, also with an empty one', (t) => {
  const { files, result } = run(t, ['x\n', '', 'y z']);
  const [a, b, c] = files;
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `1 1 2 ${a}\n0 0 0 ${b}\n0 2 3 ${c}\n1 3 5 total\n`);
});

test('one file has no total line', (t) => {
  const { files, result } = run(t, ['a b\n']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `1 2 4 ${files[0]}\n`);
});
