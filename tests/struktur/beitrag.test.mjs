// S2-03: CONTRIBUTING, issue forms for bugs and ideas, CHANGELOG, all linked from the README.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson, readText } from './lib.mjs';

const FORMS = ['.github/ISSUE_TEMPLATE/bug_report.yml', '.github/ISSUE_TEMPLATE/feature_request.yml'];

test('CONTRIBUTING.md explains bugs, ideas and the tests', () => {
  const text = readText('CONTRIBUTING.md');
  assert.match(text, /^# /m);
  assert.ok(text.includes('node --test "tests/struktur/*.test.mjs"'), 'structure test command');
  assert.ok(text.includes('VYBZ_E2E=1'), 'end-to-end tests are opt-in');
});

test('CHANGELOG.md follows Keep a Changelog and its newest version matches plugin.json', () => {
  const text = readText('CHANGELOG.md');
  assert.ok(text.includes('keepachangelog.com'), 'names the format');
  const versions = [...text.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1]);
  assert.ok(versions.length >= 2, 'at least two versions');
  assert.equal(versions[0], readJson('plugin/.claude-plugin/plugin.json').version, 'newest CHANGELOG version = plugin version');
});

for (const form of FORMS) {
  test(`${form}: issue form with name, description and fields with unique ids`, () => {
    assert.ok(existsSync(join(ROOT, form)), `${form} is missing`);
    const yml = readText(form);
    for (const key of ['name', 'description', 'body']) assert.match(yml, new RegExp(`^${key}:`, 'm'), `top-level ${key}`);
    const ids = [...yml.matchAll(/^\s+id:\s*(\S+)/gm)].map((m) => m[1]);
    assert.ok(ids.length > 0, 'fields with id');
    assert.equal(new Set(ids).size, ids.length, `duplicate ids: ${ids.join(', ')}`);
    assert.ok(!/\t/.test(yml), 'YAML must not contain tabs');
  });
}

test('issue chooser: blank issues off', () => {
  assert.match(readText('.github/ISSUE_TEMPLATE/config.yml'), /^blank_issues_enabled: false$/m);
});

test('both READMEs link CONTRIBUTING, CHANGELOG and the issue forms', () => {
  for (const readme of ['README.md', 'README.de.md']) {
    const text = readText(readme);
    for (const target of ['](CONTRIBUTING.md)', '](CHANGELOG.md)', '](https://github.com/DailyVYBZ/vybz-langlauf/issues/new/choose)']) {
      assert.ok(text.includes(target), `${readme} lacks the link ${target}`);
    }
  }
});
