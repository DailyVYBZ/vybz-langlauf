<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg">
  <img alt="vybz-langlauf: long-run starter for Claude Code" src="assets/banner-light.svg" width="100%">
</picture>

# vybz-langlauf

**long-run starter for Claude Code** · [Deutsche Fassung](README.de.md)

vybz-langlauf turns a project idea into a spec and a feature list in which every feature has its own test. Claude Code then builds one feature per run, and a separate verifier that cannot edit files has to confirm it before it counts and gets a local commit. Fixed limits per run, a stop after three failed attempts and a halt at the end of each stage keep long runs traceable and their cost bounded.

## Quick start

In your terminal:

```
claude plugin marketplace add DailyVYBZ/vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
```

Then open Claude Code in your project folder and type:

```
/vybz-langlauf:vybz-start <your project idea>
```

After the setup, `/vybz-langlauf:vybz-next` builds the next feature and `/vybz-langlauf:vybz-report` shows where the project stands. Claude Code names plugin commands with the plugin as prefix, so the full form works everywhere, in the terminal, in scripts and in headless runs.

The plugin needs nothing besides Claude Code. It works with a Claude subscription (Pro or Max), no API key needed. Your project needs whatever its tests run on, such as Node.js or Python. Git is recommended: in a folder that is not a Git repository yet, vybz-langlauf runs `git init`; without Git installed it keeps working but makes no commits.

![Animation: the three setup commands and one /vybz-langlauf:vybz-next run](assets/demo.gif)

## The three commands

| Command | What it does |
|---|---|
| `/vybz-langlauf:vybz-start <idea> [--lang de\|en] [--yes]` | Asks a few questions, then creates `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, a test scaffold and a marked section in `CLAUDE.md`. Never overwrites an existing file. |
| `/vybz-langlauf:vybz-next [--go]` | Builds the first open feature of the current stage, runs its test, asks the verifier and commits locally after a PASS. Never pushes. `--go` opens the next stage once every feature of the current one has passed. |
| `/vybz-langlauf:vybz-report [--no-footer]` | Shows the stage, passed and open features, attempts, recent commits, open assumptions and the next step. Changes nothing. |

What `/vybz-langlauf:vybz-start` does in detail:

- In an existing project it reads first (README, package files, tests, git history) and asks only about what it cannot find there. At most 10 questions per round, each with a recommendation and a one-line reason. "All as recommended" is a valid answer.
- With `--yes`, or in a headless run, it takes its own recommendations and records them in `DECISIONS.md` as assumptions open for your approval.
- Test scaffolds: `node:test` for JavaScript and TypeScript (Vitest if the project already uses it, Playwright only on request), pytest for Python. For other languages, the test command goes into `FEATURES.json`.
- `CLAUDE.md` only gets a section between `<!-- vybz-langlauf:start -->` and `<!-- vybz-langlauf:end -->`. A second run adds nothing.
- Templates exist in English and German. An English idea gives English files, a German idea German ones; `--lang en` or `--lang de` overrides this.

The same setup and one run as a real terminal recording, headless, with the waiting time cut out. The output of the runs goes to log files; the recording shows their results. [`assets/demo-terminal.tape`](assets/demo-terminal.tape) is the script that recorded it.

![Terminal recording: the three setup commands and one headless /vybz-langlauf:vybz-next run](assets/demo-terminal.gif)

## Before and after: `examples/wordcount-cli`

The idea in [`before/IDEA.md`](examples/wordcount-cli/before/IDEA.md), one paragraph without code:

> A small Node.js command-line tool without dependencies that counts lines, words and characters, like `wc`.

The result in [`after/`](examples/wordcount-cli/after), created with the plugin:

| | Before | After |
|---|---|---|
| Files | `IDEA.md` | `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, `CLAUDE.md`, `bin/wordcount.js`, 6 test files |
| Features | none | 5, each confirmed by the verifier on the first attempt |
| Tests | none | 21, all passing with `node --test` |
| Dependencies | none | none |
| Git | none | 6 local commits, nothing pushed |

