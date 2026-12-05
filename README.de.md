<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img alt="vybz-langlauf: long-run starter for Claude Code" src="assets/banner-light.svg" width="100%">
</picture>

# vybz-langlauf

**long-run starter for Claude Code** · [English version](README.md)

vybz-langlauf macht aus einer Projektidee eine SPEC und eine Funktionsliste, in der jede Funktion ihren eigenen Test hat. Claude Code baut danach eine Funktion pro Lauf, und ein eigener Prüfer, der keine Dateien bearbeiten darf, muss sie bestätigen, bevor sie zählt und lokal committet wird. Feste Grenzen pro Lauf, ein Stopp nach drei gescheiterten Versuchen und ein Halt am Ende jeder Stufe halten lange Läufe nachvollziehbar und die Kosten begrenzt.

## Schnellstart

Im Terminal:

```
claude plugin marketplace add DailyVYBZ/vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
```

Dann Claude Code im Projektordner öffnen und eingeben:

```
/vybz-langlauf:vybz-start <deine Projektidee>
```

Nach der Einrichtung baut `/vybz-langlauf:vybz-next` die nächste Funktion, und `/vybz-langlauf:vybz-report` zeigt den Stand. Claude Code nennt Plugin-Befehle mit dem Plugin als Präfix. Die volle Form funktioniert deshalb überall: im Terminal, in Skripten und in Läufen ohne Fenster.

Das Plugin braucht nur Claude Code. Es läuft mit einem Claude-Abo (Pro oder Max) und braucht keinen API-Schlüssel. Dein Projekt braucht das, worauf seine Tests laufen, etwa Node.js oder Python. Git ist empfohlen: In einem Ordner, der noch kein Git-Repo ist, führt vybz-langlauf `git init` aus; ist Git nicht installiert, arbeitet es weiter, legt aber keine Commits an.

![Animation: die drei Befehle zur Einrichtung und ein Lauf von /vybz-langlauf:vybz-next](assets/demo.gif)

## Die drei Befehle

| Befehl | Was er tut |
|---|---|
| `/vybz-langlauf:vybz-start <Idee> [--lang de\|en] [--yes]` | Stellt ein paar Fragen und legt dann `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, ein Testgerüst und einen markierten Abschnitt in `CLAUDE.md` an. Überschreibt nie eine vorhandene Datei. |
| `/vybz-langlauf:vybz-next [--go]` | Baut die erste offene Funktion der aktuellen Stufe, führt ihren Test aus, fragt den Prüfer und committet nach BESTANDEN lokal. Pusht nie. `--go` öffnet die nächste Stufe, sobald alle Funktionen der aktuellen bestanden sind. |
| `/vybz-langlauf:vybz-report [--no-footer]` | Zeigt Stufe, bestandene und offene Funktionen, Versuche, letzte Commits, offene Annahmen und den nächsten Schritt. Ändert nichts. |

Was `/vybz-langlauf:vybz-start` genau tut:

- In einem bestehenden Projekt liest es zuerst (README, Paketdateien, Tests, Git-Verlauf) und fragt nur nach dem, was es dort nicht findet. Höchstens 10 Fragen pro Runde, jede mit Empfehlung und einem Satz Begründung. „Alles wie empfohlen“ ist eine gültige Antwort.
- Mit `--yes` oder in einem Lauf ohne Fenster nimmt es die eigenen Empfehlungen und trägt sie in `DECISIONS.md` als Annahmen ein, die auf deine Freigabe warten.
- Testgerüste: `node:test` für JavaScript und TypeScript (Vitest, wenn das Projekt es schon nutzt, Playwright nur auf Wunsch), pytest für Python. Bei anderen Sprachen kommt der Testbefehl in `FEATURES.json`.
- `CLAUDE.md` bekommt nur einen Abschnitt zwischen `<!-- vybz-langlauf:start -->` und `<!-- vybz-langlauf:end -->`. Ein zweiter Aufruf hängt nichts an.
- Die Vorlagen gibt es auf Deutsch und Englisch. Eine deutsche Idee ergibt deutsche Dateien, eine englische englische; `--lang de` oder `--lang en` geht vor.

Dieselbe Einrichtung und ein Lauf als echte Terminal-Aufnahme, ohne Fenster, die Wartezeit herausgeschnitten. Die Ausgabe der Läufe geht in Logdateien; die Aufnahme zeigt ihre Ergebnisse. [`assets/demo-terminal.tape`](assets/demo-terminal.tape) ist das Skript, das sie aufgenommen hat.

![Terminal-Aufnahme: die drei Befehle zur Einrichtung und ein Lauf von /vybz-langlauf:vybz-next ohne Fenster](assets/demo-terminal.gif)

## Vorher und nachher: `examples/wordcount-cli`

Die Idee in [`before/IDEA.md`](examples/wordcount-cli/before/IDEA.md), ein Absatz ohne Code (das Beispiel ist auf Englisch):

> A small Node.js command-line tool without dependencies that counts lines, words and characters, like `wc`.

Das Ergebnis in [`after/`](examples/wordcount-cli/after), mit dem Plugin erzeugt:

| | Vorher | Nachher |
|---|---|---|
| Dateien | `IDEA.md` | `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, `CLAUDE.md`, `bin/wordcount.js`, 6 Testdateien |
| Funktionen | keine | 5, jede im ersten Versuch vom Prüfer bestätigt |
| Tests | keine | 21, alle grün mit `node --test` |
| Abhängigkeiten | keine | keine |
| Git | keins | 6 lokale Commits, nichts gepusht |

