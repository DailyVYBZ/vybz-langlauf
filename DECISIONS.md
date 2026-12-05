# DECISIONS – vybz-langlauf

Jede Entscheidung mit Datum, Inhalt und Grund. D01–D10 hat der Inhaber in Grill-Me Runde 1 freigegeben (03.12.2026: „alles wie empfohlen“), D11–D29 mit der SPEC am selben Tag. D30 und D31 kommen aus der Planung von Stufe 1.

## Freigegeben (03.12.2026)

| Nr. | Entscheidung | Grund |
|---|---|---|
| D01 | Name **vybz-langlauf**, englischer Untertitel „long-run starter for Claude Code“. Vorlagen wählen Deutsch oder Englisch automatisch nach der ersten Nachricht, festlegbar mit `--lang de\|en`. | Marke bleibt erkennbar, der Untertitel erklärt sie international. |
| D02 | Eigener Projektordner, sofort privates Repo `DailyVYBZ/vybz-langlauf`. Öffentlich erst nach ausdrücklicher Freigabe. | Sicherung und Verlauf von Anfang an, ohne vorzeitige Veröffentlichung. |
| D03 | Lizenz MIT, Rechteinhaber DailyVYBZ. | Üblich für Claude-Code-Plugins, geringste Hürde für Nutzer und Listen. |
| D04 | Rückverweis nur als kleine, abschaltbare Fußzeile in `/vybz-report` („erstellt mit vybz-langlauf · dailyvybz.com“) plus Hinweis im README. Kein Tracking, keine Werbung in fremden Projektdateien. | Vertrauen der Nutzer geht vor Reichweite. |
| D05 | Kern sprachunabhängig. Fertige Testvorlagen für JS/TS (`node:test` oder Vitest, Playwright nur auf Wunsch) und Python (pytest). Andere Sprachen tragen ihren Testbefehl in `FEATURES.json` ein. | Deckt die meisten Claude-Code-Projekte ab, ohne andere auszuschließen. |
| D06 | Stufe 1 nur Markdown (Befehle, Prüfer-Agent, Vorlagen), keine eigenen Skripte; läuft ohne Installation auf Windows, macOS, Linux. Hook für harte Bremse später als Option. | Kleinster Kern, keine Plattformfehler, nichts zu installieren. |
| D07 | Kostenbremse: ein `/vybz-next` erledigt eine Funktion (einstellbar), höchstens 3 Versuche je Funktion, dann Stopp mit Bericht. Prüfer auf Sonnet. SPEC hat ein Feld „Budget“. README zeigt einen Lauf ohne Fenster mit `--max-turns`. | Harte Euro-Grenzen gehen im interaktiven Modus nicht; Grenzen pro Lauf und ein günstigerer Prüfer schon. |
| D08 | `/vybz-next` arbeitet ohne Rückfragen, committet nach jeder bestandenen Funktion lokal, pusht nie und hält am Stufenende für GO. Abgehakt wird nur, was der Prüfer bestätigt. Der Prüfer liest und testet nur. | Selbstständig, aber nachvollziehbar und ohne Wirkung nach außen. |
| D09 | `/vybz-start` geht in leeren und bestehenden Projekten und überschreibt nichts. In bestehenden Projekten erst Code lesen, weniger fragen. Vorhandene CLAUDE.md bekommt nur einen angehängten Abschnitt. | Ein fremdes Projekt darf durch das Plugin nie Schaden nehmen. |
| D10 | Beispiel: kleines Node-Kommandozeilenprogramm ohne Abhängigkeiten, Vorher und Nachher. Abnahme: ein Prüf-Agent richtet in einem leeren Ordner ein fremdes Projekt mit drei Befehlen ein, danach läuft `/vybz-next` ohne Fenster selbstständig. `/vybz-start` nimmt eine fertige Beschreibung in `$ARGUMENTS` an und fragt nur nach Lücken. | Zeigt den Nutzen in einer Minute und beweist ihn automatisch. |

## D11–D29: freigegeben mit der SPEC (03.12.2026)

### D11 Dateistruktur

