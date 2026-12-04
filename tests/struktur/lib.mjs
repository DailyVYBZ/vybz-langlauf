// Shared helpers for the structure tests. Only node: modules, no dependencies.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PLUGIN = join(ROOT, 'plugin');

/** Every tracked or new, not ignored file of the repo (D30), as repo-relative paths with "/". */
export function repoFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return [...new Set(out.split('\0').filter(Boolean))].filter((f) => existsSync(join(ROOT, f))).sort();
}

/** File text without BOM. */
export function readText(rel) {
  const t = readFileSync(join(ROOT, rel), 'utf8');
  return t.charCodeAt(0) === 0xfeff ? t.slice(1) : t;
}

export function readJson(rel) {
  return JSON.parse(readText(rel));
}

/**
 * Minimal frontmatter reader for SKILL.md and agent files:
 * "key: value" lines, true/false as booleans, quotes stripped, "- item" lines as arrays.
 */
export function frontmatter(rel) {
  const text = readText(rel);
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: text };
  const data = {};
  let lastKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && lastKey) {
      if (!Array.isArray(data[lastKey])) data[lastKey] = [];
      data[lastKey].push(unquote(item[1]));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (!kv) continue;
    lastKey = kv[1];
    const v = unquote(kv[2]);
    data[lastKey] = v === 'true' ? true : v === 'false' ? false : v;
  }
  return { data, body: m[2] };
}

function unquote(s) {
  const t = s.trim();
  return /^(["']).*\1$/.test(t) ? t.slice(1, -1) : t;
}

/** Normalization for the hashed blocklist (D30): lower case, letters and digits only, single spaces. */
export function normalize(text) {
  return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function sha256(s) {
  return createHash('sha256').update(s, 'utf8').digest('hex');
}

/** Word sequences of 1 to 4 words from already normalized text. */
export function ngrams(norm, max = 4) {
  const w = norm.split(' ').filter(Boolean);
  const out = new Set();
  for (let i = 0; i < w.length; i++) {
    for (let n = 1; n <= max && i + n <= w.length; n++) out.add(w.slice(i, i + n).join(' '));
  }
  return out;
}

/** Phrases of a text whose hash is on the blocklist. To add a term: node -e "import('./tests/struktur/lib.mjs').then(l=>console.log(l.sha256(l.normalize(process.argv[1]))))" "<term>" */
export function blockedPhrases(text, hashes) {
  const hits = [];
  for (const g of ngrams(normalize(text))) if (hashes.has(sha256(g))) hits.push(g);
  return hits;
}

export function blocklist() {
  return new Set(readJson('tests/struktur/blocklist.json').hashes);
}

/** General patterns for S1-14 (D30). Example addresses on example.com/.org/.net are allowed. */
export const PATTERNS = {
  windowsUserPath: /[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s]+/i,
  macUserPath: /\/Users\/[A-Za-z0-9._-]+/,
  linuxUserPath: /\/home\/[A-Za-z0-9._-]+/,
  email: /[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
  anthropicKey: /sk-ant-[A-Za-z0-9_-]{8,}/,
  githubToken: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/,
  awsKey: /\bAKIA[0-9A-Z]{16}\b/,
  googleKey: /\bAIza[0-9A-Za-z_-]{35}\b/,
  slackToken: /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  privateKey: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  privateClaudeLink: /claude\.ai\/(?:artifact|code|chat|project|share)\b/i,
  supabaseProject: /\b[a-z0-9]{20}\.supabase\.co\b/,
  tracking: /[?&]utm_[a-z]+=|google-analytics\.com|googletagmanager\.com|facebook\.com\/tr\b/i,
};

/** Binary files are skipped by text checks. */
export function isText(rel) {
  return !/\.(png|gif|jpe?g|webp|ico|zip|mp4|webm|woff2?)$/i.test(rel);
}
