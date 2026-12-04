<!-- vybz-langlauf:start -->
## Working with vybz-langlauf

- At the start of every session, read `PROGRESS.md` first, then `FEATURES.json`; `SPEC.md` and `DECISIONS.md` as needed.
- One feature per run (`settings.features_per_run`): the first open one of the current stage. Never change `test` or `acceptance`.
- Set `"passes": true` only when the test exits with 0 and the verifier `vybz-langlauf:verifier` has confirmed the feature.
- Commit only the files of that feature, never `git add -A`. Never push.
- At the end, record status and next step in `PROGRESS.md`, decisions in `DECISIONS.md`.
- A new stage starts only after `/vybz-langlauf:vybz-next --go`.
<!-- vybz-langlauf:end -->
