# SPEC – vybz-langlauf

> long-run starter for Claude Code · Open-Source-Plugin von DailyVYBZ · Lizenz MIT
> Stand: 03.12.2026 · Status: **freigegeben am 03.12.2026** (D01–D29), Stufe 1 in Arbeit · geprüft gegen Claude Code 2.1.332

## 1. Ziel

Mit drei Befehlen wird aus einer Projektidee ein Projekt, das Claude Code über viele Sitzungen selbstständig und überprüfbar baut:

1. `/vybz-start <Idee>` befragt kurz (Grill-Me), legt SPEC, Funktionsliste mit Tests, Fortschritt und Entscheidungen an und richtet ein Testgerüst ein.
2. `/vybz-next` baut die nächste Funktion, lässt sie von einem unabhängigen Prüfer bestätigen, committet lokal und hält an festen Grenzen an.
3. `/vybz-report` zeigt jederzeit Stand, offene Punkte und den nächsten Schritt.

Aufgerufen und dokumentiert werden die Befehle immer in voller Form, zum Beispiel `/vybz-langlauf:vybz-next` (D12). Die kurzen Namen in dieser SPEC dienen nur dem Lesen.

Das Plugin besteht in Stufe 1 nur aus Markdown (Befehle, Prüfer-Agent, Vorlagen). Es braucht keine Installation außer Claude Code und läuft auf Windows, macOS und Linux.

## 2. Zielgruppe

- Solo-Entwickler, Gründer und kleine Teams, die Claude Code für Projekte über mehrere Sitzungen nutzen.
- Menschen, die Claude länger allein arbeiten lassen wollen, ohne dass es den Faden verliert, ungeprüft „fertig“ meldet oder unkontrolliert Kosten erzeugt.
- Deutsch- und englischsprachig. Die Vorlagen gibt es in beiden Sprachen.

Abgrenzung zu GitHub Spec Kit, claude-task-master und superpowers: drei Befehle statt eines Werkzeugkastens, keine Installation, zweisprachig, unabhängiger Prüfer und Kostenbremse von Anfang an, sehr klein.

## 3. Umfang

### Stufe 1 – Kern (freigegeben, in Arbeit)