```
vybz-langlauf/                     Repo = Marketplace „dailyvybz“
├── .claude-plugin/
│   └── marketplace.json           ein Eintrag: vybz-langlauf, source ./plugin
├── plugin/                        nur dieser Ordner wird beim Nutzer installiert
│   ├── .claude-plugin/plugin.json Manifest
│   ├── skills/
│   │   ├── vybz-start/SKILL.md
│   │   ├── vybz-next/SKILL.md
│   │   └── vybz-report/SKILL.md
│   ├── agents/verifier.md         Prüfer, model sonnet
│   └── templates/
│       ├── de/  SPEC.md · FEATURES.json · PROGRESS.md · DECISIONS.md · claude-section.md
│       ├── en/  dieselben Dateien auf Englisch
│       └── tests/  node-test/ · vitest/ · pytest/ · playwright/
├── examples/wordcount-cli/        before/ · after/
├── tests/
│   ├── struktur/                  kostenlose Strukturtests (node:test)
│   ├── e2e/                       Ende-zu-Ende über claude -p, nur mit VYBZ_E2E=1
│   └── release/                   Stufe-3-Prüfungen
└── SPEC.md · FEATURES.json · PROGRESS.md · DECISIONS.md · LICENSE · README.md
```

Grund: Claude Code kopiert ein installiertes Plugin vollständig in seinen Cache. Liegt das Plugin in `plugin/`, landen beim Nutzer nur Skills, Prüfer und Vorlagen, nicht Tests, Beispiele und Projektdateien. Die Projektdateien des Repos liegen im Wurzelordner, weil es sein eigenes Format nutzt (D24). Die Vorlagen sprechen die Skills über `${CLAUDE_PLUGIN_ROOT}/templates/…` an.

### D12 Namensraum und Schnellstart

Geändert am 04.12.2026 (Entscheidung des Inhabers: „Nur volle Form“): README, Skills, Vorlagen und alle Texte, die das Plugin schreibt, nennen die Befehle nur in der vollen Form `/vybz-langlauf:vybz-start`, `/vybz-langlauf:vybz-next` und `/vybz-langlauf:vybz-report`. Die Kurzform wird nirgends beworben. Der Strukturtest in `tests/struktur/skills.test.mjs` sorgt dafür, dass im Ordner `plugin/` keine Kurzform steht. Die Befehle behalten das Präfix `vybz-` (kurze Namen wie `start` kollidieren schon mit verbreiteten Plugins). In SPEC und DECISIONS stehen kurze Namen nur als Abkürzung beim Lesen.
Beleg: Ein Lauf ohne Fenster mit `/vybz-next --go` am 04.12.2026 fand den Befehl nicht; die Startmeldung von `claude -p` listet nur die vollen Formen. Ob die Kurzform im Fenster klappt, wurde nicht geprüft.
Schnellstart im README:

1. `claude plugin marketplace add DailyVYBZ/vybz-langlauf`
2. `claude plugin install vybz-langlauf@dailyvybz`
3. in Claude Code: `/vybz-langlauf:vybz-start <Projektidee>`

Läufe ohne Fenster und Skripte nutzen dieselbe Form, zum Beispiel `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3`.
Grund: Nur die volle Form klappt überall gleich, im Fenster wie ohne Fenster.

### D13 Befehle als Skills

Die drei Befehle sind Skills (`skills/<name>/SKILL.md`), nicht `commands/*.md`. `vybz-start` und `vybz-next` tragen `disable-model-invocation: true`, weil sie Dateien anlegen und committen; `vybz-report` darf Claude auch selbst aufrufen, wenn jemand nach dem Stand fragt, weil es nichts verändert. Flags (`--lang`, `--yes`, `--go`, `--no-footer`) stehen in `$ARGUMENTS` und werden im Skill-Text ausgewertet. Keine `!`-Shell-Einbettungen und kein `bin/`-Ordner.
Grund: Die aktuelle Doku nennt `commands/` das ältere Format und empfiehlt Skills für neue Plugins; Shell-Einbettungen würden beim Laden Befehle ausführen und widersprächen „nur Markdown“ (D06).

### D14 Marketplace „dailyvybz“ im selben Repo

