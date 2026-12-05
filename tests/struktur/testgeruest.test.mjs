// S1-07: one test scaffold per stack, each with exactly one test file in the runner's usual naming form.
// Since 1.0.1 a scaffold is one Markdown file per stack: each "## " heading is a file path, the fenced block below it the file content (D38).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { PLUGIN } from './lib.mjs';

const BASE = join(PLUGIN, 'templates', 'tests');
const TEST_FILE = {
  'node-test': /\.test\.mjs$/,
  playwright: /\.spec\.[cm]?[jt]s$/,
  pytest: /(^|\/)test_\w+\.py$/,
  vitest: /\.(test|spec)\.[cm]?[jt]sx?$/,
};

const raw = (stack) => readFileSync(join(BASE, `${stack}.md`), 'utf8');

/** Files a scaffold describes, as { path: content }, read the way vybz-start step 6 reads them. */
function parse(text) {
  const out = {};
  for (const section of text.split(/^## /m).slice(1)) {
    const [path, ...rest] = section.split('\n');
    assert.match(path, /^[\w.-]+(\/[\w.-]+)*$/, `"${path}" is not a plain relative path`);
    assert.ok(!path.split('/').includes('..'), `${path} leaves the project`);
    const body = rest.join('\n').trim().split('\n');
    const fences = body.filter((l) => l.startsWith('```')).length;
    assert.ok(fences === 2 && body[0].startsWith('```') && body.at(-1) === '```', `${path} needs exactly one fenced code block`);
    assert.ok(!(path in out), `${path} appears twice`);
    out[path] = `${body.slice(1, -1).join('\n')}\n`;
  }
  assert.ok(Object.keys(out).length > 0, 'names no file');
  return out;
}

const files = (stack) => parse(raw(stack));

function testFile(stack) {
  const found = Object.keys(files(stack)).filter((f) => TEST_FILE[stack].test(f));
  assert.equal(found.length, 1, `${stack}: exactly one test file, found ${found.join(', ') || 'none'}`);
  return files(stack)[found[0]];
}

test('parse reads paths and contents and rejects broken scaffolds', () => {
  const fence = '```';
  assert.deepEqual(parse(`# T\n\n## a/b.js\n\n${fence}js\nx\n\ny\n${fence}\n\n## c.py\n\n${fence}python\nz\n${fence}\n`), { 'a/b.js': 'x\n\ny\n', 'c.py': 'z\n' });
  assert.throws(() => parse(`## ../x.js\n\n${fence}\nx\n${fence}\n`));
  assert.throws(() => parse(`## x.js\n\nno block\n`));
  assert.throws(() => parse(`## x.js\n\n${fence}\na\n${fence}\n${fence}\nb\n${fence}\n`));
  assert.throws(() => parse('# no file\n'));
});

test('exactly the four stack scaffolds exist', () => {
  assert.deepEqual(readdirSync(BASE).sort(), Object.keys(TEST_FILE).map((s) => `${s}.md`).sort());
});

for (const stack of Object.keys(TEST_FILE)) {
  test(`${stack}: one test file in the usual naming form`, () => {
    testFile(stack);
  });
}

test('node-test imports only node: modules', () => {
  const text = testFile('node-test');
  const specs = [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(specs.length > 0, 'imports found');
  for (const s of specs) assert.ok(s.startsWith('node:'), `not a node: module: ${s}`);
});

test('node-test scaffold, written out as described, passes with a plain `node --test`', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vybz-scaffold-'));
  try {
    for (const [path, content] of Object.entries(files('node-test'))) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), content);
    }
    const env = { ...process.env };
    delete env.NODE_TEST_CONTEXT; // otherwise the nested runner reports to this one instead of printing
    const out = execFileSync(process.execPath, ['--test'], { cwd: dir, env, encoding: 'utf8' });
    assert.match(out, /pass 1\b/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('vitest and playwright import their runner, pytest defines a test function', () => {
  assert.match(testFile('vitest'), /from\s+['"]vitest['"]/);
  assert.match(testFile('playwright'), /from\s+['"]@playwright\/test['"]/);
  assert.match(testFile('pytest'), /^def test_\w+\(/m);
});

test('playwright is marked as only on explicit request', () => {
  assert.match(testFile('playwright'), /only on explicit request/i);
});

test('scaffold files use LF line endings and no BOM', () => {
  for (const stack of Object.keys(TEST_FILE)) {
    const text = raw(stack);
    assert.notEqual(text.charCodeAt(0), 0xfeff, `${stack}.md: BOM`);
    assert.ok(!text.includes('\r'), `${stack}.md: CR`);
  }
});
