// Shared helpers for the end-to-end tests (D31). Only node: modules.
// Every run costs subscription quota: tests run only with VYBZ_E2E=1.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PLUGIN_DIR = join(ROOT, 'plugin');
export const LOG_DIR = join(ROOT, 'tests', 'e2e', 'logs');

/** Use as test option: test('name', { skip, timeout: 900_000 }, ...) */
export const skip = process.env.VYBZ_E2E === '1' ? false : 'set VYBZ_E2E=1 to run (uses subscription quota)';

export const DEFAULT_TOOLS = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Agent', 'Bash(git *)', 'Bash(node *)'];

/** Login token for isolated runs: environment first, then (Windows) the user environment in the registry, so no app restart is needed. */
export function oauthToken() {
  if (process.env.VYBZ_E2E_OAUTH_TOKEN) return process.env.VYBZ_E2E_OAUTH_TOKEN;
  if (process.platform !== 'win32') return null;
  try {
    const out = execFileSync('reg', ['query', 'HKCU' + String.fromCharCode(92) + 'Environment', '/v', 'VYBZ_E2E_OAUTH_TOKEN'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const line = out.split(/\r?\n/).find((l) => l.includes('VYBZ_E2E_OAUTH_TOKEN'));
    const value = line && line.trim().split(/\s+/).slice(2).join(' ');
    return value || null;
  } catch {
    return null;
  }
}

const created = new Set();
// Throwaway folders go when the test file passed; after a failure they stay for inspection.
process.once('exit', (code) => {
  if (code || process.exitCode) return;
  for (const d of created) rmSync(d, { recursive: true, force: true, maxRetries: 3 });
});

export function tempDir(prefix = 'vybz-e2e-') {
  const d = mkdtempSync(join(tmpdir(), prefix));
  created.add(d);
  return d;
}

export function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

/**
 * Throwaway project under the system temp folder.
 * files: { 'rel/path': 'content' | Buffer }. With git, a bare repo is set as origin and pushed once,
 * so remoteRefs() can prove that nothing was pushed later.
 */
export function makeProject({ files = {}, git: withGit = true } = {}) {
  const dir = tempDir();
  for (const [rel, content] of Object.entries(files)) {
    const p = join(dir, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  let remote = null;
  if (withGit) {
    git(dir, 'init', '-q', '-b', 'main');
    git(dir, 'config', 'user.name', 'vybz e2e');
    git(dir, 'config', 'user.email', 'e2e@example.com');
    git(dir, 'config', 'commit.gpgsign', 'false');
    git(dir, 'config', 'core.autocrlf', 'false');
    if (Object.keys(files).length) {
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'initial');
    }
    remote = tempDir('vybz-e2e-remote-');
    git(remote, 'init', '-q', '--bare');
    git(dir, 'remote', 'add', 'origin', remote);
    if (Object.keys(files).length) git(dir, 'push', '-q', 'origin', 'main');
  }
  return { dir, remote };
}

/** All refs of the bare remote; unchanged means nothing was pushed. */
export function remoteRefs(remote) {
  return git(remote, 'for-each-ref', '--format=%(refname) %(objectname)');
}

export function commitSubjects(dir) {
  try {
    return git(dir, 'log', '--format=%s').split(/\r?\n/).filter(Boolean);
  } catch {
    return [];
  }
}

/** sha256 of every file below dir (without .git), for byte-exact comparisons. */
export function snapshot(dir) {
  const out = new Map();
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (name === '.git') continue;
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.set(relative(dir, p).split(String.fromCharCode(92)).join('/'), createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(dir);
  return out;
}

export function readJson(dir, rel) {
  const t = readFileSync(join(dir, rel), 'utf8');
  return JSON.parse(t.charCodeAt(0) === 0xfeff ? t.slice(1) : t);
}

export function readText(dir, rel) {
  return readFileSync(join(dir, rel), 'utf8');
}

/** Environment for child claude processes. The outer node --test sets NODE_TEST_CONTEXT; inherited, it makes every inner node --test skip its files as a recursive run. */
function childEnv() {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return env;
}

/** Non -p commands such as "plugin marketplace add" (no login needed). */
export function claudeCli(args, { cwd = ROOT, configDir } = {}) {
  const env = childEnv();
  if (configDir) env.CLAUDE_CONFIG_DIR = configDir;
  const r = spawnSync('claude', args, { cwd, env, encoding: 'utf8', timeout: 180_000 });
  return { exit: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

/**
 * One headless run with fixed limits (D31). Returns exit code, init and result events, all events and the log path.
 * plugin: load ./plugin with --plugin-dir (false when the plugin was installed into configDir).
 * configDir: reuse a config folder (installation tests); otherwise a fresh empty one when a token exists.
 */
export function runClaude({ cwd, prompt, name = 'run', maxTurns = 40, budget = 2, plugin = true, tools = DEFAULT_TOOLS, configDir, extraArgs = [], timeout = 900_000 }) {
  const args = ['-p', '--model', 'sonnet', '--max-turns', String(maxTurns), '--max-budget-usd', String(budget),
    '--permission-mode', 'dontAsk', '--allowedTools', tools.join(','), '--strict-mcp-config',
    '--output-format', 'stream-json', '--verbose', ...extraArgs];
  if (plugin) args.push('--plugin-dir', PLUGIN_DIR);
  const env = childEnv();
  const token = oauthToken();
  const isolated = Boolean(token);
  if (isolated) {
    env.CLAUDE_CONFIG_DIR = configDir || tempDir('vybz-e2e-config-');
    env.CLAUDE_CODE_OAUTH_TOKEN = token;
  } else {
    // Fallback: the user's personal CLAUDE.md still loads (D31), results count only with reservation.
    if (configDir) env.CLAUDE_CONFIG_DIR = configDir;
    args.push('--setting-sources', 'project,local');
  }
  const r = spawnSync('claude', args, { cwd, env, input: prompt, encoding: 'utf8', timeout, maxBuffer: 256 * 1024 * 1024 });
  const raw = r.stdout || '';
  mkdirSync(LOG_DIR, { recursive: true });
  const logFile = join(LOG_DIR, `${name}-${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl`);
  writeFileSync(logFile, raw + (r.stderr ? `${String.fromCharCode(10)}# stderr${String.fromCharCode(10)}${r.stderr}` : ''));
  const events = raw.split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const init = events.find((e) => e.type === 'system' && e.subtype === 'init') || null;
  const result = events.find((e) => e.type === 'result') || null;
  return { exit: r.status, init, result, events, isolated, logFile, text: result?.result || '' };
}

/** Names of subagents the run started (Agent tool calls), e.g. to check that vybz-langlauf:verifier ran without a model parameter. */
export function agentCalls(events) {
  const calls = [];
  for (const e of events) {
    if (e.type !== 'assistant') continue;
    for (const c of e.message?.content || []) {
      if (c.type === 'tool_use' && (c.name === 'Agent' || c.name === 'Task')) calls.push(c.input || {});
    }
  }
  return calls;
}