The commits, newest first:

```
feat(F-05): Clear error for a missing file
feat(F-04): Options -l, -w and -c
feat(F-03): Read standard input
feat(F-02): Several files with a total line
feat(F-01): Count a single file
chore: add project plan files
```

One entry from `FEATURES.json`. A feature counts as done only when `passes` is `true` and the verifier has signed it:

```json
{
  "id": "F-01",
  "stage": 1,
  "title": "Count a single file",
  "acceptance": "`node bin/wordcount.js <file>` prints exactly one line `<lines> <words> <characters> <file>` and exits with 0. Lines are newline characters, words are whitespace-separated runs, characters are Unicode code points: a file containing `héllo  world\\nbye\\n` gives `2 3 17 <file>`, an empty file gives `0 0 0 <file>`.",
  "test": "node --test test/f-01.test.mjs",
  "passes": true,
  "attempts": 1,
  "verified_by": "vybz-langlauf:verifier 2026-12-04"
}
```

Measured in one run on 2026-12-04: one `/vybz-langlauf:vybz-start --yes` and five `/vybz-langlauf:vybz-next`, all headless with `--model sonnet`, `--max-turns` and `--max-budget-usd`. Claude Code estimated USD 1.97 for all six runs together; they used a subscription login, so the plan's usage limits covered them. Take these numbers as one data point, not a promise. Your project, your model and your settings change them.

## Headless runs

Scripts and runs without the interactive window use the full command name:

```
claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3
```

- `-p` runs Claude Code without the interactive window and prints the result.
- `--max-turns 40` limits the number of agentic turns.
- `--max-budget-usd 3` stops the run once Claude Code's cost estimate reaches 3 US dollars.

Both limits work only in this print mode. The budget cap also stops runs on a subscription login: there the run counts against your plan's usage limits and is billed only if you turned on extra usage. With an API key the estimate can differ from your bill. Either way a run can go slightly past the cap, so leave some headroom.

A headless run cannot ask you for permission, and calls that would need it are denied. Unless your settings already allow file edits, git and your test command, add the permissions on the command line. The plugin's own end-to-end tests use these:

```
claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3 --permission-mode dontAsk --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)"
```

Replace `Bash(node *)` with your own test command, for example `Bash(pytest *)`. The setup works headless too:

```
claude -p "/vybz-langlauf:vybz-start A small Node.js CLI that counts lines, words and characters --yes" --max-turns 40 --max-budget-usd 3 --permission-mode dontAsk --allowedTools "Read,Write,Edit,Glob,Grep,Agent,Bash(git *),Bash(node *)"
```

To build more than one feature per run, raise `settings.features_per_run` in `FEATURES.json`.

## Cost brake

vybz-langlauf runs on the login Claude Code already uses. With a Claude subscription (Pro or Max) you need no API key, and each run counts against your plan's usage limits. It costs extra only if you turned on extra usage for your plan.

Claude Code's `--max-budget-usd` works only in headless runs. In an interactive session, vybz-langlauf limits the work per run instead:

- **One feature per run.** `/vybz-langlauf:vybz-next` builds one feature and stops. Change it with `settings.features_per_run` (default 1).
- **Three attempts per feature.** After the third failed attempt the feature stays open, and `PROGRESS.md` gets a stop report with the reason and a suggestion. Change it with `settings.max_attempts` (default 3).
- **Halt at the end of a stage.** When every feature of a stage has passed, `/vybz-langlauf:vybz-next` asks for your GO. Only `/vybz-langlauf:vybz-next --go` opens the next stage, and only if nothing in the current stage is still open.
- **Verifier on Sonnet.** The verifier's agent file sets its model to Sonnet. `settings.reviewer_model` records this and does not switch it.
- **Budget in the spec.** `SPEC.md` has a Budget field where you write down your own limit.

