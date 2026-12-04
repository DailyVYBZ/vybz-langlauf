// S2-02: demo GIFs. A real terminal recording (VHS) plus the animation from the chosen design (D34), each at most 5 MB and embedded in both READMEs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PATTERNS, ROOT, readText } from './lib.mjs';

const MAX_BYTES = 5 * 1024 * 1024;
const GIFS = ['assets/demo-terminal.gif', 'assets/demo.gif'];
const TAPE = 'assets/demo-terminal.tape';

/** Number of frames: each frame of an animated GIF starts with a graphic control extension (21 F9 04). */
export function frameCount(buf) {
  let n = 0;
  for (let i = 0; i + 2 < buf.length; i++) if (buf[i] === 0x21 && buf[i + 1] === 0xf9 && buf[i + 2] === 0x04) n++;
  return n;
}

for (const gif of GIFS) {
  test(`${gif}: animated GIF of at most 5 MB, embedded in both READMEs`, () => {
    const path = join(ROOT, gif);
    assert.ok(existsSync(path), `${gif} is missing`);
    const buf = readFileSync(path);
    assert.equal(buf.subarray(0, 6).toString('latin1'), 'GIF89a', 'not a GIF89a file');
    assert.ok(statSync(path).size <= MAX_BYTES, `${gif} is larger than 5 MB`);
    assert.ok(frameCount(buf) > 1, `${gif} is not animated`);
    for (const readme of ['README.md', 'README.de.md']) assert.ok(readText(readme).includes(`](${gif})`), `${readme} does not embed ${gif}`);
  });
}

test('terminal recording: the tape records the three commands and a vybz-next run in full form', () => {
  const tape = readText(TAPE);
  assert.match(tape, /^Output assets\/demo-terminal\.gif$/m, 'tape writes assets/demo-terminal.gif');
  // VHS strings use ", ' or ` and keep backslashes as typed.
  const typed = [...tape.matchAll(/^Type (["'`])(.*)\1\s*$/gm)].map((m) => m[2]).join('\n');
  for (const cmd of ['claude plugin marketplace add DailyVYBZ/vybz-langlauf', 'claude plugin install vybz-langlauf@dailyvybz', 'claude -p "/vybz-langlauf:vybz-start ', 'claude -p "/vybz-langlauf:vybz-next"']) {
    assert.ok(typed.includes(cmd), `tape does not type: ${cmd}`);
  }
  assert.ok(!/(^|[^:\w-])\/vybz-(start|next|report)\b/m.test(tape), 'short command form (D12)');
});

test('terminal recording: no secrets or private paths in the tape', () => {
  const tape = readText(TAPE);
  for (const [kind, re] of Object.entries(PATTERNS)) assert.ok(!re.test(tape), `tape: ${kind}`);
  assert.ok(!/OAUTH_TOKEN\s*=\s*\S/.test(tape), 'tape sets a token value');
});

test('frameCount counts graphic control extensions', () => {
  assert.equal(frameCount(Buffer.from([0x21, 0xf9, 0x04, 0, 0x21, 0xf9, 0x04])), 2);
  assert.equal(frameCount(Buffer.from('GIF89a')), 0);
});