Die Commits, der neueste zuerst:

```
feat(F-05): Clear error for a missing file
feat(F-04): Options -l, -w and -c
feat(F-03): Read standard input
feat(F-02): Several files with a total line
feat(F-01): Count a single file
chore: add project plan files
```

Ein Eintrag aus `FEATURES.json`. Eine Funktion gilt erst als fertig, wenn `passes` auf `true` steht und der Prüfer sie abgezeichnet hat:

```json
{
  "id": "F-01",
  "stage": 1,
  "title": "Count a single file",
  "acceptance": "`node bin/wordcount.js <file>` prints exactly one line `<lines> <words> <characters> <file>` and exits with 0. Lines are newline characters, words are whitespace-separated runs, characters are Unicode code points: a file containing `héllo  world\\nbye\\n` gives `2 3 17 <file>`, an empty file gives `0 0 0 <file>`.",
  "test": "node --test test/f-01.test.mjs",
  "passes": true,
  "attempts": 1,
  "verified_by": "vybz-langlauf:verifier 2026-12-04"
}
```

Gemessen in einem Lauf am 04.12.2026: einmal `/vybz-langlauf:vybz-start --yes` und fünfmal `/vybz-langlauf:vybz-next`, alle ohne Fenster mit `--model sonnet`, `--max-turns` und `--max-budget-usd`. Claude Code schätzte für alle sechs Läufe zusammen 1,97 US-Dollar; sie liefen über ein Abo-Login und gingen damit vom Nutzungskontingent des Abos ab. Diese Zahlen sind ein Messwert, kein Versprechen. Dein Projekt, dein Modell und deine Einstellungen verändern sie.

## Läufe ohne Fenster

Skripte und Läufe ohne das interaktive Fenster nutzen den vollen Befehlsnamen:

```
claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3
```

- `-p` startet Claude Code ohne interaktives Fenster und gibt das Ergebnis aus.
- `--max-turns 40` begrenzt die Zahl der Arbeitsschritte (agentic turns).
- `--max-budget-usd 3` beendet den Lauf, sobald die Kostenschätzung von Claude Code 3 US-Dollar erreicht.

Beide Grenzen gelten nur in diesem Modus. Die Budgetgrenze stoppt auch Läufe mit Abo-Login: Dort geht der Lauf vom Nutzungskontingent des Abos ab und kostet nur dann extra, wenn du die Zusatznutzung eingeschaltet hast. Mit API-Schlüssel kann die Schätzung von deiner Rechnung abweichen. In beiden Fällen kann ein Lauf die Grenze knapp überschreiten. Plane also etwas Spielraum ein.

