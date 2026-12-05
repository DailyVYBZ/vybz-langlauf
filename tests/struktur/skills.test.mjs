// Structure test: the three skills against the interface contract (S1-03, S1-04, S1-06, S1-07, S1-08, S1-12).
// vybz-next and vybz-report come from another build agent; their tests fail until those files exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN, frontmatter, isText, readText, repoFiles } from './lib.mjs';

const SKILLS = ['vybz-start', 'vybz-next', 'vybz-report'];
const LANGS = ['de', 'en'];
const STACKS = ['node-test', 'vitest', 'pytest', 'playwright'];
const TEMPLATE_FILES = ['SPEC.md', 'FEATURES.json', 'PROGRESS.md', 'DECISIONS.md', 'claude-section.md'];
const FLAGS = { 'vybz-start': ['--lang', '--yes'], 'vybz-next': ['--go'], 'vybz-report': ['--no-footer'] };
const PREFIX = '${CLAUDE_PLUGIN_ROOT}/';

const rel = (name) => `plugin/skills/${name}/SKILL.md`;

function load(name) {
  assert.ok(existsSync(join(PLUGIN, 'skills', name, 'SKILL.md')), `${rel(name)} is missing`);
  const fm = frontmatter(rel(name));
  assert.ok(fm.data, `${rel(name)} has no frontmatter`);
  return fm;
}

function expand(p) {
  const brace = p.match(/\{([^{}]+)\}/);
  if (brace) return brace[1].split(',').flatMap((o) => expand(p.replace(brace[0], o.trim())));
  if (p.includes('<lang>')) return LANGS.flatMap((l) => expand(p.replaceAll('<lang>', l)));
  if (p.includes('<stack>')) return STACKS.flatMap((s) => expand(p.replaceAll('<stack>', s)));
  return [p];
}

