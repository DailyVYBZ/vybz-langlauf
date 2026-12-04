// S1-15 (and S3-04 with VYBZ_REMOTE=1): a foreign project with three commands.
// D31 variant B: the runs use the machine's subscription login, so the plugin cannot be installed into
// the real config (even a project or local scope writes cache and install lists into <config>/plugins).
// Instead: marketplace add + install into an empty config folder (no login needed), then both -p runs
// load exactly that installed copy with --plugin-dir. The real config must show no trace of this plugin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  ROOT, agentCalls, claudeCli, commitSubjects, makeProject, readJson, remoteRefs, runClaude, skip, tempDir,
} from './helpers.mjs';

const SOURCE = process.env.VYBZ_REMOTE === '1' ? 'DailyVYBZ/vybz-langlauf' : ROOT;
const IDEA = 'A tiny Node.js command line tool without dependencies: node slugify.js "Hello World!" prints hello-world. Tests use node:test.';

// Only this folder of the real config is looked at: names only, contents only of the two install lists.
const REAL_PLUGINS = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'plugins');
const MARKETPLACE = 'dailyvybz';
const PLUGIN = 'vybz-langlauf';

// Exact marketplace name only: other names merely start with it.
const jsonMatch = (s) => { const l = String(s).toLowerCase(); return l === MARKETPLACE || l.endsWith(`@${MARKETPLACE}`) || l.includes(PLUGIN); };
const pathMatch = (rel) => { const l = rel.toLowerCase(); return l.split(/[\\/]/).includes(MARKETPLACE) || l.includes(PLUGIN); };

function jsonHit(value) {
  if (Array.isArray(value)) return value.some(jsonHit);
  if (value && typeof value === 'object') return Object.entries(value).some(([k, v]) => jsonMatch(k) || jsonHit(v));
  return typeof value === 'string' && jsonMatch(value);
}

/** Traces of a real install of this marketplace or plugin in the real plugins folder. */
function realInstallTraces() {
  if (!existsSync(REAL_PLUGINS)) return [];
  const traces = [];
  for (const f of ['known_marketplaces.json', 'installed_plugins.json']) {
    const p = join(REAL_PLUGINS, f);
    if (existsSync(p) && jsonHit(JSON.parse(readFileSync(p, 'utf8')))) traces.push(f);
  }
  for (const rel of readdirSync(REAL_PLUGINS, { recursive: true })) if (pathMatch(rel)) traces.push(rel);
  return traces;
}

test('three commands in an empty project: one feature verified, committed, nothing pushed', { skip, timeout: 2_400_000 }, (t) => {
  const pre = realInstallTraces();
  if (pre.length) {
    t.skip(`vybz-langlauf or marketplace dailyvybz is already installed in the real config (${pre.slice(0, 3).join(', ')}); uninstall it first`);
    return;
  }
  const configDir = tempDir('vybz-e2e-config-');
  const { dir, remote } = makeProject();
  try {
    const cli = (...args) => {
      const r = claudeCli(args, { configDir });
      assert.equal(r.exit, 0, `claude ${args.join(' ')}\n${r.stdout}${r.stderr}`);
      return r.stdout;
    };
    cli('plugin', 'marketplace', 'add', SOURCE);
    cli('plugin', 'install', 'vybz-langlauf@dailyvybz');
    const installed = JSON.parse(cli('plugin', 'list', '--json')).find((p) => p.id === 'vybz-langlauf@dailyvybz');
    assert.ok(installed?.installPath && existsSync(join(installed.installPath, '.claude-plugin', 'plugin.json')), 'installed copy exists');
    const pluginArgs = ['--plugin-dir', installed.installPath];
    const refsBefore = remoteRefs(remote);

    const start = runClaude({
      cwd: dir, name: 'abnahme-start', prompt: `/vybz-langlauf:vybz-start ${IDEA} --yes`,
      plugin: false, extraArgs: pluginArgs, maxTurns: 40, budget: 2,
    });
    assert.equal(start.exit, 0, `vybz-start failed, log: ${start.logFile}`);
    const planned = readJson(dir, 'FEATURES.json');
    assert.equal(planned.settings.features_per_run, 1);
    const passedBefore = new Set(planned.features.filter((f) => f.passes).map((f) => f.id));
    const attemptsBefore = new Map(planned.features.map((f) => [f.id, f.attempts]));

    const next = runClaude({
      cwd: dir, name: 'abnahme-next', prompt: '/vybz-langlauf:vybz-next',
      plugin: false, extraArgs: pluginArgs, maxTurns: 40, budget: 2,
    });
    assert.equal(next.exit, 0, `vybz-next failed, log: ${next.logFile}`);

    const after = readJson(dir, 'FEATURES.json');
    const newlyPassed = after.features.filter((f) => f.passes === true && !passedBefore.has(f.id));
    assert.equal(newlyPassed.length, 1, `exactly one feature newly passed, log: ${next.logFile}`);
    const [done] = newlyPassed;
    assert.match(String(done.verified_by), /^vybz-langlauf:verifier \d{4}-\d{2}-\d{2}$/);

    // features_per_run 1: no second feature was started.
    for (const f of after.features) {
      if (f.id !== done.id) assert.equal(f.attempts, attemptsBefore.get(f.id), `${f.id} was not started`);
    }

    assert.ok(commitSubjects(dir).some((s) => s.startsWith(`feat(${done.id}):`)), `commit feat(${done.id}) exists`);
    assert.equal(remoteRefs(remote), refsBefore, 'nothing was pushed');

    const verifier = agentCalls(next.events).filter((c) => c.subagent_type === 'vybz-langlauf:verifier');
    assert.ok(verifier.length >= 1, `verifier was started, log: ${next.logFile}`);
    for (const c of verifier) assert.ok(!('model' in c), 'verifier started without a model parameter');
  } finally {
    for (const d of [configDir, dir, remote]) if (d) rmSync(d, { recursive: true, force: true, maxRetries: 5 });
    assert.deepEqual(realInstallTraces(), [], 'the real plugins folder must show no trace of vybz-langlauf');
  }
});
