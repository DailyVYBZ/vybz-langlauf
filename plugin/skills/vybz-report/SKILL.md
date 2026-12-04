---
description: Show the vybz-langlauf status of this project from FEATURES.json, PROGRESS.md, DECISIONS.md and git. Stage, passed and open features, attempts, recent commits, open assumptions and the next step. Read-only, use it whenever someone asks how far the project is.
argument-hint: "[--no-footer]"
---

# vybz-report

Arguments given: `$ARGUMENTS` (may be empty).

This command only reads. Never create, change or delete a file and never commit. Use Read, Glob and Grep. Use Bash only for the read-only git command below.

## Read

- FEATURES.json. If it is missing or not valid JSON, say that this is not a vybz-langlauf project yet and name `/vybz-langlauf:vybz-start` as the next step. Stop.
- PROGRESS.md and DECISIONS.md, if present.
- `git log -5 --format="%h %s"`. If this fails (no repository or no git), report "no commits" instead.

Language: `language` in FEATURES.json (`de` or `en`, otherwise English). Write the whole report in that language.

## Count

Count only from FEATURES.json, never estimate:

- N = `current_stage`; last stage = the largest `stage` of all features.
- Stage N: passed = features with `stage` N and `passes` true; total = all features with `stage` N.
- All stages: passed and total over all features.
- Open = features of stage N whose `passes` is not true, in file order.
- Stopped = open features with `attempts` equal to or greater than `settings.max_attempts` (default 3).

## Report

Short, without filler, in this order. Write counts as `<passed>/<total>`.

1. Stage: N of the last stage.
2. Features: stage N `<passed>/<total>` passed, all stages `<passed>/<total>`.
3. Open: each open feature of stage N as `<id> <title>`, or "none".
4. Attempts: each feature with `attempts` above 0 that has not passed, as `<id> <attempts>/<max_attempts>`, marked STOP (en) or STOPP (de) when stopped; or "none".
5. Recent commits: the lines from `git log`.
6. Open assumptions: each heading line that starts with `### A` and a number (`### A<n> <title>`) under Assumptions (German: Annahmen) in DECISIONS.md, with its title; or "none". Count only these heading lines, not words like "Assumption:" in the text. Approved assumptions have been moved to Decisions as `### D<n>` and do not count.
7. Next step, the first that applies:
   - a stopped feature: resolve it (see its STOP or STOPP line in PROGRESS.md), set `attempts` back to 0, then `/vybz-langlauf:vybz-next`
   - all features of stage N passed: `/vybz-langlauf:vybz-next --go` (opens stage N+1)
   - otherwise: `/vybz-langlauf:vybz-next` builds the first open feature, named with `<id> <title>`

## Footer

End with this line as the very last line, as plain text without formatting:

- en: made with vybz-langlauf · dailyvybz.com
- de: erstellt mit vybz-langlauf · dailyvybz.com

Leave the footer out when `settings.report_footer` is false or the arguments contain `--no-footer`.