`.claude-plugin/marketplace.json` im Wurzelordner heißt `dailyvybz` und hat einen Eintrag `vybz-langlauf` mit `source: "./plugin"`. Installation: `claude plugin install vybz-langlauf@dailyvybz`.
Grund: Ein Repo statt zwei, der Installationsname liest sich gut und verweist dezent auf DailyVYBZ. Ein Nutzer kann pro Name nur einen Marketplace führen; spätere DailyVYBZ-Plugins kommen deshalb als weitere Einträge in denselben Marketplace (Einträge dürfen auf andere GitHub-Repos zeigen), statt einen zweiten „dailyvybz“ anzulegen.

### D15 Datenformat

`FEATURES.json` hat englische Schlüssel (`id`, `stage`, `title`, `acceptance`, `test`, `passes`, `attempts`, `verified_by`), die Inhalte stehen in der Projektsprache. Einstellungen liegen unter `settings` in derselben Datei (`features_per_run`, `max_attempts`, `reviewer_model`, `report_footer`).
Grund: Ein festes Schema für beide Sprachen, eine Datei statt einer zusätzlichen Konfiguration.

### D16 Ablauf von Grill-Me im Plugin

Eigener Text, nicht aus bestehenden Skills übernommen. Ablauf:
1. Vorhandenes lesen ($ARGUMENTS, README, Paketdateien, Tests, Git-Verlauf).
2. Lücken nach acht Feldern ermitteln: Ziel, Zielgruppe, Umfang Stufe 1, Nicht-Ziele, Abnahmekriterien, Technik und Tests, Daten und Sicherheit, Budget.
3. Höchstens 10 Fragen je Runde, gebündelt, jede mit Empfehlung und einem Satz Grund. „Alles wie empfohlen“ ist gültig.
4. Schluss, sobald jedes Feld gefüllt ist und jede Funktion ein prüfbares Abnahmekriterium und einen Testbefehl hat.

Grund: saubere Lizenz, kurze Befragung, Ergebnis immer testbar.

### D17 Läufe ohne Dialog

Kann `/vybz-start` nicht fragen (z. B. `claude -p`) oder ist `--yes` gesetzt, nimmt es die eigenen Empfehlungen und schreibt sie als „Annahme, offen zur Freigabe“ mit Grund in `DECISIONS.md`.
Grund: Die Abnahme verlangt einen Lauf ohne Fenster; Annahmen bleiben sichtbar und korrigierbar.

### D18 GO für die nächste Stufe

`/vybz-next --go` öffnet die nächste Stufe, aber nur, wenn alle Funktionen der aktuellen Stufe bestanden sind.
Grund: Das GO ist eine bewusste Handlung des Menschen, funktioniert auch mit `claude -p` und lässt sich nicht versehentlich auslösen.

### D19 Commits im fremden Projekt

Nur die Dateien der jeweiligen Funktion werden gestaged (nie `git add -A`), Nachricht `feat(<id>): <Titel>`, kein Werkzeug-Hinweis im Commit, nie Push. Ohne Repo wird lokal `git init` ausgeführt; ohne Git wird ohne Commit weitergearbeitet und das in `PROGRESS.md` vermerkt.
Grund: Saubere Historie, keine fremden Änderungen im Commit, keine Werbung in fremden Projekten (D04).

### D20 Abschnitt in CLAUDE.md

Der Abschnitt steht zwischen `<!-- vybz-langlauf:start -->` und `<!-- vybz-langlauf:end -->`. Ist er schon da, wird nichts angehängt. Fehlt CLAUDE.md, wird eine kleine Datei nur mit diesem Abschnitt angelegt.
Grund: Wiederholbar, leicht wieder zu entfernen, vorhandene Regeln bleiben unberührt.

### D21 Unabhängigkeit des Prüfers

