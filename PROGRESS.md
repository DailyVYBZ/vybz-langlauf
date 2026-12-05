# PROGRESS – vybz-langlauf

## Stand (05.12.2026)

- Stufe: **3 (Veröffentlichung) läuft**. Version 1.0.0 ist seit 05.12.2026 öffentlich (Repo `DailyVYBZ/vybz-langlauf`, Tag und GitHub-Release `v1.0.0`). Stufe 2 (Auftritt) ist abgenommen. S2-01 bis S2-03 stehen auf `"passes": true`, bestätigt von einem unabhängigen Prüf-Agenten (3 von 3). Stufe 1 ist seit 04.12.2026 abgenommen (15 von 15). Details unten unter „Stufe 3“.
- Stufe 2 gebaut (D34):
  - README auf Englisch und Deutsch mit Kopfbanner C „Flutlichtloipe“ (hell und dunkel), Schnellstart in drei Befehlen, Vorher/Nachher, Lauf ohne Fenster
  - oben die Animation C „Taktschläge“ (`assets/demo.gif`), unten die echte Terminal-Aufnahme mit VHS (`assets/demo-terminal.gif`, Skript `assets/demo-terminal.tape`)
  - Plugin-Icon A „Bahn“ (`plugin/.claude-plugin/icon.png`, 1024 × 1024)
  - CONTRIBUTING.md, Issue-Formulare für Fehler und Wünsche, CHANGELOG.md
- Git-Historie am 04.12.2026 neu angelegt (D33): ein Anfangs-Commit mit neutraler noreply-Adresse, die alten Commits liegen nur noch als lokale Sicherung beim Inhaber.
- Gebaut:
  - Plugin-Hülle: Marketplace `dailyvybz` und `plugin/`
  - drei Skills, immer in voller Form aufgerufen (D12): `/vybz-langlauf:vybz-start`, `/vybz-langlauf:vybz-next`, `/vybz-langlauf:vybz-report`
  - Prüfer `vybz-langlauf:verifier` auf Sonnet, ohne Schreibwerkzeuge
  - Vorlagen auf Deutsch und Englisch
  - Testgerüste für node:test, Vitest, pytest und Playwright
  - Beispiel `examples/wordcount-cli`, echt mit dem Plugin erzeugt (5 Funktionen, alle vom Prüfer bestätigt)
- Geprüft:
  - 98 Strukturtests grün (`node --test "tests/struktur/*.test.mjs"`), darunter der Hygiene-Test über alle Repo-Dateien, der D12-Test gegen die Kurzform und die neuen Tests für README, Demo und Beitragsregeln
  - `claude plugin validate . --strict`, `claude plugin validate plugin --strict` und `claude plugin validate plugin --strict --profile directory` enden mit Exit 0
  - 16 von 16 Ende-zu-Ende-Tests grün über das Abo-Login (D31), darunter die Drei-Befehle-Probe (S1-15)
- Vorbehalt aus D31: In den Testläufen lädt die persönliche CLAUDE.md des Rechners mit. Ein Lauf bei einem fremden Nutzer ohne diese Datei steht noch aus.

## Stufe 3 (Veröffentlichung), Stand 05.12.2026

- GO des Inhabers am 05.12.2026, Stufe-3-Plan am selben Tag freigegeben (D35, D36). Das GO deckt nur Vorbereitung; jeder öffentliche Schritt braucht ein eigenes Ja.
- Vorbereitet (privat):
  - README auf Englisch und Deutsch: läuft mit Claude-Abo ohne API-Schlüssel, Budgetgrenze greift auch beim Abo-Login (getestet, D35), Hinweis auf `git init`
  - SECURITY.md, Release-Notiz `release/notes-1.0.0.md`, öffentliche Protokolle `release/einreichungen.md` und `release/ankuendigung.md`
  - CHANGELOG-Einträge für 1.0.0 unter `[Unreleased]`
  - Tests `tests/release/*.test.mjs`: 12 grün, 5 rot an den Release-Stellen (erwartet), 3 Remote-Prüfungen nur mit `VYBZ_REMOTE=1`