For a hard cap per run, use the headless form with `--max-budget-usd` shown above.

## Independent verifier

The verifier is a separate subagent, `vybz-langlauf:verifier`.

- It receives four things: the feature ID, the path of the spec, the acceptance text and the test command. It does not see how or why the feature was built.
- It may use Read, Grep, Glob and Bash. Bash is there so it can run the test itself. Write, Edit and NotebookEdit are blocked.
- It runs the test, checks every point of the acceptance text against the code and answers `VERDICT: PASS` or `VERDICT: FAIL`, followed by evidence: command, exit code, files and lines.
- `/vybz-langlauf:vybz-next` compares `git status` and `git diff` before and after the check. If the verifier changed anything, its verdict does not count and the feature stays open.
- Only after a PASS does `/vybz-langlauf:vybz-next` set `passes` to `true`, fill in `verified_by`, update `PROGRESS.md` and commit exactly the files of that feature. It never runs `git add -A` and never pushes.

The plugin's end-to-end tests include a deliberately unfinished feature that the verifier has to reject.

## How it compares

Several good projects help coding agents plan and work for longer. vybz-langlauf is deliberately small. A rough guide:

| Project | What it is | A good fit when |
|---|---|---|
| [GitHub Spec Kit](https://github.com/github/spec-kit) | Open-source toolkit for spec-driven development with templates, extensions, presets and workflows for many coding agents. Set up through the `specify` CLI (Python 3.11+ and uv). | you want a complete, adaptable spec-driven process across agents or teams. |
| [claude-task-master](https://github.com/eyaltoledano/claude-task-master) | Task management for AI-driven development. Turns a PRD into tasks and subtasks, analyses complexity and runs as an MCP server or CLI from npm, with many model providers. | you want a detailed task list from a PRD inside your editor. |
| [superpowers](https://github.com/obra/superpowers) | A skills library and development method: brainstorming, plans, git worktrees, test-driven development, subagent-driven development and code review, for Claude Code and many other agents. | you want a full method with many skills that start on their own. |
| vybz-langlauf | Three commands. No scripts, hooks or MCP server: three skills, one agent file and templates in English and German. Every feature needs a test and a PASS from a verifier that cannot edit files, with fixed limits per run and local commits only. | you want Claude Code to work through a feature list over many sessions, with checks and limits from the first run. |

If one of these already works for you, you may not need vybz-langlauf. We have not tested it in combination with them.

## Update and remove

```
claude plugin update vybz-langlauf@dailyvybz
claude plugin uninstall vybz-langlauf@dailyvybz
```

The files vybz-langlauf created in your projects stay where they are. To remove the `CLAUDE.md` section, delete everything from `<!-- vybz-langlauf:start -->` to `<!-- vybz-langlauf:end -->`.

## Privacy

The plugin contains no code that sends data anywhere: no tracking, no telemetry. Commits get a plain message such as `feat(F-01): Count a single file`, without co-author or "generated with" lines. `/vybz-langlauf:vybz-report` ends with the line "made with vybz-langlauf · dailyvybz.com". Turn it off with `--no-footer` or with `"report_footer": false` under `settings` in `FEATURES.json`.

## Platforms

Tested on Windows with Claude Code 2.1.332. A structure test checks that the skills and templates contain no shell commands or paths tied to one platform, so macOS and Linux should work as well. Reports from those systems are welcome.

## Contributing

Bug reports, ideas and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, then [open an issue](https://github.com/DailyVYBZ/vybz-langlauf/issues/new/choose) with the form for a bug report or a feature request. Changes per version are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE), copyright DailyVYBZ. The license covers the code, the templates and the texts. The name DailyVYBZ and the DailyVYBZ logo are not covered by it.

---

vybz-langlauf is made by [DailyVYBZ](https://dailyvybz.com). *Langlauf* is German for cross-country skiing: a long distance at a steady pace.
