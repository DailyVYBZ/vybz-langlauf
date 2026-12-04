<!-- vybz-langlauf:start -->
## Arbeitsweise mit vybz-langlauf

- Zu Beginn jeder Sitzung zuerst `PROGRESS.md` lesen, dann `FEATURES.json`; `SPEC.md` und `DECISIONS.md` bei Bedarf.
- Eine Funktion je Lauf (`settings.features_per_run`): die erste offene der aktuellen Stufe. `test` und `acceptance` nie ändern.
- `"passes": true` nur setzen, wenn der Test mit Exit 0 endet und der Prüfer `vybz-langlauf:verifier` die Funktion bestätigt hat.
- Nur die Dateien der Funktion committen, nie `git add -A`. Nie pushen.
- Am Ende Stand und nächsten Schritt in `PROGRESS.md` festhalten, Entscheidungen in `DECISIONS.md`.
- Eine neue Stufe beginnt erst nach `/vybz-langlauf:vybz-next --go`.
<!-- vybz-langlauf:end -->
