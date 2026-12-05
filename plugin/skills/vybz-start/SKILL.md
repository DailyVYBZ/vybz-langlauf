---
description: Set up a project for long autonomous runs. A short interview (Grill-Me), then SPEC.md, FEATURES.json with a test per feature, PROGRESS.md, DECISIONS.md, a test scaffold and a marked CLAUDE.md section, in German or English. Never overwrites existing files.
argument-hint: "[project idea] [--lang de|en] [--yes]"
disable-model-invocation: true
---

# vybz-start

Turn a project idea, or an existing project, into a project that `/vybz-langlauf:vybz-next` can build feature by feature: a clear spec, a feature list in which every feature has an acceptance criterion and a test command, progress notes, decisions, a test scaffold and a short section in CLAUDE.md.

Input: $ARGUMENTS

## Ground rules

- Never overwrite, rename, move, reformat or delete a file that already exists. Create only files that are missing. The single change to an existing file is appending the marked section to CLAUDE.md (step 7).
- Work with the Read, Write, Edit and Glob tools. Use Bash only for `git` commands. Install nothing (no `npm install`, no `pip install`).
- Never use Bash to list folders or to read files, not even once and not as a first look around: explore folders with the Glob tool and read files with the Read tool. Shell listings differ between Windows, macOS and Linux and are not allowed here.
- Never push. Do not add or change remotes. Never run `git add -A`, `git add .` or `git commit -a`.
- Commits carry no tool attribution: no `Co-Authored-By` line, no "Generated with" line, no other trailer.
- Write every project file in the project language (step 3). File names and JSON keys stay in English.

## Step 1 – Read the input and decide the mode

Split the input into flags and the idea:

- `--lang de` or `--lang en` fixes the project language. Any other value: ignore the flag and decide as in step 3.
- `--yes` means: no questions (see below).
- Everything else is the project idea. It may be one sentence, a finished description, or empty; when it is empty, the existing project is the idea.

Decide the mode now:

- **Without dialog** when `--yes` is set, or when nobody can answer: a headless run (for example `claude -p`, a script, a scheduled job), the AskUserQuestion tool is not available to you, or the user asked you not to ask. In such a run a question ends the run without any files.
- **With dialog** in every other case.

## Step 2 – Read what exists

Before asking anything, learn what the project already says. Look at the project root with Glob and skip `.git`, `node_modules`, virtual environments and build output. Read, where present:

- README files and docs
- package and build files: `package.json`, `pyproject.toml`, `requirements*.txt`, `setup.cfg`, `Cargo.toml`, `go.mod`, `pom.xml`, `build.gradle`, `*.csproj`, `Gemfile`, `composer.json`
- test folders and test configuration (`vitest.config.*`, `jest.config.*`, `pytest.ini`, `conftest.py`, `playwright.config.*`)
- a few central source files
- `CLAUDE.md`, and an existing `SPEC.md`, `FEATURES.json`, `PROGRESS.md` or `DECISIONS.md`
- the history: `git log --oneline -20` (skip it when the folder is not a Git repository)

When `SPEC.md`, `FEATURES.json`, `PROGRESS.md` and `DECISIONS.md` all exist and CLAUDE.md already contains `<!-- vybz-langlauf:start -->`, the project is set up. Change nothing, make no commit, say so in two lines, point to `/vybz-langlauf:vybz-next` and stop.

When the folder is empty and the input holds no idea: with dialog, ask for the idea in one line; without dialog, stop and say that an idea is needed.

## Step 3 – Decide the language

The project language is `de` or `en`, in this order:

1. `--lang`
2. the language of the idea in the input
3. the language of the README
4. otherwise `en`

Use it for all project files, for your questions and for your final reply. The templates are in `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/`, with `<lang>` being `de` or `en`.

## Step 4 – Choose the test stack

The first rule that matches wins:

1. Vitest is already there (in `dependencies` or `devDependencies` of `package.json`, or a `vitest.config.*`): stack `vitest`, test command `npx vitest run`.
2. Another test runner that is not in this list is already set up (for example Jest or Mocha): keep it, no scaffold, use the project's own test command (for example `npm test`).
3. A Python project or a Python idea: stack `pytest`, test command `python -m pytest`.
4. A JavaScript or TypeScript project, or a Node idea: stack `node-test` (the built-in `node:test`, no dependencies), test command `node --test`.
5. Another language: no scaffold, use its usual test command (for example `cargo test` or `go test ./...`).
6. Nothing follows from idea or project: recommend Node with `node:test`, as a question or an assumption (step 5).

Playwright only when the user explicitly asks for browser tests; then add stack `playwright` on top. Never choose it on your own.

## Step 5 – Grill-Me: close the gaps

The interview has one aim: a spec complete enough to build from, and a feature list that can be tested. Fill these eight fields:

1. Goal: what the project achieves, and why
2. Audience: who uses it
3. Stage 1 scope: the smallest core that is already useful
4. Non-goals: what is left out on purpose
5. Acceptance criteria: when stage 1 counts as done
6. Technology and tests: language, runtime, test framework, test command (step 4)
7. Data and security: which data the project touches, secrets, privacy
8. Budget: limits for autonomous runs (features per run, attempts per feature, reviewer model, money or time)

German names of the fields: Ziel, Zielgruppe, Umfang Stufe 1, Nicht-Ziele, Abnahmekriterien, Technik und Tests, Daten und Sicherheit, Budget.

Fill every field you can from the input and from step 2. A field counts as filled only when a source states it clearly; never ask what the project already answers. For every remaining gap, prepare one question, your own recommended answer, and one sentence of reason.

Draft the feature list at the same time: small features, each doable in a single `/vybz-langlauf:vybz-next` run, each with an acceptance criterion a test can check and a test command. Stage 1 usually has 3 to 8 features. A feature without a checkable criterion or without a test command is a gap as well.

**With dialog**

- Ask in rounds. A round is one message with at most 10 questions, numbered, the most important first. Do not use the AskUserQuestion tool for a round; it holds too few questions.
- Each question shows the question, then `Recommendation:` with a concrete answer and `Reason:` with one sentence (German: `Empfehlung:`, `Grund:`).
- Close the round with one line: answer by number, or reply "all as recommended" (German: „alles wie empfohlen“) to accept every recommendation.
- Wait for the reply. Answers are the user's decisions, and so are accepted recommendations. A question the reply leaves out keeps its recommendation as an assumption.
- Start another round only for gaps that are still open or that the answers opened. Stop as soon as all eight fields are filled and every feature has a checkable acceptance criterion and a test command. Never ask for the sake of asking; zero rounds is fine when nothing is missing.

**Without dialog**

- Ask nothing. Take your recommendations as the answers.
- Record each one as an assumption in DECISIONS.md, open for approval (German: offen zur Freigabe). There is only one round, so write at most 10 assumptions: keep the 10 most important gaps and settle smaller details with plain defaults in the files.
- Format, under the assumptions section of DECISIONS.md, numbered on from the highest `A<n>` in the file:

```
### A1 <short title>
Assumption: <what the project files now assume>
Recommendation: <the recommended answer; the main alternative in a few words>
Reason: <one sentence>
```

German: `### A1 <Titel>` with the lines `Annahme:`, `Empfehlung:`, `Grund:`.

## Step 6 – Write the project files

For each of the four files in the project root:

- **It exists:** leave it exactly as it is, byte for byte, and use its content as a source. Do this even when it follows another format; mention that in the final reply.
- **It is missing:** Read its template, replace every `{{…}}` placeholder with real content, keep the headings and their order, and Write the file. No `{{` may remain.

Placeholders: `{{project}}` (name from the package file, else the folder name), `{{date}}` (today, YYYY-MM-DD), `{{goal}}`, `{{audience}}`, `{{scope}}`, `{{stack}}`, `{{test_command}}`, `{{data_and_security}}`, `{{non_goals}}`, `{{acceptance_criteria}}`, `{{budget}}`, `{{feature_count}}` (number of stage 1 features), `{{open_questions}}`.

The templates:

- `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/SPEC.md`: the fields from step 5. Budget holds the user's limit; without one, write that the brakes in `settings` apply and that runs without a window get `--max-turns` and `--max-budget-usd`.
- `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/FEATURES.json`:
  - `project` and `test_command` (the whole-suite command from step 4); `language` and `current_stage` 1 come with the template
  - `settings`: keep the template values (`features_per_run` 1, `max_attempts` 3, `reviewer_model` "sonnet", `report_footer` true) unless the user chose other limits
  - `features`: one object per feature, ids `F-01`, `F-02` and so on, in build order: `{"id": "F-01", "stage": 1, "title": "…", "acceptance": "…", "test": "…", "passes": false, "attempts": 0, "verified_by": null}`
  - `stage` is a number from 1. Stage 1 holds the core; later stages are optional and may stay rough.
  - `acceptance` is observable and checkable, in the project language.
  - `test` is a command, and exit code 0 means passed. It runs only this feature's test, for example `node --test test/f-01.test.mjs`, `npx vitest run test/f-01.test.js` or `python -m pytest tests/test_f_01.py`. The test file usually does not exist yet: `/vybz-langlauf:vybz-next` writes it together with the feature, and until then the command fails, which is correct.
  - The result must be valid JSON.
- `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/PROGRESS.md`: `{{open_questions}}` lists the open assumptions by number and anything the user has to do (for example install pytest); write "none" (German: „keine“) when there is nothing. For headless runs, name `/vybz-langlauf:vybz-next` next to `/vybz-langlauf:vybz-next`.
- `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/DECISIONS.md`: the user's answers as `### D<n>` entries in the template's format, assumptions as `### A<n>` (step 5).

When DECISIONS.md already exists, it stays untouched as well: list the assumptions in the final reply and, if you create PROGRESS.md, under its open questions.

Then the test scaffold for the stack from step 4: `${CLAUDE_PLUGIN_ROOT}/templates/tests/<stack>.md` with `<stack>` being `node-test`, `vitest`, `pytest` or `playwright`. Add it only when the project has no tests yet (Playwright: when asked for). Read the file. Each `## ` heading in it is a file path relative to the project root, and the fenced code block under that heading is the file's exact content without the fence lines. Write each such file to its path below the project root, only where no file exists. Do not change package files for it. When the runner is not installed, add a line to the open questions instead of installing it.

## Step 7 – Append the CLAUDE.md section

Read `${CLAUDE_PLUGIN_ROOT}/templates/<lang>/claude-section.md`. It starts with `<!-- vybz-langlauf:start -->` and ends with `<!-- vybz-langlauf:end -->`.

- No CLAUDE.md in the project root: Write a new CLAUDE.md that holds only this section.
- CLAUDE.md already contains `<!-- vybz-langlauf:start -->`: change nothing.
- Otherwise append the section at the end with the Edit tool, never with Write. As `old_string` take the last non-empty line of the file (with the lines above it when it is not unique), as `new_string` the same text, then an empty line, then the section. The Edit tool keeps the file's line endings, so every existing byte stays as it was, including Windows line endings (CRLF), and the section appears exactly once.

## Step 8 – Commit the setup

1. Run `git rev-parse --is-inside-work-tree`. When the folder is not a repository, run `git init`. When Git is not available at all, skip the commit, note that in the log of PROGRESS.md if you created it, and go to step 9.
2. Stage exactly the files this run created or changed, by name: `git add -- <file> <file> …`.
3. Commit only these paths: `git commit -m "chore: add project plan files" -- <file> <file> …`. Changes the user had staged before stay staged and stay out of this commit.
4. Exactly one commit with exactly the message `chore: add project plan files`: no body, no `Co-Authored-By`, no "Generated with", and no name of this plugin or of any tool. When the run created and changed nothing, make no commit.
5. Never push. When the commit fails (for example because no Git user is configured), do not change the Git configuration; report the reason and the command the user can run.

## Step 9 – Final reply

Short, in the project language:

- files created, files left untouched, and whether the CLAUDE.md section was added
- stack and test command
- without dialog: the assumptions by number and title, and that a normal message can change them
- next step: `/vybz-langlauf:vybz-next`, or headless `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3`