Der Prüfer (`agents/verifier.md`, aufgerufen als `vybz-langlauf:verifier`) bekommt nur Funktions-ID, SPEC und Abnahmetext, nicht die Überlegungen der Umsetzung. `model: sonnet`, Werkzeuge Read, Grep, Glob und Bash (Bash nur, um den Test selbst auszuführen), `disallowedTools: Write, Edit, NotebookEdit`. Er antwortet BESTANDEN oder NICHT BESTANDEN mit Belegen (Befehl, Ausgabe, geprüfte Stellen). `/vybz-next` startet ihn ohne eigenen Modell-Parameter im Vordergrund, wartet auf das Urteil und vergleicht `git status` vor und nach der Prüfung: Hat der Prüfer etwas verändert, gilt das Urteil nicht, die Funktion bleibt offen und der Vorfall steht in `PROGRESS.md`.
Grund: Ein Prüfer, der die Begründung der Umsetzung kennt, bestätigt sie eher. Ohne Bash könnte er den Test nicht selbst ausführen; weil Bash schreiben kann, sichert der Vorher-nachher-Vergleich ab, dass er nichts „passend macht“. Ein Modell-Parameter beim Start hätte Vorrang vor `model: sonnet` und hebelte die Kostenbremse aus.

### D22 Tests des Plugins

Alle Tests mit `node:test` ohne Abhängigkeiten. Strukturtests laufen immer und kosten nichts, darunter `claude plugin validate . --strict` (prüft Marketplace und Plugin). Ende-zu-Ende-Tests starten `claude -p` in Wegwerfordnern mit `--plugin-dir plugin`, `--model sonnet`, `--max-turns` und `--max-budget-usd`; der Installationstest nutzt einen lokalen Pfad als Marketplace in einem isolierten Konfigurationsordner. Sie laufen nur mit `VYBZ_E2E=1`.
Grund: Testwerkzeuge gehören nicht zum ausgelieferten Plugin, also bleibt D06 gewahrt; teure Läufe nur bewusst und mit Kostendeckel.

### D23 Beispielprojekt

`examples/wordcount-cli`: zählt Zeilen, Wörter und Zeichen von Dateien, Node ohne Abhängigkeiten, auf Englisch. `before/` enthält nur die Idee, `after/` ist echt mit dem Plugin erzeugt.
Grund: Jeder versteht die Aufgabe sofort, der Vergleich ist ehrlich, und Englisch erreicht das internationale Publikum; die deutschen Vorlagen zeigt das README.

### D24 Das Repo nutzt sein eigenes Format

SPEC.md, FEATURES.json, PROGRESS.md und DECISIONS.md dieses Repos folgen dem Format, das das Plugin erzeugt.
Grund: Glaubwürdigkeit („gebaut mit vybz-langlauf“) und ein lebendes Beispiel.

### D25 Sprache im Repo

Datei- und Ordnernamen, Code und README auf Englisch; Vorlagen auf Deutsch und Englisch; die Projektdateien des Plugins auf Deutsch bis Stufe 2, eine deutsche README-Fassung kommt mit Stufe 2.
Grund: international auffindbar, für den Inhaber lesbar.

### D26 Versionen

SemVer: 0.1.0 mit Stufe 1, 0.2.0 mit Stufe 2, 1.0.0 mit der Veröffentlichung. Die Version steht in `plugin/.claude-plugin/plugin.json` und wird bei jeder Auslieferung erhöht; vor jedem Push läuft `claude plugin validate . --strict`. Das Feld `engines` bleibt weg.
Grund: Ohne höhere Version meldet `claude plugin update` „already at the latest version“ und Nutzer behalten die alte Kopie; `engines` lehnen ältere Claude-Code-Fassungen ab.

### D27 Abnahme solange das Repo privat ist

Die Drei-Befehle-Probe läuft in Stufe 1 gegen das private Repo (über die vorhandene Git-Anmeldung) bzw. einen lokalen Pfad als Marketplace; gegen das öffentliche Repo erst in Stufe 3 (S3-04).
Grund: Das Repo bleibt privat bis zur Freigabe, die Abnahme ist trotzdem echt.

### D28 Vorschläge für Stufe 2 und 3

- Demo-GIF aus einer echten Terminal-Aufnahme; das Aufnahmewerkzeug wird vorher einer Sicherheitsprüfung unterzogen und nur mit Ja installiert.
- Kanäle für die Ankündigung nach dem Ankündigungsplan des Inhabers; Rückmeldungen über seinen Rückmeldekanal.
- Einreichung bei kuratierten Listen nach D29.

Grund: sichtbare und öffentliche Schritte nur mit eigenem GO und nach Entwürfen.

### D29 Einreichung bei Listen und Verzeichnissen

