# SPEC – {{project}}

> Stand: {{date}}

## Ziel

{{goal}}

## Zielgruppe

{{audience}}

## Umfang

### Stufe 1

{{scope}}

### Technik und Tests

- Technik: {{stack}}
- Testbefehl: `{{test_command}}`

### Daten und Sicherheit

{{data_and_security}}

## Nicht-Ziele

{{non_goals}}

## Abnahmekriterien

Eine Stufe ist abgenommen, wenn jede ihrer Funktionen in `FEATURES.json` auf `"passes": true` steht, bestätigt durch ihren Test und den unabhängigen Prüfer.

{{acceptance_criteria}}

## Budget

- Grenze: {{budget}}
- Bremse je Lauf von `/vybz-langlauf:vybz-next`, einstellbar unter `settings` in `FEATURES.json`: `features_per_run` (Standard 1), `max_attempts` (Standard 3). Der Prüfer läuft fest auf Sonnet (`reviewer_model` hält das nur fest).
- Einen festen Kostendeckel gibt es nur bei Läufen ohne Fenster, zum Beispiel `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3`.
