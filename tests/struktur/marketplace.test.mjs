// S1-02: the repo is the marketplace "dailyvybz" with one entry that points to ./plugin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from './lib.mjs';

test('marketplace.json lists vybz-langlauf from ./plugin', () => {
  const mp = readJson('.claude-plugin/marketplace.json');
  const manifest = readJson('plugin/.claude-plugin/plugin.json');
  assert.equal(mp.name, 'dailyvybz');
  assert.equal(mp.owner?.name, 'DailyVYBZ');
  assert.equal(mp.plugins?.length, 1, 'exactly one plugin entry');
  const [entry] = mp.plugins;
  assert.equal(entry.name, 'vybz-langlauf');
  assert.equal(entry.name, manifest.name, 'entry name equals the manifest name');
  assert.equal(entry.source, './plugin');
  assert.ok(typeof entry.description === 'string' && entry.description.trim(), 'entry has a description');
  assert.ok(existsSync(join(ROOT, entry.source, '.claude-plugin', 'plugin.json')), 'source folder holds the manifest');
});