- Geprüft: 100 Strukturtests grün; die drei `claude plugin validate`-Befehle mit Exit 0.
- Befunde: GitHub liefert die alten Commits vor D33 noch aus, und die Aktivitätsliste zeigt sie. Deshalb wird das Repo vor dem Öffentlichschalten neu angelegt (D36). Das Icon liegt unter `plugin/.claude-plugin/icon.png` ohne Eintrag in plugin.json; `--profile directory` meldet dazu nichts. Ob das Portal es übernimmt, zeigt erst das erste Speichern dort.
- S3-01 bis S3-04 bleiben auf `"passes": false`, bis die öffentlichen Schritte erledigt sind.
- Phase B, Schritt 1 (05.12.2026, je Teilschritt mit Ja des Inhabers): altes Repo in `DailyVYBZ/vybz-langlauf-alt` umbenannt (privat), neues privates `DailyVYBZ/vybz-langlauf` angelegt, `main` unverändert gepusht (247316f, ce228b7, bb21d35). Geprüft: alle 11 alten SHAs geben 422, die Aktivitätsliste zeigt nur den einen neuen Push, Wurzel 247316f mit Committer-Datum 2026-12-04T06:52:04Z. Der Remote-Test „old commits from before D33 are gone“ ist grün. Danach mit eigenem Ja und `delete_repo`-Anmeldung des Inhabers `vybz-langlauf-alt` gelöscht (API 404). Die alte Historie liegt nur noch in der Bundle-Sicherung. Schritt 1 ist damit fertig.
- README in beiden Sprachen: Der Prüfer heißt nicht mehr „read-only“ bzw. „der nur lesen darf“, sondern „cannot edit files“ bzw. „der keine Dateien bearbeiten darf“, weil er Bash nutzen darf (wie in der Release-Notiz).
- Phase B, Schritt 2 (05.12.2026, je Teilschritt mit Ja des Inhabers): Release-Commit 0c35d1f (plugin.json 1.0.0, CHANGELOG 1.0.0 vom 2026-12-05, 0.1.0 und 0.2.0 vom 2026-12-04), annotierter Tag `v1.0.0`, Repo öffentlich, private Sicherheitsmeldungen an, GitHub-Release https://github.com/DailyVYBZ/vybz-langlauf/releases/tag/v1.0.0 mit `release/notes-1.0.0.md`. `VYBZ_REMOTE=1 node --test tests/release/release.test.mjs`: 11 von 11 grün. Der GitHub-Release-Eintrag steht in `release/ankuendigung.md`.
- Phase B, Schritt 3 (05.12.2026): `VYBZ_E2E=1 VYBZ_REMOTE=1 node --test tests/e2e/abnahme.test.mjs` gegen das öffentliche Repo grün (1 von 1, 93 s, Abo-Login). Vorher lag ein verwaister Plugin-Cache `cache/dailyvybz` aus der VHS-Aufnahme in der echten Konfiguration; er wurde verschoben, sonst überspringt sich der Test.
- Banner A statt C (D37), nach Bestätigung des Inhabers auf `main` gepusht.
- Phase B, Schritt 4 (05.12.2026): Die Prüfung im Claude-Plugin-Portal lehnte 1.0.0 ab (Code-Dateien unter `templates/tests/`, Schlüssel `background` des Prüfers; D38). Der Inhaber wählte „1.0.1 vorbereiten“. Lokal fertig, noch nicht committet: Testvorlagen als Markdown je Stack, `vybz-start` schreibt die Dateien daraus, `background` entfernt, Version 1.0.1, CHANGELOG `[1.0.1]`, Release-Notiz `release/notes-1.0.1.md`. Geprüft: 101 Strukturtests grün, Release-Test lokal grün (8, 3 Remote übersprungen), die drei `claude plugin validate`-Befehle mit Exit 0. Push, Tag und Release 1.0.1 brauchen das Ja des Inhabers.

## Nächste Schritte

1. 1.0.1 veröffentlichen (Push, Tag, Release, je mit Ja), dann im Portal neu prüfen und ins Anthropic-Plugin-Verzeichnis einreichen (GitHub-Verbindung und Absenden durch den Inhaber).
2. Weitere Listen und Ankündigung je mit Ja des Inhabers; awesome-claude-code frühestens 18.12.2026 ab 08:00 durch den Inhaber.
3. Hinweise aus der Abnahme von Stufe 2 für später: Tests prüfen das GIF nur über das Aufnahmeskript, die Issue-Formulare ohne YAML-Parser und die Vorher/Nachher-Zahlen gar nicht.

## Offene Fragen

- `reviewer_model` in `settings` hält das Prüfermodell nur fest. Der Prüfer läuft fest auf Sonnet (Frontmatter von `agents/verifier.md`). Ob der Wert später wirklich umschaltbar wird, ist offen für Stufe 2 oder später.

## Verlauf

| Datum | Was |
|---|---|
| 03.12.2026 | Grill-Me Runde 1 abgeschlossen, Projektdateien angelegt, Faktenprüfung zu Plugin-Format und Listenregeln, privates Repo angelegt. |
| 03.12.2026 | SPEC als Seite zur Freigabe vorgelegt. SPEC mit D11–D29 und GO für Stufe 1 erteilt, Stufe 1 geplant, Projektdateien neutral formuliert. |
| 03.12.2026 | Grundlage: Sperrliste als Hash (D30), Testumgebung (D31), Testhilfen. |
| 03.12.2026 | Bau mit vier parallelen Agenten. Strukturprüfung grün, Testumgebung über das Abo-Login entschieden. |
| 04.12.2026 | Ende-zu-Ende-Läufe grün, Beispiel erzeugt. Erste unabhängige Abnahme: 12 von 15, nachgebessert (Go-Fall, Projekt ohne Git, Fußzeile aus, D32). |
| 04.12.2026 | D12 geändert: nur volle Befehlsform. Beispiel neu erzeugt, 16 von 16 Ende-zu-Ende-Tests grün, Nachprüfung 15 von 15. Stufe 1 abgenommen. |
| 04.12.2026 | GO für Stufe 2. Frische Git-Historie angelegt (D33), alte Historie lokal gesichert. |
| 04.12.2026 | Stufe 2: Designwahl Banner C, Icon A, Animation C, dazu echte VHS-Aufnahme (D34). 98 Strukturtests grün, unabhängige Abnahme 3 von 3, Version 0.2.0. |
| 05.12.2026 | GO für Stufe 3 mit Vorgabe Abo statt API (D35), Stufe-3-Plan freigegeben (D36). Budgetgrenze mit Abo-Login getestet, alte Commits bei GitHub gefunden. Vorbereitung: README-Abo-Satz, SECURITY.md, Release-Notiz, Protokolle, Release-Tests. 100 Strukturtests grün. |
| 05.12.2026 | Phase B mit Ja des Inhabers je Schritt: Repo neu angelegt, alte Commits weg, altes Repo gelöscht. Release 1.0.0: Tag, Repo öffentlich, private Sicherheitsmeldungen, GitHub-Release. Remote-Release-Test 11 von 11 grün. |
