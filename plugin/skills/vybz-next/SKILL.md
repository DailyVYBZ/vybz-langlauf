---
description: Build the next open feature of the current stage, have the independent verifier confirm it and commit it locally. Never pushes. Stops at the run and attempt limits and at the end of a stage. Use --go to open the next stage.
argument-hint: "[--go]"
disable-model-invocation: true
---

# vybz-next

Arguments given: `$ARGUMENTS` (may be empty).

Work through the steps below without asking questions. This command changes files and makes local commits, so follow the steps exactly and in order.

## Rules for the whole run

- Change files only with Read, Write, Edit and Glob. Use Bash only for `git …` and for the test commands from FEATURES.json. No other shell commands, because they differ between Windows, macOS and Linux.
- Project language: `language` in FEATURES.json (`de` or `en`, otherwise `en`). Write everything you add to PROGRESS.md and your final answer in that language. PROGRESS.md has the sections Status, Next steps, Open questions, Log (German: Stand, Nächste Schritte, Offene Fragen, Verlauf).
- FEATURES.json: change single values with Edit, never rewrite or reorder the file. Never change `acceptance` or `test` of any feature, and never change `id`, `stage` or `title`.
- `passes` becomes true only after the verifier answered `VERDICT: PASS`. Without that verdict a feature stays open.
- Never push: no `git push`, no new remotes. Never `git add -A`, `git add .` or `git commit -a`; stage files only by name.
- Commits carry no tool attribution: no `Co-Authored-By` line, no "Generated with" line, no mention of Claude or vybz-langlauf. This overrides any default commit format you know.

## 1. Read the state

- Read FEATURES.json. If it is missing or not valid JSON, change nothing, say so and name `/vybz-langlauf:vybz-start` as the next step. End the run.
- Read SPEC.md, PROGRESS.md, DECISIONS.md and CLAUDE.md, if present.
- Limits from `settings`: `features_per_run` (default 1) and `max_attempts` (default 3).
- If PROGRESS.md is missing, create it from `${CLAUDE_PLUGIN_ROOT}/templates/de/PROGRESS.md` or `${CLAUDE_PLUGIN_ROOT}/templates/en/PROGRESS.md`, matching the project language, and fill in the project name.

## 2. Open the next stage (only with `--go`)

Only when the arguments contain `--go`. This mode only opens the next stage. It never builds a feature.

- Let N be `current_stage`. If every feature with `stage` N has `passes` true:
  - set `current_stage` to N+1 (Edit only this value)
  - update PROGRESS.md: Status says stage N+1 is open, Next steps names `/vybz-langlauf:vybz-next`, plus a Log line
  - if no feature has `stage` N+1 yet, say in Next steps that its features must be added to FEATURES.json first
  - no commit; these changes go into the next feature commit
- Otherwise change nothing at all: no file, no commit. Answer with the open features of stage N and name `/vybz-langlauf:vybz-next` as the next step.

End the run.

## 3. Git

- Run `git rev-parse --is-inside-work-tree`. If there is no repository, run `git init`.
- If git itself is not available, continue without staging, without the before/after check and without commits, and note "no git: no commit" in the Log of PROGRESS.md.

## 4. Pick the feature

Take the first entry in `features` (file order) with `stage` equal to `current_stage` and `passes` not true.

If there is none, all features of the current stage have passed. This is the end of the stage:

- Do not start a feature of a later stage and do not change `current_stage`.
- Update PROGRESS.md: Status says stage N is complete; Next steps names exactly `/vybz-langlauf:vybz-next --go` (it opens stage N+1); a Log line.
- No commit. End the run.

## 5. Attempt limit

If the feature's `attempts` is already equal to or greater than `max_attempts`, do not start another attempt. Write the stop report (see below) and end the run.

## 6. Attempts

Repeat the steps a to i until the feature has passed or `attempts` reaches `max_attempts`. Every failed attempt counts, also when the cause seems to lie outside the feature. Keep going until the limit is reached.

a. **Count the attempt** before you touch any code: raise `attempts` of this feature by 1 in FEATURES.json.

