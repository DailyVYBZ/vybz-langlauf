// S1-01: plugin manifest fields and `claude plugin validate --strict` for marketplace and plugin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from './lib.mjs';

const REPO_URL = 'https://github.com/DailyVYBZ/vybz-langlauf';

test('plugin.json has the agreed fields', () => {
  const m = readJson('plugin/.claude-plugin/plugin.json');
  assert.equal(m.name, 'vybz-langlauf');
  assert.equal(m.version, '1.0.1');
  assert.match(m.description, /long-run starter for Claude Code/);
  assert.deepEqual(m.author, { name: 'DailyVYBZ', url: 'https://dailyvybz.com' });
  assert.equal(m.homepage, REPO_URL);
  assert.equal(m.repository, REPO_URL);
  assert.equal(m.license, 'MIT');
  assert.ok(Array.isArray(m.keywords) && m.keywords.length > 0 && m.keywords.every((k) => typeof k === 'string' && k), 'keywords: non-empty list of strings');
  // engines makes older Claude Code versions reject the manifest (D26).
  assert.ok(!('engines' in m), 'no engines field');
  // Component keys would replace the scan of the standard folders skills/ and agents/.
  for (const key of ['skills', 'agents', 'commands']) assert.ok(!(key in m), `no ${key} key, standard folders are used`);
});

test('plugin icon: square PNG, 512 to 2048 px, under 2 MB (D34)', () => {
  const buf = readFileSync(join(ROOT, 'plugin', '.claude-plugin', 'icon.png'));
  assert.equal(buf.subarray(1, 4).toString('latin1'), 'PNG', 'not a PNG');
  // IHDR starts at byte 16: width and height as 32-bit big-endian.
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, height, `icon is ${width} x ${height}, not square`);
  assert.ok(width >= 512 && width <= 2048, `icon size ${width} px`);
  assert.ok(buf.length < 2 * 1024 * 1024, 'icon is 2 MB or larger');
});

for (const target of ['.', 'plugin']) {
  test(`claude plugin validate ${target} --strict ends with exit 0`, () => {
    const r = spawnSync('claude', ['plugin', 'validate', target, '--strict'], { cwd: ROOT, encoding: 'utf8', timeout: 120_000 });
    assert.ifError(r.error);
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  });
}