- **awesome-claude-code:** nur über das Web-Formular „Recommend a Resource“, abgeschickt vom Inhaber selbst (kein Pull Request, keine Einreichung durch einen Agenten). Voraussetzung: Repo öffentlich und mindestens 14 Tage seit dem ersten Commit auf `main` mit weiteren Commits, oder 100 Sterne. Die frische Git-Historie (D33) hat diese Frist am 04.12.2026 neu in Gang gesetzt. Kategorie „Agent Orchestration > SDLC“, Beschreibung 10 bis 500 Zeichen, sachlich, ohne Emojis. Claude bereitet den Text vor.
- **Anthropic-Plugin-Verzeichnis** (claude.ai/directory/manage): braucht einen bezahlten Plan, ein README mit mindestens 40 Wörtern und eine LICENSE; Einreichen geht schon bei privatem Repo, veröffentlicht wird erst, wenn es öffentlich ist. Vorher `claude plugin validate plugin --strict --profile directory` (korrigiert mit D34).
- Weitere Listen (z. B. awesome-claude-plugins) erst nach Prüfung ihrer Regeln.

Grund: Regeln der Listen einhalten, damit die Einreichung nicht automatisch geschlossen wird; das öffentliche Abschicken bleibt Handlung des Inhabers.

## Ergänzungen aus der Planung von Stufe 1 (03.12.2026)

### D30 Sperrliste als Hash

Der Hygiene-Test (S1-14) prüft alle Dateien aus `git ls-files --cached --others --exclude-standard`. Private Begriffe stehen nicht im Klartext im Repo, sondern nur als SHA-256-Werte normalisierter Wortfolgen aus einem bis vier Wörtern in `tests/struktur/blocklist.json`; `tests/struktur/lib.mjs` normalisiert gleich (Kleinbuchstaben, nur Buchstaben und Ziffern, einfache Leerzeichen). Dazu kommen allgemeine Muster: Benutzerpfade unter Windows, macOS und Linux, E-Mail-Adressen, gängige Schlüsselformate, private claude.ai-Links und Tracking-Parameter.
Grund: Eine Sperrliste im Klartext würde genau die Angaben veröffentlichen, die sie fernhalten soll.

### D31 Testumgebung der Ende-zu-Ende-Läufe

Jeder Lauf startet `claude -p` mit `--model sonnet`, `--max-turns`, `--max-budget-usd`, `--permission-mode dontAsk`, `--allowedTools "Read Write Edit Glob Grep Agent Bash(git *) Bash(node *)"`, `--strict-mcp-config` und `--output-format stream-json --verbose`. Der Prompt kommt über stdin, das Protokoll nach `tests/e2e/logs/` (nicht versioniert). Gearbeitet wird in einem Wegwerfordner im temporären Ordner des Systems mit einem lokalen Bare-Repo als `origin`, damit sich „kein Push“ beweisen lässt.
Isolation: Jeder Lauf bekommt einen leeren `CLAUDE_CONFIG_DIR`; angemeldet wird über `CLAUDE_CODE_OAUTH_TOKEN`, das die Testhilfe aus der Umgebungsvariable `VYBZ_E2E_OAUTH_TOKEN` übernimmt (erzeugt mit `claude setup-token`, nie in Dateien). Ohne Token fällt die Testhilfe auf `--setting-sources project,local` zurück. Der Probelauf vom 03.12.2026 zeigt: Dann laden keine MCP-Server und keine Plugins des Nutzers, seine persönliche CLAUDE.md aber schon. Ergebnisse aus dem Rückfall gelten nur unter Vorbehalt.
Entscheidung des Inhabers (03.12.2026): Für Stufe 1 gilt der Rückfall. Alle Läufe nutzen das bestehende Abo-Login des Rechners, es wird kein Token angelegt. Der Abnahmetest führt `marketplace add` und `install` in einem leeren Konfigurationsordner aus. Das geht ohne Anmeldung, und selbst `--scope local` schreibt in den Konfigurationsordner. Beide `-p`-Läufe laden danach genau diese installierte Kopie per `--plugin-dir` mit dem Abo-Login. Vorher und nachher prüft der Test, dass in den Plugin-Einstellungen des Nutzers kein Eintrag für `dailyvybz` oder `vybz-langlauf` steht. Der Vorbehalt wegen der persönlichen CLAUDE.md wird im Abnahmebericht genannt.
Gemessen: Bei erreichtem `--max-turns` endet `claude -p` mit Exit 1 und `subtype: error_max_turns` (`num_turns` = Grenze + 1); ein kurzer Lauf ohne Werkzeuge kostet rund 0,10 US-Dollar.
Funktionen mit Ende-zu-Ende-Anteil gelten nur als bestanden, wenn ihr Test mit `VYBZ_E2E=1` lief; ohne die Variable werden diese Tests übersprungen.
Grund: Die Abnahme soll zeigen, wie das Plugin bei einem fremden Nutzer läuft, unbeeinflusst von eigenen Einstellungen, und jeder Lauf hat feste Kostengrenzen.

