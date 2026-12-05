# Changelog

All notable changes to vybz-langlauf are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html). The version lives in `plugin/.claude-plugin/plugin.json`.

## [Unreleased]

## [1.0.1] - 2026-12-05

The plugin directory accepts only Markdown, text, JSON, YAML and images in a plugin from an organization that is not Verified. This release removes the code files and a frontmatter key it rejects. The behavior stays the same.

### Changed

- Test scaffolds are now Markdown files, one per stack (`templates/tests/<stack>.md`). Each `##` heading names a file path and the code block below it holds the file content. `/vybz-langlauf:vybz-start` writes the files from it as before.
- Verifier frontmatter without `background`: the directory does not accept the key, and `false` was already the default.
- README banner: the elevation profile design replaces the floodlit trail.

## [1.0.0] - 2026-12-05

Stage 3: first public release.

### Added

- SECURITY.md: report vulnerabilities privately through GitHub.
- Release notes and public logs of the list submissions and the announcement in `release/`.

### Changed

- README in English and German: the plugin works with a Claude subscription (Pro or Max) and needs no API key; `--max-budget-usd` also stops runs on a subscription login.
- README in English and German: in a folder that is not a Git repository yet, the plugin runs `git init`.
- README in English and German: the verifier is described as unable to edit files instead of read-only, because it may run Bash.

## [0.2.0] - 2026-12-04

Stage 2: presentation.

### Added

- README in English and German with banner, quick start, before and after example, headless runs, cost brake and verifier.
- Demo animation and a real terminal recording of the three commands and one headless `/vybz-langlauf:vybz-next` run, with the VHS script that recorded it.
- Plugin icon for the plugin directory.
- CONTRIBUTING, issue forms for bug reports and feature requests, and this changelog.

## [0.1.0] - 2026-12-04

First version: the core in stage 1.

### Added

- Marketplace `dailyvybz` in the repository root, plugin `vybz-langlauf` in `plugin/`.
- `/vybz-langlauf:vybz-start`: short interview with at most 10 questions per round, each with a recommendation. Creates `SPEC.md`, `FEATURES.json`, `PROGRESS.md`, `DECISIONS.md`, a test scaffold and a marked section in `CLAUDE.md`. Works in empty and existing projects and never overwrites files. Flags `--lang de|en` and `--yes`.
- `/vybz-langlauf:vybz-next`: builds one feature per run, at most three attempts per feature, commits locally after a PASS from the verifier, never pushes and halts at the end of a stage. Flag `--go` opens the next stage.
- `/vybz-langlauf:vybz-report`: read-only status with a footer that `--no-footer` or `settings.report_footer` turns off.
- Verifier `vybz-langlauf:verifier` on Sonnet with Read, Grep, Glob and Bash only. Its verdict counts only if it changed nothing.
- Templates in English and German.
- Test scaffolds for `node:test`, Vitest, pytest and Playwright.
- Example `examples/wordcount-cli` with `before/` and `after/`.
- Structure tests and end-to-end tests with `node:test`, without dependencies.

[Unreleased]: https://github.com/DailyVYBZ/vybz-langlauf/compare/v1.0.1...main
[1.0.1]: https://github.com/DailyVYBZ/vybz-langlauf/releases/tag/v1.0.1
[1.0.0]: https://github.com/DailyVYBZ/vybz-langlauf/releases/tag/v1.0.0
