// S1-01: plugin manifest fields and `claude plugin validate --strict` for marketplace and plugin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ROOT, readJson } from './lib.mjs';

const REPO_URL = 'https://github.com/DailyVYBZ/vybz-langlauf';

test('plugin.json has the agreed fields', () => {
  const m = readJson('plugin/.claude-plugin/plugin.json');
  assert.equal(m.name, 'vybz-langlauf');
  assert.equal(m.version, '0.1.0');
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

for (const target of ['.', 'plugin']) {
  test(`claude plugin validate ${target} --strict ends with exit 0`, () => {
    const r = spawnSync('claude', ['plugin', 'validate', target, '--strict'], { cwd: ROOT, encoding: 'utf8', timeout: 120_000 });
    assert.ifError(r.error);
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  });
}