## Ergänzungen aus der Abnahme von Stufe 1 (04.12.2026)

### D32 Einrichtungs-Commit und Wortlaut des Prüfer-Urteils

- **Einrichtungs-Commit:** `/vybz-start` committet mit genau `chore: add project plan files`, ohne Namen des Plugins oder eines Werkzeugs. Das setzt „keine Werkzeug-Hinweise in fremden Commits“ (SPEC, D04, D19) auch für den ersten Commit um. Das Beispielprojekt bleibt unverändert, weil es ohne `.git` kopiert wurde.
- **Urteil des Prüfers:** Die erste Zeile lautet immer englisch `VERDICT: PASS` oder `VERDICT: FAIL`, die Belege folgen in der Projektsprache. PASS entspricht BESTANDEN, FAIL entspricht NICHT BESTANDEN. Ein fester englischer Wortlaut ist eindeutig, weil „NICHT BESTANDEN“ das Wort „BESTANDEN“ enthält.

Grund: Fremde Repos bekommen keine Werbung, und `/vybz-next` erkennt das Urteil ohne Verwechslung.

### D33 Frische Git-Historie direkt nach Stufe 1

Entscheidung des Inhabers am 04.12.2026 („alles nach Empfehlung“): Die Git-Historie beginnt neu mit einem einzigen Anfangs-Commit auf dem abgenommenen Stand von Stufe 1, statt erst in S3-01. Alle Commits tragen ab jetzt die neutrale GitHub-noreply-Adresse des Kontos DailyVYBZ (im Repo als lokale Git-Einstellung gesetzt). Die alten Commits liegen nur noch als lokale Sicherung beim Inhaber.
Vor dem Öffentlichschalten (S3-01) bleibt zu klären, dass GitHub die alten Commits nicht mehr über ihre Kennung ausliefert: GitHub-Support um Entfernung bitten oder das Repo neu anlegen.
Grund: Die 14-Tage-Frist von awesome-claude-code (D29) läuft schon, während das Repo noch privat ist, und die alte private Autor-Adresse und frühe private Pfade sind aus der Historie verschwunden.

## Ergänzungen aus Stufe 2 (04.12.2026)

### D34 Auftritt: Designwahl, zwei GIFs, Icon