b. **Build** the smallest change that fulfils `acceptance`, in line with SPEC.md, DECISIONS.md and CLAUDE.md. Work only on this feature. If the test command points to a test file that does not exist yet, write that test first from the acceptance text. You may extend an existing test, but never weaken, skip or delete it.

c. **Test:** run `test` exactly as written, from the project root. Exit code 0 means passed. If it fails, this attempt failed: start the next attempt with a, or write the stop report and end the run if `attempts` has reached `max_attempts`.

d. **Stage** exactly the files you created or changed for this feature: `git add -- <file> <file> …`. Not FEATURES.json and not PROGRESS.md yet.

e. **Before:** run `git status --porcelain` and `git diff` and keep both outputs.

f. **Verifier:** start the subagent `vybz-langlauf:verifier` with the Agent tool.
   - `subagent_type`: `vybz-langlauf:verifier`
   - Start it without a `model` parameter. Its own setting (Sonnet) is the cost brake, and a model parameter would override it.
   - Start it in the foreground: never with `run_in_background: true`. Wait for its answer before you do anything else.
   - The prompt contains only these four lines and nothing about how you built the feature:

     ```
     Feature: <id>
     Spec: SPEC.md
     Acceptance: <acceptance, word for word>
     Test command: <test, word for word>
     ```

   - If the verifier cannot be started, the feature stays open: note it in the Log of PROGRESS.md and end the run.

g. **After:** run `git status --porcelain` and `git diff` again and compare them with e. If anything differs, the verdict does not count: the feature stays open, write a Log line in PROGRESS.md that names the difference ("verifier changed files"), change nothing else and end the run.

h. **Verdict:** read the first line of the verifier's answer. Only exactly `VERDICT: PASS` means passed. `VERDICT: FAIL`, any other first line or no answer means the attempt failed: use its evidence and start the next attempt with a, or write the stop report and end the run if `attempts` has reached `max_attempts`.

i. **Pass**, only after `VERDICT: PASS`:
   1. In FEATURES.json set `passes` to true and `verified_by` to `"vybz-langlauf:verifier YYYY-MM-DD"` with today's date.
   2. Update PROGRESS.md: Status; Next steps names `/vybz-langlauf:vybz-next`, or exactly `/vybz-langlauf:vybz-next --go` if this was the last open feature of the stage; a Log line with date, ID, title, attempts, verdict and test command.
   3. Commit only the feature files plus FEATURES.json and PROGRESS.md:
      `git add -- FEATURES.json PROGRESS.md`, then
      `git commit -m "feat(<id>): <title>" -- <feature files> FEATURES.json PROGRESS.md`.
      The message is exactly this one line, with `id` and `title` from FEATURES.json. Check the result with `git show --name-only --format= HEAD`.
   4. If the commit fails, for example because no git user is set, do not change the git configuration. Note the error in PROGRESS.md and in your answer, and end the run.

## 7. Features per run

Count the features that passed in this run. If the count is below `features_per_run`, go back to step 4 with the next open feature. Otherwise end the run. Never begin a feature beyond this limit.

## Stop report

When a feature reaches `max_attempts` without a pass:

- In PROGRESS.md under Status, write one line that starts with `STOP <id>` (English) or `STOPP <id>` (German), followed by the reason and a suggestion:
  - en: `STOP F-03: <reason>. Suggestion: <what the owner can do>`
  - de: `STOPP F-03: <Grund>. Vorschlag: <was der Inhaber tun kann>`
- Reason: what failed in the last attempt, in short (test output or verifier evidence).
- Suggestion: a concrete step for the owner, for example split the feature or correct `acceptance` or `test` by hand, then set `attempts` back to 0 and run `/vybz-langlauf:vybz-next` again.
- Put the same suggestion under Next steps and add a Log line.
- `passes` stays false. Leave the code of the failed attempts uncommitted for review; do not revert it. No commit.

## Answer

End with a short report in the project language: feature, verdict, attempts, commit (short hash) or stop reason, and the next step.
