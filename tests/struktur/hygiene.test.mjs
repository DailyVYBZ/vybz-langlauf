// S1-14: hygiene and platform checks over every repo file (D30).
// Messages name file and kind only, never the matched text; blocked terms only as a count.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PATTERNS, blockedPhrases, blocklist, isText, readText, repoFiles } from './lib.mjs';

const files = repoFiles();
const texts = new Map(files.filter(isText).map((f) => [f, readText(f)]));

const plugin = files.filter((f) => f.startsWith('plugin/'));
// Example test files that vybz-start copies into user projects; the plugin never runs them.
const testTemplates = (f) => f.startsWith('plugin/templates/tests/');
const pluginCore = plugin.filter((f) => !testTemplates(f));

const DRIVE_PATH = /(^|[^A-Za-z0-9])[A-Za-z]:[\\/]/m;
const SHELL_EMBED = /!`/;
const PLATFORM_CMDS = new Set(['rm', 'cp', 'mv', 'del', 'copy', 'cat', 'ls', 'sed', 'powershell', 'pwsh', 'cmd']);

function report(findings) {
  assert.equal(findings.length, 0, `${findings.length} finding(s):\n${findings.join('\n')}`);
}

test('no blocked terms and no private patterns in any repo file', () => {
  const hashes = blocklist();
  const findings = [];
  for (const [f, text] of texts) {
    const hits = blockedPhrases(`${f}\n${text}`, hashes).length;
    if (hits) findings.push(`${f}: blocklist (${hits} hit${hits > 1 ? 's' : ''})`);
    for (const [kind, re] of Object.entries(PATTERNS)) if (re.test(text)) findings.push(`${f}: ${kind}`);
  }
  report(findings);
});

test('plugin files: no shell embedding and no drive-letter paths', () => {
  const findings = [];
  for (const f of plugin) {
    const text = texts.get(f);
    if (text === undefined) continue;
    if (SHELL_EMBED.test(text)) findings.push(`${f}: shell embedding`);
    if (DRIVE_PATH.test(text)) findings.push(`${f}: drive-letter path`);
  }
  report(findings);
});

test('plugin skills, agents and templates: only Markdown and JSON, no bin/', () => {
  const findings = [];
  for (const f of pluginCore) {
    if (f.startsWith('plugin/bin/')) findings.push(`${f}: bin folder`);
    // The directory icon is the one allowed non-text file (D34); it carries no code.
    else if (!/\.(md|json)$/i.test(f) && f !== 'plugin/.claude-plugin/icon.png') findings.push(`${f}: not Markdown or JSON`);
  }
  report(findings);
});

/** Command lines to check: fenced code lines, inline code spans with an argument, Bash(...) rules. */
function markdownCommands(text) {
  const out = [];
  const fence = /^\s*(```|~~~)[^\n]*\n([\s\S]*?)^\s*\1\s*$/gm;
  for (const m of text.matchAll(fence)) for (const line of m[2].split(/\r?\n/)) out.push({ cmd: line, alone: true });
  const rest = text.replace(fence, '');
  for (const m of rest.matchAll(/`([^`\n]+)`/g)) out.push({ cmd: m[1], alone: false });
  for (const m of text.matchAll(/Bash\(([^)\n]*)\)/g)) out.push({ cmd: m[1], alone: true });
  return out;
}

/** shortcut: only command positions are checked, so prose such as "copy the template" stays allowed. */
function platformCommand(cmd, alone) {
  for (const seg of cmd.split(/&&|\|\||[;|]/)) {
    const words = seg.trim().replace(/^\$\s+/, '').split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    const first = words[0].toLowerCase().replace(/\.exe$/, '');
    if (first === 'mkdir' && words.includes('-p')) return true;
    if (PLATFORM_CMDS.has(first) && (alone || words.length > 1)) return true;
  }
  return false;
}

function jsonCommands(value, key = '') {
  if (typeof value === 'string') return /^test$|command$/.test(key) ? [value] : [];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => jsonCommands(v, Array.isArray(value) ? key : k));
  return [];
}

test('plugin skills, agents and templates: no platform-specific shell commands', () => {
  const findings = [];
  for (const f of pluginCore) {
    const text = texts.get(f);
    if (text === undefined) continue;
    let hit = false;
    if (f.endsWith('.md')) hit = markdownCommands(text).some(({ cmd, alone }) => platformCommand(cmd, alone));
    else if (f.endsWith('.json')) {
      try {
        hit = jsonCommands(JSON.parse(text)).some((c) => platformCommand(c, true));
      } catch {
        findings.push(`${f}: invalid JSON`);
      }
    }
    if (hit) findings.push(`${f}: platform-specific shell command`);
  }
  report(findings);
});

test('platform check catches commands and leaves prose alone', () => {
  const hit = (md) => markdownCommands(md).some(({ cmd, alone }) => platformCommand(cmd, alone));
  assert.ok(hit('Run `rm -rf dist` first.'));
  assert.ok(hit('```bash\ncat SPEC.md\n```'));
  assert.ok(hit('Allowed: Bash(cp *)'));
  assert.ok(hit('`git add x && mkdir -p out`'));
  assert.ok(!hit('Copy the template, then cat-like tools are not needed.'));
  assert.ok(!hit('Use `git add SPEC.md` and `node --test`.'));
  assert.ok(!hit('Never use `rm`.'));
  assert.ok(DRIVE_PATH.test('see C:/tmp/x') && !DRIVE_PATH.test('https://dailyvybz.com'));
});

test('LICENSE is MIT with copyright holder DailyVYBZ', () => {
  assert.ok(files.includes('LICENSE'), 'LICENSE is part of the repo');
  const text = readText('LICENSE');
  assert.match(text, /^MIT License/);
  assert.match(text, /^Copyright \(c\) \d{4} DailyVYBZ\s*$/m);
  assert.match(text, /Permission is hereby granted, free of charge/);
});

test('file and folder names are valid on Windows and macOS', () => {
  const findings = [];
  const seen = new Map();
  const paths = new Set();
  for (const f of files) {
    const parts = f.split('/');
    for (let i = 1; i <= parts.length; i++) paths.add(parts.slice(0, i).join('/'));
  }
  for (const p of paths) {
    const name = p.split('/').pop();
    if (/[<>:"|?*\\\x00-\x1f]/.test(name)) findings.push(`${p}: invalid character`);
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(name)) findings.push(`${p}: reserved name`);
    if (/[. ]$/.test(name)) findings.push(`${p}: ends with dot or space`);
    const key = p.toLowerCase();
    if (seen.has(key)) findings.push(`${p}: differs only in case from ${seen.get(key)}`);
    else seen.set(key, p);
  }
  report(findings);
});