- **Wahl des Inhabers** aus der zweiten Entwurfsrunde (je drei gerenderte Entwürfe, eigene Arbeit, fremde Vorlagen nur als Stilreferenz): Banner C „Flutlichtloipe“ in Hell und Dunkel (`assets/banner-light.svg`, `assets/banner-dark.svg`), Icon A „Bahn“, Animation C „Taktschläge“. Die übrigen Varianten bleiben bei den Entwürfen; ins README passt nur eine Fassung.
- **Zwei GIFs** (Entscheidung des Inhabers „beides zeigen“): oben unter dem Schnellstart `assets/demo.gif`, die gerenderte Animation, im Alt-Text als Animation bezeichnet. Weiter unten `assets/demo-terminal.gif`, eine echte Terminal-Aufnahme mit VHS. Das Aufnahmeskript `assets/demo-terminal.tape` und sein Hintergrund `assets/demo-terminal-bg.png` liegen daneben. Die echte Aufnahme erfüllt S2-02.
- **Aufnahme:** Für die Aufnahme wurde das Plugin mit den Befehlen aus dem Schnellstart kurz in die normale Claude-Code-Konfiguration des Rechners installiert und danach wieder entfernt (Entscheidung des Inhabers). Weil dabei die persönliche CLAUDE.md des Rechners mitlädt (Vorbehalt aus D31), gehen die Antworttexte der beiden `claude -p`-Läufe in `start.log` und `next.log`. Gezeigt werden ihre Ergebnisse: Dateien, `git log`, bestandene Funktion und Testlauf. Wartezeiten sind herausgeschnitten.
- **Icon:** `plugin/.claude-plugin/icon.png`, quadratisch 1024 px. Es ist die einzige Datei im Plugin, die weder Markdown noch JSON ist; der Hygiene-Test erlaubt genau diese. Im Verzeichnis gilt das Icon nach dem ersten Speichern endgültig.
- **Verzeichnis-Prüfung:** `claude plugin validate plugin --strict --profile directory`. Mit `.` meldet Claude Code 2.1.332, dass das Profil einen Plugin-Ordner braucht; D29 und S3-02 sind entsprechend korrigiert.
- **Version** 0.2.0 nach D26.

Grund: Die Wahl liegt beim Inhaber, und die Abnahme verlangt eine echte Aufnahme. Die Animation zeigt den Ablauf auf einen Blick, die Aufnahme belegt ihn.

## Ergänzungen aus Stufe 3 (05.12.2026)

### D35 Abo statt API

Vorgabe des Inhabers mit dem GO für Stufe 3 am 05.12.2026: Alles, was DailyVYBZ entwickelt, soll mit einem Abo laufen und nicht über API-Kosten abgerechnet werden.
- Alle Läufe von Stufe 1 und 2 liefen bereits über das Abo-Login (D31); nichts wurde über die API abgerechnet. Die USD-Zahlen im README sind die Kostenschätzung von Claude Code.
- README auf Englisch und Deutsch nennen im Schnellstart und unter „Cost brake“/„Kostenbremse“: Das Plugin läuft mit einem Claude-Abo (Pro oder Max) und braucht keinen API-Schlüssel; mit Abo geht ein Lauf vom Nutzungskontingent ab. `tests/struktur/readme.test.mjs` prüft den Satz.
- Beleg, dass `--max-budget-usd` auch mit Abo-Login greift (05.12.2026, Claude Code 2.1.336): Lauf ohne API-Schlüssel (apiKeySource „none“), `--model haiku`, `--max-budget-usd 0.0001`, Auftrag mit drei nacheinander zu lesenden Dateien. Ergebnis `error_max_budget_usd` („Reached maximum budget“) nach dem ersten Werkzeugaufruf; die zweite und dritte Datei wurden nicht mehr gelesen.
- Im selben Zug nennt der Schnellstart, dass das Plugin in einem Ordner ohne Git-Repo `git init` ausführt (wie in den Skills beschrieben).

Grund: Nutzer sollen ohne API-Schlüssel und ohne Zusatzkosten starten können, und die Kostenbremse muss für beide Anmeldearten stimmen.

### D36 Weg zur Veröffentlichung