/** Plugin-relative template paths a skill names, with <lang>, <stack> and {a,b} expanded and glob parts cut off. */
function templateRefs(text) {
  const refs = new Set();
  for (const [raw] of text.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/templates[^\s`'"()\]]*/g)) {
    const fixed = raw.slice(PREFIX.length).replace(/[.,;:]+$/, '').split(/[*…]/)[0];
    for (let p of expand(fixed)) {
      const open = p.search(/[<{]/);
      if (open >= 0) p = p.slice(0, p.lastIndexOf('/', open) + 1);
      refs.add(p.replace(/\/+$/, ''));
    }
  }
  return [...refs].sort();
}

/** Commit messages a skill prescribes: arguments of "git commit -m" and code spans in Conventional Commits form. */
function commitMessages(text) {
  const out = [];
  for (const m of text.matchAll(/git commit\b[^\n`]*?-m\s+(["'])(.*?)\1/g)) out.push(m[2]);
  for (const m of text.matchAll(/`((?:feat|fix|chore|docs|test|refactor|style|perf|build|ci)(?:\([^)`]*\))?!?: [^`]*)`/g)) out.push(m[1]);
  return out;
}

test('commitMessages finds prescribed messages', () => {
  const text = 'Run `git commit -m "chore: x y" -- a b`, then `feat(<id>): <title>`; see vybz-langlauf:verifier.';
  assert.deepEqual(commitMessages(text), ['chore: x y', 'feat(<id>): <title>']);
});

test('templateRefs expands placeholders and cuts globs', () => {
  const text = 'a `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/SPEC.md`, b ${CLAUDE_PLUGIN_ROOT}/templates/tests/<stack>/**.';
  assert.deepEqual(templateRefs(text), [
    'templates/de/SPEC.md', 'templates/en/SPEC.md',
    'templates/tests/node-test', 'templates/tests/playwright', 'templates/tests/pytest', 'templates/tests/vitest',
  ]);
  assert.deepEqual(templateRefs('${CLAUDE_PLUGIN_ROOT}/templates/{de,en}/x.md and ${CLAUDE_PLUGIN_ROOT}/templates/<other>/y'), [
    'templates', 'templates/de/x.md', 'templates/en/x.md',
  ]);
});

for (const name of SKILLS) {
  test(`${name}: frontmatter follows the contract`, () => {
    const { data } = load(name);
    assert.equal(typeof data.description, 'string', `${rel(name)}: description missing`);
    assert.ok(data.description.trim().length >= 20, `${rel(name)}: description too short`);
    assert.equal(typeof data['argument-hint'], 'string', `${rel(name)}: argument-hint missing`);
    assert.ok(data['argument-hint'].trim(), `${rel(name)}: argument-hint empty`);
    if (name === 'vybz-report') {
      assert.equal(data['disable-model-invocation'], undefined, `${rel(name)} must not set disable-model-invocation`);
    } else {
      assert.equal(data['disable-model-invocation'], true, `${rel(name)} needs disable-model-invocation: true`);
    }
    if (data.name !== undefined) assert.equal(data.name, name, `${rel(name)}: name differs from its folder`);
  });

  test(`${name}: names its flags`, () => {
    const { data, body } = load(name);
    const text = `${data['argument-hint'] || ''}\n${body}`;
    for (const flag of FLAGS[name]) assert.ok(text.includes(flag), `${rel(name)} does not name ${flag}`);
  });

  test(`${name}: no commit message carries the plugin name (SPEC 4, D04, D19)`, () => {
    const { body } = load(name);
    const messages = commitMessages(body);
    for (const m of messages) assert.ok(!/vybz-langlauf/i.test(m), `${rel(name)} puts the plugin name into the commit message "${m}"`);
  });

  test(`${name}: every named template path exists`, () => {
    const { body } = load(name);
    for (const p of templateRefs(body)) assert.ok(existsSync(join(PLUGIN, p)), `${rel(name)} names ${p}, which does not exist`);
  });
}

test('vybz-start: names every template of the contract', () => {
  const refs = templateRefs(load('vybz-start').body);
  for (const lang of LANGS) {
    for (const file of TEMPLATE_FILES) assert.ok(refs.includes(`templates/${lang}/${file}`), `vybz-start does not name templates/${lang}/${file}`);
  }
  for (const stack of STACKS) assert.ok(refs.includes(`templates/tests/${stack}.md`), `vybz-start does not name templates/tests/${stack}.md`);
});

test('vybz-start: files, commit, language and stack follow the contract', () => {
  const { body } = load('vybz-start');
  const must = [
    '$ARGUMENTS',
    '<!-- vybz-langlauf:start -->',
    '<!-- vybz-langlauf:end -->',
    'chore: add project plan files',
    'git add -A',
    'git init',
    'Co-Authored-By',
    'Generated with',
    'F-01',
    'verified_by',
    'node --test',
    'npx vitest run',
    'python -m pytest',
    'CRLF',
  ];
  for (const s of must) assert.ok(body.includes(s), `vybz-start does not mention ${s}`);
  assert.match(body, /never overwrite/i, 'vybz-start must forbid overwriting existing files');
  assert.match(body, /never push/i, 'vybz-start must forbid pushing');
  assert.match(body, /Edit tool, never with Write/, 'the CLAUDE.md section must be appended with Edit');
  assert.match(body, /Never use Bash to list folders or to read files, not even once/, 'folders via Glob, files via Read, never via Bash');
  assert.match(body, /Playwright only when the user explicitly asks/, 'Playwright only on request');
  const lang = ['1. `--lang`', '2. the language of the idea', '3. the language of the README', '4. otherwise `en`'].map((s) => body.indexOf(s));
  assert.ok(lang.every((i) => i >= 0), 'vybz-start must state the language order --lang, idea, README, en');
  assert.deepEqual([...lang].sort((a, b) => a - b), lang, 'language order is wrong');
});

test('D12: plugin and example files name the commands only in the full form /vybz-langlauf:vybz-…', () => {
  // The short form /vybz-next does not resolve in claude -p (D12, 04.12.2026).
  const short = /(^|[^:\w-])\/vybz-(start|next|report)\b/m;
  const shipped = (f) => f.startsWith('plugin/') || f.startsWith('examples/');
  const hits = repoFiles().filter((f) => shipped(f) && isText(f) && short.test(readText(f)));
  assert.deepEqual(hits, [], `short command form in ${hits.join(', ')}`);
});

test('vybz-next: starts the verifier as vybz-langlauf:verifier', () => {
  const { body } = load('vybz-next');
  assert.ok(body.includes('vybz-langlauf:verifier'), 'vybz-next does not name vybz-langlauf:verifier');
});