Ein Lauf ohne Fenster kann dich nicht um Erlaubnis fragen, und Aktionen, die eine Erlaubnis brauchen, werden abgelehnt. Erlauben deine Einstellungen nicht schon Dateiänderungen, Git und deinen Testbefehl, gib die Rechte in der Befehlszeile mit. Die Ende-zu-Ende-Tests des Plugins nutzen diese:

```
claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3 --permission-mode dontAsk --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)"
```

Ersetze `Bash(node *)` durch deinen eigenen Testbefehl, zum Beispiel `Bash(pytest *)`. Auch die Einrichtung geht ohne Fenster:

```
claude -p "/vybz-langlauf:vybz-start Ein kleines Node.js-Kommandozeilenprogramm, das Zeilen, Wörter und Zeichen zählt --yes" --max-turns 40 --max-budget-usd 3 --permission-mode dontAsk --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)"
```

Sollen mehrere Funktionen pro Lauf entstehen, erhöhe `settings.features_per_run` in `FEATURES.json`.

## Kostenbremse

vybz-langlauf nutzt die Anmeldung, mit der Claude Code schon läuft. Mit einem Claude-Abo (Pro oder Max) brauchst du keinen API-Schlüssel, und jeder Lauf geht vom Nutzungskontingent des Abos ab. Extra kostet er nur, wenn du für dein Abo die Zusatznutzung eingeschaltet hast.

`--max-budget-usd` von Claude Code wirkt nur in Läufen ohne Fenster. In einer interaktiven Sitzung begrenzt vybz-langlauf deshalb die Arbeit pro Lauf:

- **Eine Funktion pro Lauf.** `/vybz-langlauf:vybz-next` baut eine Funktion und hält an. Einstellbar mit `settings.features_per_run` (Standard 1).
- **Drei Versuche pro Funktion.** Nach dem dritten gescheiterten Versuch bleibt die Funktion offen, und `PROGRESS.md` bekommt einen Stopp-Bericht mit Grund und Vorschlag. Einstellbar mit `settings.max_attempts` (Standard 3).
- **Halt am Ende einer Stufe.** Sind alle Funktionen einer Stufe bestanden, bittet `/vybz-langlauf:vybz-next` um dein GO. Erst `/vybz-langlauf:vybz-next --go` öffnet die nächste Stufe, und nur, wenn in der aktuellen nichts mehr offen ist.
- **Prüfer auf Sonnet.** Die Agent-Datei des Prüfers legt sein Modell auf Sonnet fest. `settings.reviewer_model` hält das nur fest und schaltet nichts um.
- **Budget in der SPEC.** `SPEC.md` hat ein Feld Budget, in das du deine eigene Grenze schreibst.

Für eine harte Grenze pro Lauf nimm die Form ohne Fenster mit `--max-budget-usd` von oben.

## Unabhängiger Prüfer

Der Prüfer ist ein eigener Subagent, `vybz-langlauf:verifier`.

- Er bekommt vier Dinge: die Funktions-ID, den Pfad der SPEC, den Abnahmetext und den Testbefehl. Wie und warum die Funktion gebaut wurde, sieht er nicht.
- Er darf Read, Grep, Glob und Bash nutzen. Bash hat er, damit er den Test selbst ausführen kann. Write, Edit und NotebookEdit sind gesperrt.
- Er führt den Test aus, prüft jeden Punkt des Abnahmetexts am Code und antwortet mit `VERDICT: PASS` oder `VERDICT: FAIL`, danach folgen die Belege: Befehl, Exit-Code, Dateien und Zeilen.
- `/vybz-langlauf:vybz-next` vergleicht `git status` und `git diff` vor und nach der Prüfung. Hat der Prüfer etwas verändert, zählt sein Urteil nicht, und die Funktion bleibt offen.
- Erst nach einem PASS setzt `/vybz-langlauf:vybz-next` `passes` auf `true`, trägt `verified_by` ein, ergänzt `PROGRESS.md` und committet genau die Dateien dieser Funktion. Es nutzt nie `git add -A` und pusht nie.

Zu den Ende-zu-Ende-Tests des Plugins gehört eine absichtlich unfertige Funktion, die der Prüfer ablehnen muss.

## Abgrenzung

