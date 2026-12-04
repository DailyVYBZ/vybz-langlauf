// Regenerates after/ for real with the plugin: /vybz-langlauf:vybz-start <idea from before/IDEA.md> --yes,
// then /vybz-langlauf:vybz-next until stage 1 is complete. Uses the local plugin/ folder (--plugin-dir) and
// the limits of tests/e2e/helpers.mjs. Costs about 2 USD of quota; cap 5 USD.
// Run from the repo root: node examples/wordcount-cli/generate.mjs
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { commitSubjects, makeProject, readJson, remoteRefs, runClaude } from '../../tests/e2e/helpers.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CAP = 5;
const idea = readFileSync(join(HERE, 'before', 'IDEA.md'), 'utf8')
  .split(/\r?\n/).filter((l) => l.startsWith('> ')).map((l) => l.slice(2)).join(' ');

let spent = 0;
const { dir, remote } = makeProject({});
const refsBefore = remoteRefs(remote);

function run(name, prompt) {
  const r = runClaude({ cwd: dir, prompt, name: `beispiel-${name}`, maxTurns: 60, budget: 1.5 });
  spent += r.result?.total_cost_usd || 0;
  console.log(name, 'exit', r.exit, r.result?.subtype, 'total', spent.toFixed(2), r.logFile);
  if (r.exit !== 0) process.exit(1);
}

run('start', `/vybz-langlauf:vybz-start ${idea} --yes`);
for (let i = 1; i <= 8; i++) {
  const f = readJson(dir, 'FEATURES.json');
  const open = f.features.filter((x) => x.stage === f.current_stage && x.passes !== true);
  if (!open.length) break;
  if (open.some((x) => x.attempts >= (f.settings?.max_attempts ?? 3))) { console.log('stopped:', open[0].id); process.exit(1); }
  if (spent + 1.5 > CAP) { console.log('cost cap reached'); process.exit(1); }
  run(`next-${i}`, '/vybz-langlauf:vybz-next');
}

if (remoteRefs(remote) !== refsBefore) throw new Error('something was pushed');
console.log('commits:', commitSubjects(dir).reverse().join(' | '));
const target = join(HERE, 'after');
if (existsSync(target)) rmSync(target, { recursive: true, force: true });
cpSync(dir, target, { recursive: true, filter: (src) => !/[\\/]\.git([\\/]|$)/.test(src) });
console.log('after/ written, quota used', spent.toFixed(2), 'USD');