Freigegeben mit dem Stufe-3-Plan am 05.12.2026.
- **Alte Commits:** GitHub liefert die alten Commits aus der Zeit vor D33 noch über ihre Kennung aus, und die Aktivitätsliste des Repos zeigt sie samt Force-Push. Der Support entfernt laut Doku keine nicht sensiblen Daten. Deshalb wird das Repo vor dem Öffentlichschalten neu angelegt: altes Repo umbenennen, neues mit gleichem Namen anlegen, den lokalen `main` unverändert pushen, prüfen (alte Kennung 404, Aktivitätsliste nur neu, erster Commit vom 04.12.2026), erst dann das alte löschen. Jeder dieser Schritte braucht ein eigenes Ja des Inhabers. Die Frist von awesome-claude-code (D29) bleibt erhalten, weil deren Bot das Committer-Datum des ältesten Commits nimmt, nicht das Anlagedatum des Repos.
- **Reihenfolge:** Neuanlegen vor dem ersten Speichern im Claude-Plugin-Portal, weil das Portal Repo und Icon beim ersten Speichern übernimmt. Danach Release 1.0.0 (Version, CHANGELOG-Daten, Tag `v1.0.0`, öffentlich, private Sicherheitsmeldungen, GitHub-Release), dann S3-04, Verzeichnis, weitere Listen, Ankündigung, awesome-claude-code frühestens 18.12.2026.
- **Nachweise:** `release/einreichungen.md` und `release/ankuendigung.md` sind das öffentliche Protokoll (Status, Datum, Link). Die Entwurfstexte bleiben außerhalb des Repos, bis der Inhaber sie freigibt. Nach dem Abschicken kommt der eingereichte Text jeder Liste unter „Eingereichte Texte“ in `release/einreichungen.md`; so erfüllt S3-02 seine Abnahme, ohne dass unfreigegebene Entwürfe öffentlich werden. Der interne Rückmeldeweg (Triage liest GitHub-Issues) gehört nicht zu Stufe 3.
- **SECURITY.md:** Sicherheitslücken werden privat über GitHub gemeldet; die privaten Sicherheitsmeldungen gibt es nur bei öffentlichen Repos und werden direkt nach dem Öffentlichschalten eingeschaltet.
- **CHANGELOG:** Die Änderungen von Stufe 3 stehen bis zum Release-Tag unter `[Unreleased]`, weil der Manifest-Test die neueste Version gegen plugin.json prüft. Am Release-Tag wird daraus `[1.0.0]` mit dem Release-Datum, und 0.1.0 und 0.2.0 bekommen ihr internes Datum 2026-12-04.

Grund: Öffentlich wird nur, was vorher geprüft ist, und keine Spur der alten Historie bleibt abrufbar.

### D37 Banner A statt C

- **Wahl des Inhabers** vom 05.12.2026, nach dem Release 1.0.0: „als erstes a, der kontrollpfosten sieht bescheuert aus, zuletzt c“. Gelesen als Banner A „Höhenprofil“, Icon A „Bahn“ (Icon B „Kontrollposten“ abgelehnt), Animation C „Taktschläge“; vom Inhaber bestätigt. Ersetzt in D34 nur den Banner.
- `assets/banner-light.svg` und `assets/banner-dark.svg` zeigen jetzt Banner A. Der Tag `v1.0.0` behält Banner C; weil sich am Plugin nichts ändert, gibt es keine neue Version.

Grund: Die Wahl liegt beim Inhaber.

### D38 Version 1.0.1 für das Plugin-Verzeichnis

- **Befund** vom 05.12.2026: Die Prüfung im Claude-Plugin-Portal lehnte 1.0.0 ab. Für Organisationen, die nicht „Verified“ sind, nimmt das Verzeichnis im Plugin-Ordner nur Markdown, Text, JSON, YAML und Bilder an, und im Frontmatter der Agenten nur bestimmte Schlüssel. Abgelehnt wurden die fünf Code-Dateien unter `templates/tests/` und der Schlüssel `background` des Prüfers. Die lokale Prüfung `claude plugin validate --strict --profile directory` meldet beides nicht.
- **Wahl des Inhabers:** 1.0.1 vorbereiten. Jede Testvorlage ist jetzt eine Markdown-Datei je Stack: Jede `##`-Überschrift nennt einen Dateipfad, der Codeblock darunter ist der genaue Inhalt. `vybz-start` liest sie und schreibt die Dateien wie bisher. `background: false` entfällt, weil `false` ohnehin gilt. Das Verhalten bleibt gleich.
- `tests/struktur/hygiene.test.mjs` lässt im Plugin-Ordner nur noch Markdown, JSON und das Icon zu; `tests/struktur/testgeruest.test.mjs` liest die Vorlagen so, wie `vybz-start` sie liest, prüft ihr Format und lässt die node:test-Vorlage ausgeschrieben laufen. Der Release-Test verlangt nicht mehr genau 1.0.0, sondern dass plugin.json die neueste datierte CHANGELOG-Version trägt und diese mindestens 1.0.0 ist; Tag und Release `v1.0.0` bleiben geprüft.

Grund: Das Verzeichnis ist der wichtigste Weg zu Nutzern, und eine lokale Prüfung, die die Portalregeln nicht kennt, darf nicht der einzige Nachweis sein.
