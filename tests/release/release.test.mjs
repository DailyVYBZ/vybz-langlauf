// S3-01: public release 1.0.0 (D26, D33, D36).
// Local checks always run. With VYBZ_REMOTE=1 the public repository is checked through the gh CLI as well.
// Until the release day the checks marked "release day" fail on purpose; S3-01 stays open until all pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson, readText } from '../struktur/lib.mjs';

const VERSION = '1.0.0';
const TAG = `v${VERSION}`;
const REPO = 'DailyVYBZ/vybz-langlauf';
// GitHub noreply address of the DailyVYBZ account, kept as two parts so the hygiene test's address pattern stays strict.
const NOREPLY = { user: '240679120+DailyVYBZ', domain: 'users.noreply.github.com' };
const isNoreply = (mail) => mail === [NOREPLY.user, NOREPLY.domain].join('@');
const FIRST_COMMIT_DAY = '2026-12-04';
// Head and root of the history before D33; GitHub must no longer serve them.
const OLD_SHAS = ['a711f7c1c6cb48ae320b75754868b64fe41a03b7', '690fd8132899b4fdc1979a8d81e9ce8173f3d38e'];
const remote = process.env.VYBZ_REMOTE === '1' ? false : 'set VYBZ_REMOTE=1 to check the public repository';

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

/** gh api call; returns { ok, out } instead of throwing, so 404 can be asserted. */
function gh(...args) {
  try {
    return { ok: true, out: execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() };
  } catch (err) {
    return { ok: false, out: `${err.stdout ?? ''}${err.stderr ?? ''}` };
  }
}

/** Version headings of CHANGELOG.md, e.g. [{ version: '1.0.0', date: 'Unreleased' }]. */
function changelogVersions(text) {
  return [...text.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (.+)$/gm)].map((m) => ({ version: m[1], date: m[2].trim() }));
}

test('history: one root commit from the fresh start of D33', () => {
  const roots = git('rev-list', '--max-parents=0', 'HEAD').split('\n');
  assert.equal(roots.length, 1, 'exactly one root commit');
  assert.equal(git('show', '-s', '--format=%cs', roots[0]), FIRST_COMMIT_DAY, `root commit dated ${FIRST_COMMIT_DAY}`);
});

test('history: every commit uses the neutral noreply address', () => {
  const bad = git('log', '--format=%h %ae %ce').split('\n').filter((l) => {
    const [, author, committer] = l.split(' ');
    return !isNoreply(author) || !isNoreply(committer);
  });
  assert.deepEqual(bad, [], 'commits with another address');
});

test('SECURITY.md points to private reporting on GitHub and names no e-mail address', () => {
  assert.ok(existsSync(join(ROOT, 'SECURITY.md')), 'SECURITY.md is missing');
  const text = readText('SECURITY.md');
  assert.ok(text.includes('Report a vulnerability'), 'names "Report a vulnerability"');
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.[\w.]+/, 'no e-mail address');
});

test('release notes exist and use the full command names', () => {
  const text = readText('release/notes-1.0.0.md');
  for (const cmd of ['vybz-start', 'vybz-next', 'vybz-report']) assert.ok(text.includes(`/vybz-langlauf:${cmd}`), `${cmd} in full form`);
  assert.ok(text.includes(`claude plugin marketplace add ${REPO}`), 'install command');
});

/** True when semantic version a is at least b. */
const atLeast = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return true;
};

test('release day: CHANGELOG dates set, newest entry at least 1.0.0 and equal to the manifest version', () => {
  const versions = changelogVersions(readText('CHANGELOG.md'));
  assert.ok(versions[0] && atLeast(versions[0].version, VERSION), `newest entry is at least ${VERSION}`);
  assert.equal(readJson('plugin/.claude-plugin/plugin.json').version, versions[0].version, 'plugin.json carries the newest CHANGELOG version');
  assert.ok(versions.some((v) => v.version === VERSION), `CHANGELOG keeps ${VERSION}`);
  const undated = versions.filter((v) => !/^\d{4}-\d{2}-\d{2}$/.test(v.date)).map((v) => v.version);
  assert.deepEqual(undated, [], 'versions without a date');
});

test('release day: tag v1.0.0 carries version 1.0.0', () => {
  assert.ok(git('tag', '--list', TAG) === TAG, `tag ${TAG} is missing`);
  const manifest = JSON.parse(git('show', `${TAG}:plugin/.claude-plugin/plugin.json`));
  assert.equal(manifest.version, VERSION, `plugin.json at ${TAG}`);
});

test('atLeast compares versions part by part', () => {
  assert.ok(atLeast('1.0.1', '1.0.0') && atLeast('1.0.0', '1.0.0') && atLeast('1.10.0', '1.9.9'));
  assert.ok(!atLeast('0.9.9', '1.0.0') && !atLeast('1.0.0', '1.0.1'));
});

test('changelogVersions reads headings', () => {
  assert.deepEqual(changelogVersions('## [Unreleased]\n## [1.0.0] - 2026-12-20\n## [0.2.0] - Unreleased\n'), [
    { version: '1.0.0', date: '2026-12-20' },
    { version: '0.2.0', date: 'Unreleased' },
  ]);
});

test('remote: repository is public and main equals the local main', { skip: remote }, () => {
  const view = gh('repo', 'view', REPO, '--json', 'visibility', '--jq', '.visibility');
  assert.equal(view.out, 'PUBLIC', 'visibility');
  const main = gh('api', `repos/${REPO}/commits/main`, '--jq', '.sha');
  assert.equal(main.out, git('rev-parse', 'main'), 'remote main');
});

test('remote: old commits from before D33 are gone', { skip: remote }, () => {
  for (const sha of OLD_SHAS) assert.equal(gh('api', `repos/${REPO}/commits/${sha}`, '--jq', '.sha').ok, false, `${sha.slice(0, 7)} is still served`);
  // Every push in the activity list must only name commits of the local main or local tags (or the all-zero SHA of a new ref).
  const activity = gh('api', `repos/${REPO}/activity`, '--paginate', '--jq', '.[] | .before, .after');
  assert.ok(activity.ok, 'activity list readable');
  const known = new Set([...git('rev-list', 'main').split('\n'), ...git('for-each-ref', '--format=%(objectname)', 'refs/tags').split('\n')]);
  const foreign = activity.out.split('\n').filter((sha) => sha && !/^0+$/.test(sha) && !known.has(sha));
  assert.deepEqual(foreign, [], 'commits in the activity list that are not on main');
});

test('remote: private vulnerability reporting on, release v1.0.0 published', { skip: remote }, () => {
  assert.equal(gh('api', `repos/${REPO}/private-vulnerability-reporting`, '--jq', '.enabled').out, 'true', 'private vulnerability reporting');
  assert.equal(gh('release', 'view', TAG, '--repo', REPO, '--json', 'tagName', '--jq', '.tagName').out, TAG, `release ${TAG}`);
  // The tag ref names the tag object (annotated) or the commit (lightweight); either way it must match the local tag.
  assert.equal(gh('api', `repos/${REPO}/git/ref/tags/${TAG}`, '--jq', '.object.sha').out, git('rev-parse', TAG), `remote ${TAG} equals local ${TAG}`);
});