| Teil | Inhalt |
|---|---|
| Plugin-Hülle | Repo ist Marketplace „dailyvybz“ (`.claude-plugin/marketplace.json`), das Plugin selbst liegt in `plugin/` mit eigenem Manifest; Befehle als Skills, Aufruf immer in voller Form `/vybz-langlauf:vybz-start` (D12) |
| `/vybz-start` | Grill-Me-Befragung, Vorlagen anlegen, Testgerüst, Abschnitt in CLAUDE.md; leere und bestehende Projekte; nimmt eine fertige Beschreibung in `$ARGUMENTS` an und fragt nur nach Lücken; `--lang de\|en`; `--yes` für Läufe ohne Rückfragen |
| `/vybz-next` | eine Funktion je Lauf (einstellbar), höchstens 3 Versuche je Funktion, Prüfer bestätigt, lokaler Commit nach jeder bestandenen Funktion, nie Push, Halt am Stufenende bis GO (`/vybz-next --go`) |
| `/vybz-report` | Stand je Stufe, bestandene und offene Funktionen, Versuche, letzte Commits, offene Entscheidungen, nächster Schritt; abschaltbare Fußzeile „erstellt mit vybz-langlauf · dailyvybz.com“ |
| Prüfer-Agent | eigener Subagent auf Sonnet, nur Lese- und Testwerkzeuge, sieht die Umsetzung nicht vorab, Urteil BESTANDEN/NICHT BESTANDEN mit Belegen |
| Vorlagen | `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, CLAUDE.md-Abschnitt, je Deutsch und Englisch |
| Testgerüst | JS/TS mit `node:test` (Vitest, wenn schon vorhanden; Playwright nur auf Wunsch), Python mit pytest; andere Sprachen tragen ihren Testbefehl in `FEATURES.json` ein |
| Beispiel | kleines Node-Kommandozeilenprogramm ohne Abhängigkeiten, als Vorher und Nachher; „Nachher“ ist echt mit dem Plugin erzeugt |
| Tests des Plugins | Strukturtests mit `node:test` (kostenlos, ohne Abhängigkeiten) und Ende-zu-Ende-Tests über `claude -p` mit festen Grenzen |

### Stufe 2 – Auftritt (Vorschlag, eigenes GO)

README auf Englisch plus deutsche Fassung, Schnellstart in drei Befehlen, Vorher/Nachher-Vergleich, Demo-GIF, Beispiel für einen Lauf ohne Fenster mit `--max-turns`, Hinweis auf DailyVYBZ, Beitragsregeln (CONTRIBUTING, Issue-Vorlagen), CHANGELOG. README-Kopf und GIF bekommen vorher drei gerenderte Entwürfe zur Wahl.

### Stufe 3 – Veröffentlichung (Vorschlag, eigenes GO und ausdrückliche Freigabe)

Frische Git-Historie, dann Repo öffentlich schalten, Version 1.0.0, Einreichung bei kuratierten Listen nach D29 (awesome-claude-code frühestens 14 Tage nach dem ersten Commit und nur durch den Inhaber selbst über das Web-Formular; Anthropic-Plugin-Verzeichnis), Ankündigung über alle Kanäle nach dem Ankündigungsplan des Inhabers, Rückmeldungen über seinen Rückmeldekanal. Abnahme gegen das öffentliche Repo.

## 4. Nicht-Ziele

- Keine eigenen Skripte, Installer, MCP-Server oder Hooks in Stufe 1. Eine harte Bremse per Hook kommt später als Option.
- Kein Tracking, keine Telemetrie, keine Werbung in fremden Projektdateien, keine Werkzeug-Hinweise in fremden Commits.
- Kein automatisches Pushen, keine Pull Requests, kein Deploy.
- Keine harte Euro-Grenze im interaktiven Modus (technisch nicht machbar). Die Bremse wirkt über Grenzen pro Lauf und ein günstigeres Prüfer-Modell.
- Weitere Sprachen außer Deutsch und Englisch erst nach Stufe 3.
- Kein Ersatz für große Werkzeugkästen; bewusst klein.
- Keine Inhalte aus privaten DailyVYBZ-Projekten, kein Code aus fremden oder privaten Repos, keine Schlüssel.

## 5. Arbeitsweise im fremden Projekt (Kurzfassung)

1. **Start:** `/vybz-start` liest in bestehenden Projekten zuerst Code, README, Paketdateien und Git-Verlauf und fragt nur, was daraus nicht hervorgeht. Höchstens 10 Fragen je Runde, gebündelt, jede mit Empfehlung. „Alles wie empfohlen“ ist eine gültige Antwort. Ohne Dialog (`claude -p`) oder mit `--yes` nimmt es die Empfehlungen und vermerkt sie als Annahmen in `DECISIONS.md`.
2. **Dateien:** Vorhandene Dateien werden nie überschrieben. Eine vorhandene CLAUDE.md bekommt nur einen angehängten, markierten Abschnitt; erneutes Ausführen ändert nichts doppelt.
3. **Bauen:** `/vybz-next` nimmt die erste offene Funktion der aktuellen Stufe, setzt sie um, führt ihren Test aus und ruft den Prüfer. Nur bei BESTANDEN wird `passes: true` gesetzt und lokal committet, mit genau den Dateien dieser Funktion.
4. **Grenzen:** standardmäßig 1 Funktion je Lauf und 3 Versuche je Funktion (`settings` in `FEATURES.json`). Danach Stopp mit Bericht in `PROGRESS.md`.
5. **Stufenende:** Sind alle Funktionen einer Stufe bestanden, hält `/vybz-next` an und bittet um GO. Erst `/vybz-next --go` öffnet die nächste Stufe.

## 6. Abnahmekriterien

**Stufe 1 ist abgenommen, wenn:**

1. Alle Stufe-1-Funktionen in `FEATURES.json` stehen auf `"passes": true`, jede bestätigt durch ihren automatischen Test und einen unabhängigen Prüf-Subagenten, der die Umsetzung nicht gesehen hat.
2. Ein fremdes Testprojekt lässt sich in einem leeren Ordner mit drei Befehlen einrichten (Marketplace hinzufügen, Plugin installieren, `/vybz-start <Projektidee>`), und danach läuft `/vybz-next` ohne Fenster selbstständig durch: mindestens eine Funktion bestanden und vom Prüfer bestätigt, ein lokaler Commit, kein Push, Halt an der eingestellten Grenze.
3. In einem bestehenden Projekt bleiben alle vorhandenen Dateien byte-genau erhalten; CLAUDE.md bekommt nur den markierten Abschnitt.
4. Der Hygiene-Test ist grün: keine Schlüssel, keine privaten Inhalte, MIT-Lizenz vorhanden, nur eigener Code.
5. Getestet auf Windows; für macOS und Linux bestätigt der Strukturtest, dass keine plattformabhängigen Befehle oder Pfade vorkommen.

**Gesamtabnahme (nach Stufe 3):** Dieselbe Drei-Befehle-Probe gelingt gegen das öffentliche Repo `DailyVYBZ/vybz-langlauf`.

## 7. Budget

| Punkt | Festlegung |
|---|---|
| Laufende Kosten | keine: GitHub kostenlos, kein Hosting, keine Bezahldienste |
| Entwicklung | Claude-Abo; Umsetzung mit Opus 5.5, Prüfer und Ende-zu-Ende-Tests auf Sonnet; Fable wird nicht eingesetzt |
| Ende-zu-Ende-Tests | nur auf ausdrücklichen Aufruf (`VYBZ_E2E=1`), jeder Lauf mit `--model sonnet`, `--max-turns` und `--max-budget-usd` als Kostendeckel |
| Im fremden Projekt | `settings.features_per_run = 1`, `settings.max_attempts = 3`, Prüfer auf Sonnet; das SPEC-Feld „Budget“ hält die Grenze des Nutzers fest |

## 8. Grenzen und Freigaben

- Veröffentlichen, Senden und Löschen nur nach Freigabe des Inhabers. Das Repo bleibt privat bis zur ausdrücklichen Freigabe in Stufe 3.
- Jede Stufe beginnt erst nach GO; Stufe 1 wird vor dem Bau im Plan-Modus geplant.
- Sichtbare Oberflächen (README-Kopf, GIF) bekommen vorher drei gerenderte Entwürfe.

Siehe auch: `FEATURES.json` (Funktionen mit Tests), `DECISIONS.md` (Entscheidungen mit Begründung), `PROGRESS.md` (Stand).
