// S1-13: the example project, before (idea only) and after (generated with the plugin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson, readText } from './lib.mjs';

const EX = 'examples/wordcount-cli';
const AFTER = join(ROOT, EX, 'after');

function filesBelow(dir, base = dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? filesBelow(p, base) : [p.slice(base.length + 1).split(String.fromCharCode(92)).join('/')];
  });
}

test('before holds only the idea, no code', () => {
  assert.deepEqual(filesBelow(join(ROOT, EX, 'before')), ['IDEA.md']);
  assert.match(readText(`${EX}/before/IDEA.md`), /node:?\s|Node\.js/);
});

test('after has the four project files and the CLAUDE.md section', () => {
  for (const f of ['SPEC.md', 'FEATURES.json', 'PROGRESS.md', 'DECISIONS.md', 'CLAUDE.md']) assert.ok(existsSync(join(AFTER, f)), f);
  const claude = readText(`${EX}/after/CLAUDE.md`);
  assert.ok(claude.includes('<!-- vybz-langlauf:start -->') && claude.includes('<!-- vybz-langlauf:end -->'));
  assert.ok(!existsSync(join(AFTER, '.git')), 'copied without .git');
});

test('every feature passed and was confirmed by the verifier', () => {
  const f = readJson(`${EX}/after/FEATURES.json`);
  assert.equal(f.language, 'en');
  assert.ok(f.features.length >= 2, 'at least two features');
  for (const x of f.features) {
    assert.equal(x.passes, true, `${x.id} passes`);
    assert.match(String(x.verified_by), /^vybz-langlauf:verifier \d{4}-\d{2}-\d{2}$/, `${x.id} verified_by`);
    assert.ok(x.attempts >= 1 && x.attempts <= f.settings.max_attempts, `${x.id} attempts`);
  }
});

test('no dependencies', () => {
  assert.ok(!existsSync(join(AFTER, 'node_modules')));
  const pkg = join(AFTER, 'package.json');
  if (existsSync(pkg)) {
    const p = readJson(`${EX}/after/package.json`);
    assert.equal(Object.keys({ ...p.dependencies, ...p.devDependencies }).length, 0);
  }
});

test('its test suite passes', () => {
  const { test_command: cmd } = readJson(`${EX}/after/FEATURES.json`);
  assert.match(cmd, /^node --test\b/, 'node:test suite');
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // otherwise the nested node --test skips its files
  const args = cmd.split(/\s+/).slice(1).map((a) => a.replace(/^["']|["']$/g, ''));
  const r = spawnSync('node', args, { cwd: AFTER, env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /(#|ℹ) fail 0\b/);
  assert.doesNotMatch(r.stdout, /(#|ℹ) tests 0\b/);
});
