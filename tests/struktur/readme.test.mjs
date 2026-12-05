// S2-01: README in English and German with quick start, before/after, headless example, DailyVYBZ, license, local images only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PATTERNS, ROOT, readText } from './lib.mjs';

const READMES = { 'README.md': 'Quick start', 'README.de.md': 'Schnellstart' };
// D35: subscription sentence in the quick start and in the cost brake section.
const SUBSCRIPTION = {
  'README.md': { cost: 'Cost brake', sentence: /Claude subscription \(Pro or Max\)[^.]*no API key/ },
  'README.de.md': { cost: 'Kostenbremse', sentence: /Claude-Abo \(Pro oder Max\)[^.]*(kein|keinen) API-Schlüssel/ },
};
const QUICK_START = [
  'claude plugin marketplace add DailyVYBZ/vybz-langlauf',
  'claude plugin install vybz-langlauf@dailyvybz',
  '/vybz-langlauf:vybz-start <',
];

/** Text of the "## <title>" section up to the next "## " heading. */
function section(text, title) {
  const start = text.indexOf(`\n## ${title}`);
  if (start < 0) return '';
  const next = text.indexOf('\n## ', start + 1);
  return text.slice(start, next < 0 ? undefined : next);
}

/** Lines inside ``` fences. */
function fencedLines(text) {
  return [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].flatMap((m) => m[1].split(/\r?\n/)).map((l) => l.trim()).filter(Boolean);
}

/** Image targets from Markdown images, <img src> and <source srcset>. */
function images(text) {
  return [
    ...[...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]),
    ...[...text.matchAll(/\b(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]),
  ];
}

/** Targets of Markdown links that are not images. */
function links(text) {
  return [...text.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}

const local = (target) => !/^[a-z]+:/i.test(target) && !target.startsWith('#');

for (const [file, quickTitle] of Object.entries(READMES)) {
  test(`${file}: quick start has exactly the three commands of D12`, () => {
    assert.ok(existsSync(join(ROOT, file)), `${file} is missing`);
    const lines = fencedLines(section(readText(file), quickTitle));
    assert.equal(lines.length, 3, `quick start should have 3 commands, found: ${lines.join(' | ')}`);
    QUICK_START.forEach((cmd, i) => assert.ok(lines[i].startsWith(cmd), `command ${i + 1} should start with "${cmd}", is "${lines[i]}"`));
  });

  test(`${file}: headless example in full form with --max-turns and --max-budget-usd`, () => {
    const hit = fencedLines(readText(file)).find((l) => l.startsWith('claude -p "/vybz-langlauf:vybz-next"') && /--max-turns \d+/.test(l) && /--max-budget-usd \d/.test(l));
    assert.ok(hit, 'no headless vybz-next example with both limits');
  });

  test(`${file}: runs on a subscription without an API key (D35)`, () => {
    const text = readText(file);
    const { cost, sentence } = SUBSCRIPTION[file];
    assert.match(section(text, quickTitle), sentence, 'quick start names the subscription and no API key');
    assert.match(section(text, cost), sentence, `${cost} names the subscription and no API key`);
    assert.ok(section(text, quickTitle).includes('`git init`'), 'quick start says that vybz-langlauf runs git init');
  });

  test(`${file}: before and after example, DailyVYBZ and license`, () => {
    const text = readText(file);
    assert.match(text, /\n## [^\n]*`examples\/wordcount-cli`/, 'before/after section about examples/wordcount-cli');
    for (const dir of ['before', 'after']) assert.ok(existsSync(join(ROOT, 'examples', 'wordcount-cli', dir)), `examples/wordcount-cli/${dir} is missing`);
    assert.ok(text.includes('](https://dailyvybz.com)'), 'link to dailyvybz.com');
    assert.ok(text.includes('[MIT](LICENSE)'), 'license line with link to LICENSE');
  });

  test(`${file}: banner header, only local images that exist, no tracking`, () => {
    const text = readText(file);
    assert.ok(text.startsWith('<picture>'), 'README starts with the banner <picture>');
    for (const banner of ['assets/banner-light.svg', 'assets/banner-dark.svg']) assert.ok(text.includes(`"${banner}"`), `banner ${banner} not used`);
    const imgs = images(text);
    assert.ok(imgs.length >= 3, 'banner and GIFs are embedded');
    for (const img of imgs) {
      assert.ok(local(img), `external image (possible tracking pixel): ${img}`);
      assert.ok(existsSync(join(ROOT, img)), `image missing: ${img}`);
    }
    assert.ok(!PATTERNS.tracking.test(text), 'tracking pattern');
  });

  test(`${file}: every local link resolves`, () => {
    const missing = links(readText(file)).filter(local).map((l) => l.split('#')[0]).filter((l) => l && !existsSync(join(ROOT, l)));
    assert.deepEqual(missing, [], `broken links: ${missing.join(', ')}`);
  });

  test(`${file}: commands only in the full form (D12)`, () => {
    assert.ok(!/(^|[^:\w-])\/vybz-(start|next|report)\b/m.test(readText(file)), 'short command form');
  });
}

test('README.md: English text with at least 40 words', () => {
  const words = readText('README.md').replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[a-z]/i.test(w));
  assert.ok(words.length >= 40, `only ${words.length} words`);
});

test('banners: self-contained SVG without scripts or external references', () => {
  for (const banner of ['assets/banner-light.svg', 'assets/banner-dark.svg']) {
    const svg = readText(banner);
    assert.match(svg, /^\s*(<\?xml[^>]*>\s*)?<svg\b/, `${banner} is not an SVG`);
    assert.ok(!/<script\b/i.test(svg), `${banner} has a script`);
    assert.ok(!/(?:href|src)="(?!#|data:)/i.test(svg), `${banner} references an external file`);
    assert.ok(!/url\((?!#|'#|"#|data:)/i.test(svg), `${banner} loads an external url()`);
  }
});

test('helpers find what they should', () => {
  assert.deepEqual(fencedLines('a\n```\nx\n\ny\n```\nb'), ['x', 'y']);
  assert.deepEqual(images('![a](assets/x.gif) <img src="y.svg">'), ['assets/x.gif', 'y.svg']);
  assert.deepEqual(links('[a](b.md) ![c](d.png) [e](https://x.org)'), ['b.md', 'https://x.org']);
  assert.ok(local('LICENSE') && !local('https://x.org') && !local('#top'));
});
