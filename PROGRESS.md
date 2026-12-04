# PROGRESS – vybz-langlauf

## Stand (04.12.2026)

- Stufe: **2 (Auftritt) abgenommen**. S2-01 bis S2-03 stehen auf `"passes": true`, bestätigt von einem unabhängigen Prüf-Agenten (3 von 3). Version 0.2.0. Stufe 1 ist seit 04.12.2026 abgenommen (15 von 15). **Stufe 3 wartet auf das GO des Inhabers.**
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

## Nächste Schritte

1. GO des Inhabers für Stufe 3 abwarten, dann Stufe 3 im Plan-Modus planen.
2. Vor dem Öffentlichschalten (S3-01): prüfen, dass alle Commits die noreply-Adresse tragen, und alte Commits bei GitHub entfernen lassen (D33). Private Sicherheitsmeldungen im Repo einschalten, damit „Report a vulnerability“ in CONTRIBUTING funktioniert.
3. Hinweise aus der Abnahme von Stufe 2 für später: Tests prüfen das GIF nur über das Aufnahmeskript, die Issue-Formulare ohne YAML-Parser und die Vorher/Nachher-Zahlen gar nicht; CHANGELOG-Einträge bekommen ihr Datum erst mit der Veröffentlichung.

## Offene Fragen

- Alte Commits bleiben bei GitHub über ihre Kennung abrufbar, bis GitHub aufräumt. Vor dem Öffentlichschalten: GitHub-Support um Entfernung bitten oder Repo neu anlegen (D33).
- `reviewer_model` in `settings` hält das Prüfermodell nur fest. Der Prüfer läuft fest auf Sonnet (Frontmatter von `agents/verifier.md`). Ob der Wert später wirklich umschaltbar wird, ist offen für Stufe 2 oder später.
- Plugin-Icon: Es wird nur beim allerersten Speichern oder Einreichen im Verzeichnis übernommen. `plugin.json` verweist nicht darauf; ob das Verzeichnis `.claude-plugin/icon.png` von selbst übernimmt, ist beim Einreichen (S3-02) zu prüfen.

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
