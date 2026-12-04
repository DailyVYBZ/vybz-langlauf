// End-to-end S1-05 and S1-06 (English): a vague English idea in a headless run without --yes.
// The run cannot ask (D17), so the recommendations must land as at most 10 assumptions in DECISIONS.md.
// Costs subscription quota: runs only with VYBZ_E2E=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { commitSubjects, makeProject, readJson, readText, remoteRefs, runClaude, skip } from './helpers.mjs';

const IDEA = 'something that helps me keep track of my habits';

function headings(text) {
  return text.split(/\r?\n/).filter((l) => /^#{1,6}\s/.test(l)).map((l) => l.replace(/^#{1,6}\s+(?:\d+[.)]?\s+)?/, '').trim());
}

// name holds only letters, spaces and hyphens, so it needs no escaping
function hasHeading(text, name) {
  const re = new RegExp('^' + name + '(?![\\p{L}\\p{N}])', 'iu');
  return headings(text).some((h) => re.test(h));
}

/** Assumption blocks: from a "### A<n>" line to the next heading. The template mentions the format in running text, so only line starts count. */
function assumptions(text) {
  const blocks = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^### A\d+/.test(line)) blocks.push((current = [line]));
    else if (/^#{1,6}\s/.test(line)) current = null;
    else if (current) current.push(line);
  }
  return blocks.map((b) => b.join('\n'));
}

test('vybz-start: vague English idea without dialog writes at most 10 assumptions', { skip, timeout: 900_000 }, () => {
  const { dir, remote } = makeProject();
  const refsBefore = remoteRefs(remote);
  const r = runClaude({ cwd: dir, name: 'start-vage', prompt: `/vybz-langlauf:vybz-start ${IDEA}`, maxTurns: 30, budget: 1.5 });
  const why = `exit ${r.exit}, ${r.result?.subtype ?? 'no result'}, log ${r.logFile}`;

  for (const f of ['SPEC.md', 'FEATURES.json', 'PROGRESS.md', 'DECISIONS.md', 'CLAUDE.md']) {
    assert.ok(existsSync(join(dir, f)), `${f} missing; did the headless run ask instead of assuming (D17)? ${why}`);
  }

  const features = readJson(dir, 'FEATURES.json');
  assert.equal(features.language, 'en', why);
  assert.ok(Array.isArray(features.features) && features.features.length > 0, 'no features');
  for (const f of features.features) {
    assert.ok(typeof f.test === 'string' && f.test.trim(), `${f.id}: test`);
    assert.equal(f.passes, false, `${f.id}: passes`);
  }

  const spec = readText(dir, 'SPEC.md');
  for (const h of ['Goal', 'Audience', 'Scope', 'Non-goals', 'Acceptance criteria', 'Budget']) assert.ok(hasHeading(spec, h), `SPEC.md has no section ${h}`);

  const found = assumptions(readText(dir, 'DECISIONS.md'));
  assert.ok(found.length >= 1, 'a vague idea needs assumptions');
  assert.ok(found.length <= 10, `${found.length} assumptions, at most 10 per round`);
  for (const block of found) {
    const title = block.split('\n')[0];
    for (const key of ['Assumption:', 'Recommendation:', 'Reason:']) {
      assert.match(block, new RegExp('^[ \\t]*(?:[-*][ \\t]+)?(?:\\*\\*)?' + key, 'm'), `${title}: line ${key} missing`);
    }
  }

  assert.ok(commitSubjects(dir).includes('chore: add project plan files'), `setup commit missing (${why})`);
  assert.equal(remoteRefs(remote), refsBefore, 'something was pushed');
});
