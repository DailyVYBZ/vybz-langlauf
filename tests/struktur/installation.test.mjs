// S1-02: installation from the local repo as marketplace, in an empty config folder.
// Free: no `claude -p`, no login, no network; the real user config is never touched.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { claudeCli } from '../e2e/helpers.mjs';
import { ROOT, readJson } from './lib.mjs';

/** Last JSON line of a --json command. */
function lastJson(stdout) {
  const line = stdout.trim().split(/\r?\n/).pop();
  return JSON.parse(line);
}

test('marketplace add + install make the plugin and its three skills available', { timeout: 600_000 }, () => {
  const base = mkdtempSync(join(tmpdir(), 'vybz-install-'));
  const configDir = join(base, 'config');
  mkdirSync(configDir);
  const run = (...args) => {
    const r = claudeCli(args, { cwd: base, configDir });
    assert.equal(r.exit, 0, `claude ${args.join(' ')}\n${r.stdout}${r.stderr}`);
    return r.stdout;
  };
  try {
    assert.equal(lastJson(run('plugin', 'marketplace', 'add', ROOT, '--json')).marketplace, 'dailyvybz');
    assert.equal(lastJson(run('plugin', 'install', 'vybz-langlauf@dailyvybz', '--json')).outcome, 'ok');

    const listed = JSON.parse(run('plugin', 'list', '--json')).find((p) => p.id === 'vybz-langlauf@dailyvybz');
    assert.ok(listed, 'plugin list shows vybz-langlauf@dailyvybz');
    assert.equal(listed.enabled, true);
    assert.equal(listed.version, readJson('plugin/.claude-plugin/plugin.json').version);

    // `plugin details` has no --json; its inventory lines read "Skills (3)  a, b, c".
    const details = run('plugin', 'details', 'vybz-langlauf');
    const names = (kind) => (details.match(new RegExp(`^\\s*${kind} \\(\\d+\\)\\s*(.*)$`, 'm'))?.[1] || '').split(/,\s*/).filter(Boolean);
    for (const skill of ['vybz-start', 'vybz-next', 'vybz-report']) assert.ok(names('Skills').includes(skill), `skill ${skill} installed\n${details}`);
    assert.ok(names('Agents').includes('verifier'), `agent verifier installed\n${details}`);
  } finally {
    rmSync(base, { recursive: true, force: true, maxRetries: 5 });
  }
});