Mehrere gute Projekte helfen Coding-Agenten beim Planen und bei längerer Arbeit. vybz-langlauf ist bewusst klein. Eine grobe Orientierung:

| Projekt | Was es ist | Passt gut, wenn |
|---|---|---|
| [GitHub Spec Kit](https://github.com/github/spec-kit) | Open-Source-Werkzeugkasten für spezifikationsgetriebene Entwicklung mit Vorlagen, Erweiterungen, Presets und Workflows für viele Coding-Agenten. Eingerichtet über die `specify`-CLI (Python 3.11+ und uv). | du einen vollständigen, anpassbaren Prozess über mehrere Agenten oder Teams willst. |
| [claude-task-master](https://github.com/eyaltoledano/claude-task-master) | Aufgabenverwaltung für KI-gestützte Entwicklung. Macht aus einem PRD Aufgaben und Teilaufgaben, schätzt die Komplexität und läuft als MCP-Server oder CLI aus npm, mit vielen Modellanbietern. | du aus einem PRD eine detaillierte Aufgabenliste im Editor willst. |
| [superpowers](https://github.com/obra/superpowers) | Eine Skill-Bibliothek und Arbeitsmethode: Brainstorming, Pläne, Git-Worktrees, testgetriebene Entwicklung, Arbeit mit Subagenten und Code-Review, für Claude Code und viele andere Agenten. | du eine umfassende Methode mit vielen Skills willst, die von selbst anspringen. |
| vybz-langlauf | Drei Befehle. Keine Skripte, Hooks oder MCP-Server: drei Skills, eine Agent-Datei und Vorlagen auf Deutsch und Englisch. Jede Funktion braucht einen Test und ein PASS vom Prüfer, der keine Dateien bearbeiten darf, dazu feste Grenzen pro Lauf und nur lokale Commits. | Claude Code über viele Sitzungen eine Funktionsliste abarbeiten soll, mit Prüfung und Grenzen ab dem ersten Lauf. |

Funktioniert eines dieser Projekte für dich schon gut, brauchst du vybz-langlauf vielleicht nicht. Die Kombination mit ihnen haben wir nicht getestet.

## Aktualisieren und entfernen

```
claude plugin update vybz-langlauf@dailyvybz
claude plugin uninstall vybz-langlauf@dailyvybz
```

Die Dateien, die vybz-langlauf in deinen Projekten angelegt hat, bleiben erhalten. Den Abschnitt in `CLAUDE.md` entfernst du, indem du alles von `<!-- vybz-langlauf:start -->` bis `<!-- vybz-langlauf:end -->` löschst.

## Datenschutz

Das Plugin enthält keinen Code, der Daten irgendwohin sendet: kein Tracking, keine Telemetrie. Commits bekommen eine schlichte Nachricht wie `feat(F-01): Count a single file`, ohne Co-Autor- oder „Generated with“-Zeilen. `/vybz-langlauf:vybz-report` endet mit der Zeile „erstellt mit vybz-langlauf · dailyvybz.com“. Abschalten mit `--no-footer` oder mit `"report_footer": false` unter `settings` in `FEATURES.json`.

## Plattformen

Getestet unter Windows mit Claude Code 2.1.332. Ein Strukturtest prüft, dass Skills und Vorlagen keine Shell-Befehle oder Pfade enthalten, die an ein Betriebssystem gebunden sind; macOS und Linux sollten deshalb ebenso laufen. Rückmeldungen von dort sind willkommen.

## Mitmachen

Fehlerberichte, Ideen und Pull Requests sind willkommen. Bitte lies vorher [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch) und [eröffne dann ein Issue](https://github.com/DailyVYBZ/vybz-langlauf/issues/new/choose) mit dem Formular für Fehler oder Wünsche. Issues darfst du auch auf Deutsch schreiben. Die Änderungen je Version stehen in [CHANGELOG.md](CHANGELOG.md).

## Lizenz

[MIT](LICENSE), Rechteinhaber DailyVYBZ. Die Lizenz gilt für den Code, die Vorlagen und die Texte. Der Name DailyVYBZ und das DailyVYBZ-Logo fallen nicht darunter.

---

vybz-langlauf kommt von [DailyVYBZ](https://dailyvybz.com).
