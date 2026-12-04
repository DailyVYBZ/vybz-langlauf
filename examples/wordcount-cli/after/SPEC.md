# SPEC – vybz-e2e-Yeoq2R

> As of 2026-12-04

## Goal

A small Node.js command-line tool without dependencies that counts lines, words and characters, like `wc`.

## Audience

Developers and other terminal users who want quick counts for text files or piped input.

## Scope

### Stage 1

- Usage: `node bin/wordcount.js [-l] [-w] [-c] [file ...]`
- One output line per file, plus a total line when there is more than one file.
- Without a file the tool reads standard input.
- `-l` (lines), `-w` (words) and `-c` (characters) choose the counts shown; without any of them all three are shown.
- A missing file prints a clear error and the tool ends with exit code 1.

Counting rules and output format:

- Lines: the number of newline characters (`\n`).
- Words: non-empty runs of characters separated by whitespace.
- Characters: Unicode code points of the UTF-8 decoded input, including line breaks.
- Output: the selected counts in the order lines, words, characters, then the file name, separated by single spaces. Standard input has no name. The total line ends with `total`.

### Technology and tests

- Stack: Node.js (18 or newer), CommonJS, no dependencies, tests with the built-in `node:test`
- Test command: `node --test`

### Data and security

The tool only reads the files named on the command line or standard input. It writes no files, uses no network and needs no secrets.

## Non-goals

- Full compatibility with GNU/BSD `wc` (column padding, long options, byte counts, longest line)
- Recursive folder processing and glob expansion inside the tool
- Publishing to npm or global installation
- Encodings other than UTF-8

## Acceptance criteria

A stage is accepted when every one of its features in `FEATURES.json` has `"passes": true`, confirmed by its test and the independent verifier.

- Single files, several files with a total line and standard input are counted correctly.
- The options `-l`, `-w` and `-c` select the counts shown.
- A missing file produces a clear error message and exit code 1.

## Budget

- Limit: no separate limit set; the brakes in `settings` apply, and runs without a window get `--max-turns` and `--max-budget-usd`.
- Brake per `/vybz-langlauf:vybz-next` run, adjustable under `settings` in `FEATURES.json`: `features_per_run` (default 1), `max_attempts` (default 3). The verifier always runs on Sonnet (`reviewer_model` only records this).
- A hard cost cap exists only for headless runs, for example `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3`.
