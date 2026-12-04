// S1-06 and the budget field of S1-10: the German and English templates match each other and the interface contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN, readJson, readText } from './lib.mjs';

const LANGS = ['de', 'en'];
const FILES = ['DECISIONS.md', 'FEATURES.json', 'PROGRESS.md', 'SPEC.md', 'claude-section.md'];
const rel = (lang, file) => `plugin/templates/${lang}/${file}`;

const SECTIONS = {
  'SPEC.md': {
    de: ['Ziel', 'Zielgruppe', 'Umfang', 'Nicht-Ziele', 'Abnahmekriterien', 'Budget'],
    en: ['Goal', 'Audience', 'Scope', 'Non-goals', 'Acceptance criteria', 'Budget'],
  },
  'PROGRESS.md': {
    de: ['Stand', 'Nächste Schritte', 'Offene Fragen', 'Verlauf'],
    en: ['Status', 'Next steps', 'Open questions', 'Log'],
  },
};

const ASSUMPTIONS = {
  de: { heading: 'Annahmen', labels: ['Annahme:', 'Empfehlung:', 'Grund:'] },
  en: { heading: 'Assumptions', labels: ['Assumption:', 'Recommendation:', 'Reason:'] },
};

const START = '<!-- vybz-langlauf:start -->';
const END = '<!-- vybz-langlauf:end -->';

/** Markdown headings outside fenced code blocks, as { level, text }. */
function headings(text) {
  const out = [];
  let fence = false;
  for (const line of text.split('\n')) {
    if (/^(```|~~~)/.test(line)) fence = !fence;
    const m = !fence && line.match(/^(#{1,6})\s+(.*)$/);
    if (m) out.push({ level: m[1].length, text: m[2].trim() });
  }
  return out;
}

/** Every key path of a JSON value; array items share the path "[]". */
function keyPaths(value, prefix = '') {
  if (Array.isArray(value)) return value.flatMap((v) => keyPaths(v, `${prefix}[]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => [`${prefix}.${k}`, ...keyPaths(v, `${prefix}.${k}`)]);
  }
  return [];
}

const placeholders = (text) => [...text.matchAll(/\{\{([^{}]*)\}\}/g)].map((m) => m[1]);
const count = (text, s) => text.split(s).length - 1;

test('de and en contain exactly the five contract files', () => {
  for (const lang of LANGS) {
    assert.deepEqual(readdirSync(join(PLUGIN, 'templates', lang)).sort(), FILES, `templates/${lang}`);
  }
});

test('Markdown templates have the same sequence of heading levels in de and en', () => {
  for (const file of FILES.filter((f) => f.endsWith('.md'))) {
    const [de, en] = LANGS.map((lang) => headings(readText(rel(lang, file))).map((h) => h.level));
    assert.ok(de.length > 0, `${file} has headings`);
    assert.deepEqual(en, de, file);
  }
});

test('FEATURES templates have the same JSON keys in de and en (recursive)', () => {
  const [de, en] = LANGS.map((lang) => keyPaths(readJson(rel(lang, 'FEATURES.json'))).sort());
  assert.deepEqual(en, de);
});

test('FEATURES templates are valid JSON with the contract defaults 1/3/sonnet/true', () => {
  for (const lang of LANGS) {
    const data = readJson(rel(lang, 'FEATURES.json'));
    assert.deepEqual(Object.keys(data), ['project', 'language', 'current_stage', 'test_command', 'settings', 'features'], lang);
    assert.equal(data.language, lang);
    assert.equal(data.current_stage, 1);
    assert.deepEqual(data.settings, { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: true }, lang);
    assert.deepEqual(data.features, []);
    // Valid JSON already keeps placeholders inside strings; they must not appear in keys either.
    assert.ok(keyPaths(data).every((p) => !p.includes('{{')), `${lang}: placeholder in a key`);
  }
});

test('SPEC templates have the six contract sections including Budget', () => {
  for (const lang of LANGS) {
    const h2 = headings(readText(rel(lang, 'SPEC.md'))).filter((h) => h.level === 2).map((h) => h.text);
    assert.deepEqual(h2, SECTIONS['SPEC.md'][lang], lang);
    assert.ok(h2.includes('Budget'), `${lang}: Budget section`);
  }
});

test('PROGRESS templates have the four contract sections', () => {
  for (const lang of LANGS) {
    const h2 = headings(readText(rel(lang, 'PROGRESS.md'))).filter((h) => h.level === 2).map((h) => h.text);
    assert.deepEqual(h2, SECTIONS['PROGRESS.md'][lang], lang);
  }
});

test('DECISIONS templates have an assumptions section in the "### A<n>" format', () => {
  for (const lang of LANGS) {
    const text = readText(rel(lang, 'DECISIONS.md'));
    const { heading, labels } = ASSUMPTIONS[lang];
    assert.ok(headings(text).some((h) => h.level === 2 && h.text === heading), `${lang}: section ${heading}`);
    assert.ok(text.includes('`### A<n>'), `${lang}: format ### A<n>`);
    for (const label of labels) assert.ok(text.includes(label), `${lang}: label ${label}`);
  }
});

test('claude-section.md is wrapped in both vybz-langlauf markers', () => {
  for (const lang of LANGS) {
    const text = readText(rel(lang, 'claude-section.md')).trim();
    assert.ok(text.startsWith(START), `${lang}: starts with the start marker`);
    assert.ok(text.endsWith(END), `${lang}: ends with the end marker`);
    assert.equal(count(text, START), 1, `${lang}: one start marker`);
    assert.equal(count(text, END), 1, `${lang}: one end marker`);
  }
});

test('placeholders are well-formed and the same in de and en', () => {
  for (const file of FILES) {
    const [de, en] = LANGS.map((lang) => {
      const text = readText(rel(lang, file));
      const names = placeholders(text);
      assert.equal(count(text, '{{'), names.length, `${lang}/${file}: stray "{{"`);
      assert.equal(count(text, '}}'), names.length, `${lang}/${file}: stray "}}"`);
      for (const n of names) assert.match(n, /^[a-z][a-z0-9_]*$/, `${lang}/${file}: placeholder name`);
      return [...new Set(names)].sort();
    });
    assert.deepEqual(en, de, file);
  }
});

test('templates use LF line endings and no BOM', () => {
  for (const lang of LANGS) {
    for (const file of FILES) {
      const raw = readFileSync(join(PLUGIN, 'templates', lang, file), 'utf8');
      assert.notEqual(raw.charCodeAt(0), 0xfeff, `${lang}/${file}: BOM`);
      assert.ok(!raw.includes('\r'), `${lang}/${file}: CR`);
    }
  }
});
