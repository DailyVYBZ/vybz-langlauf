First public release of vybz-langlauf, a long-run starter for Claude Code.

vybz-langlauf turns a project idea into a spec and a feature list in which every feature has its own test. Claude Code then builds one feature per run, and a separate verifier that cannot edit files has to confirm it before it counts and gets a local commit.

## Install

```
claude plugin marketplace add DailyVYBZ/vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
```

Then open Claude Code in your project folder and type `/vybz-langlauf:vybz-start <your project idea>`. It works with a Claude subscription (Pro or Max), no API key needed.

## What is in 1.0.0

- `/vybz-langlauf:vybz-start` asks at most 10 questions per round and creates `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md` and a test scaffold, in German or English.
- `/vybz-langlauf:vybz-next` builds one feature per run, with three attempts by default, and commits locally after a PASS from the verifier. It never pushes and halts at the end of each stage until you give your GO.
- `/vybz-langlauf:vybz-report` shows where the project stands and changes nothing.
- The verifier runs on Sonnet without file-editing tools. Its verdict counts only if it changed nothing.
- Test scaffolds for node:test, Vitest, pytest and Playwright.
- Example project `examples/wordcount-cli`, built with the plugin.

See the [README](https://github.com/DailyVYBZ/vybz-langlauf#readme) for headless runs and the cost brake, and the [CHANGELOG](https://github.com/DailyVYBZ/vybz-langlauf/blob/main/CHANGELOG.md) for all changes.

Bug reports and ideas: [GitHub issues](https://github.com/DailyVYBZ/vybz-langlauf/issues/new/choose). MIT license, by [DailyVYBZ](https://dailyvybz.com).
