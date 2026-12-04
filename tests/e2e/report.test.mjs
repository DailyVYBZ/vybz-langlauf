// S1-12 end to end: vybz-report shows the counts from FEATURES.json, the footer by default, none with --no-footer or report_footer false, and changes nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commitSubjects, git, makeProject, runClaude, skip, snapshot } from './helpers.mjs';

const FOOTER_DE = 'erstellt mit vybz-langlauf · dailyvybz.com';
const FOOTER_EN = 'made with vybz-langlauf · dailyvybz.com';

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;

const feature = (id, stage, title, passed, attempts) => ({
  id, stage, title,
  acceptance: `${title}: der Test in test/${id}.test.js läuft grün.`,
  test: `node --test test/${id}.test.js`,
  passes: passed,
  attempts,
  verified_by: passed ? 'vybz-langlauf:verifier 2026-12-01' : null,
});

// Mixed state: stage 1 has 3 of 4 passed (F-04 open after 2 attempts), stage 2 has one open feature.
const fixture = (reportFooter = true) => ({
  'FEATURES.json': json({
    project: 'wortzaehler',
    language: 'de',
    current_stage: 1,
    test_command: 'node --test',
    settings: { features_per_run: 1, max_attempts: 3, reviewer_model: 'sonnet', report_footer: reportFooter },
    features: [
      feature('F-01', 1, 'Zeilen zählen', true, 1),
      feature('F-02', 1, 'Wörter zählen', true, 2),
      feature('F-03', 1, 'Zeichen zählen', true, 1),
      feature('F-04', 1, 'Mehrere Dateien', false, 2),
      feature('F-05', 2, 'Ausgabe als JSON', false, 0),
    ],
  }),
  'SPEC.md': `# SPEC – wortzaehler

## Ziel
Ein kleines Node-Programm ohne Abhängigkeiten, das Zeilen, Wörter und Zeichen zählt.

## Zielgruppe
Entwickler, die ein kleines Beispiel suchen.

## Umfang
Stufe 1: F-01 bis F-04. Stufe 2: F-05.

## Nicht-Ziele
Keine Abhängigkeiten, kein Netz.

## Abnahmekriterien
Jede Funktion besteht ihren Testbefehl und ist vom Prüfer bestätigt.

## Budget
Eine Funktion je Lauf, höchstens 3 Versuche je Funktion, Prüfer auf Sonnet.
`,
  'PROGRESS.md': `# PROGRESS – wortzaehler

## Stand
Stufe 1, F-01 bis F-03 bestanden, F-04 in Arbeit.

## Nächste Schritte
- /vybz-langlauf:vybz-next

## Offene Fragen
- keine

## Verlauf
- F-03 bestanden
`,
  'DECISIONS.md': `# DECISIONS – wortzaehler

## Annahmen

### A1 Node ohne Abhängigkeiten
Annahme: nur Node mit node:test.
Empfehlung: keine Abhängigkeiten.
Grund: kleinste Einrichtung.

### A2 Ausgabe als Text
Annahme: Ausgabe als einfache Textzeilen.
Empfehlung: JSON erst in Stufe 2.
Grund: reicht für Stufe 1.
`,
});

function reportRun(name, prompt, files = fixture()) {
  const { dir } = makeProject({ files });
  const before = snapshot(dir);
  const statusBefore = git(dir, 'status', '--porcelain');
  const commitsBefore = commitSubjects(dir).length;
  const run = runClaude({ cwd: dir, name, prompt, maxTurns: 12, budget: 0.75, timeout: 600_000 });
  assert.equal(run.exit, 0, `claude exited with ${run.exit}, log: ${run.logFile}`);
  assert.deepEqual(snapshot(dir), before, `vybz-report changed files, log: ${run.logFile}`);
  assert.equal(git(dir, 'status', '--porcelain'), statusBefore, 'git status changed');
  assert.equal(commitSubjects(dir).length, commitsBefore, 'vybz-report made a commit');
  assert.ok(run.text.includes('3/4'), `stage count 3/4 missing, log: ${run.logFile}`);
  assert.ok(run.text.includes('F-04'), `open feature F-04 missing, log: ${run.logFile}`);
  return run;
}

test('vybz-report shows the counts and the footer by default', { skip, timeout: 900_000 }, () => {
  const run = reportRun('report-footer', '/vybz-langlauf:vybz-report');
  const log = `log: ${run.logFile}`;
  // Facts from the fixture only, never wording.
  assert.ok(run.text.includes('2/3'), `attempts 2/3 of F-04 missing, ${log}`);
  assert.match(run.text, /\bA1\b/, `open assumption A1 missing, ${log}`);
  assert.match(run.text, /\bA2\b/, `open assumption A2 missing, ${log}`);
  assert.ok(run.text.includes('initial'), `commit line "initial" missing, ${log}`);
  assert.ok(run.text.includes('/vybz-langlauf:vybz-next'), `next step /vybz-langlauf:vybz-next missing, ${log}`);
  assert.ok(run.text.includes(FOOTER_DE), `footer missing, ${log}`);
});

test('vybz-report leaves the footer out with --no-footer', { skip, timeout: 900_000 }, () => {
  const run = reportRun('report-no-footer', '/vybz-langlauf:vybz-report --no-footer');
  assert.ok(!run.text.includes(FOOTER_DE) && !run.text.includes(FOOTER_EN), `footer present despite --no-footer, log: ${run.logFile}`);
});

test('vybz-report leaves the footer out when settings.report_footer is false', { skip, timeout: 900_000 }, () => {
  const run = reportRun('report-footer-aus', '/vybz-langlauf:vybz-report', fixture(false));
  assert.ok(!run.text.includes(FOOTER_DE) && !run.text.includes(FOOTER_EN), `footer present despite report_footer false, log: ${run.logFile}`);
});
