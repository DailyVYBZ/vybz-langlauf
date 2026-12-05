# Contributing to vybz-langlauf

Thanks for taking the time. Bug reports, ideas and pull requests are welcome. Issues may be written in English or German.

## Report a bug

Open an issue with the **Bug report** form. It asks for:

- the plugin version (`claude plugin list` shows it) and the Claude Code version (`claude --version`)
- your operating system
- the command you ran, with its flags, and whether it ran interactively or headless (`claude -p`)
- what you expected and what happened instead
- the relevant parts of `FEATURES.json` and `PROGRESS.md`, if the problem is about a project

Remove API keys, tokens, private paths and anything else you do not want to publish before you paste logs or files.

## Suggest an idea

Open an issue with the **Feature request** form. Describe the problem first and your proposed solution second.

vybz-langlauf is deliberately small. These are outside its scope for now:

- own scripts, installers, MCP servers or hooks in the core plugin (a hook for a hard brake may come later as an option)
- tracking, telemetry, or notes about the tool in other people's project files or commits
- automatic pushes, pull requests or deployments
- languages other than English and German for the templates

An idea that touches one of these points is still welcome as a discussion. It just needs a good reason.

## Work on the plugin

### Layout

```
.claude-plugin/marketplace.json   the marketplace "dailyvybz"
plugin/                           the plugin; only this folder is installed for users
  .claude-plugin/plugin.json      manifest with the version
  skills/                         vybz-start, vybz-next, vybz-report
  agents/verifier.md              the verifier
  templates/                      de/ and en/ project files, tests/ scaffolds
examples/wordcount-cli/           before/ and after/
tests/struktur/                   structure tests, free to run
tests/e2e/                        end-to-end tests with real claude -p runs
```

### Try your changes

Load the plugin from your clone for one session:

```
claude --plugin-dir ./plugin
```

Or install it the way users do, from a local path. Run this in the folder that contains your clone:

```
claude plugin marketplace add ./vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
```

You can have only one marketplace named `dailyvybz`. If you added the GitHub one before, remove it first with `claude plugin marketplace remove dailyvybz`. This also uninstalls the plugin you installed from it.

### Run the tests

The structure tests cost nothing and need only Node.js, Git and Claude Code, run inside a Git checkout of this repository:

```
node --test "tests/struktur/*.test.mjs"
claude plugin validate plugin --strict
claude plugin validate . --strict
```

The first `validate` checks the plugin itself (manifest, skills, agent), the second the marketplace file.

The end-to-end tests start real `claude -p` runs with your Claude Code login. Every run is capped with `--model sonnet`, `--max-turns` and `--max-budget-usd`, but together they still use real quota (your subscription's usage limits, or API credits if you log in with an API key) and take several minutes. They run only when `VYBZ_E2E` is set:

```
VYBZ_E2E=1 node --test --test-concurrency=1 "tests/e2e/*.test.mjs"
```

In PowerShell, set the variable first with `$env:VYBZ_E2E=1`, then run the `node` command.

### Rules for changes

- The plugin consists of skills, one agent file and templates. Do not add scripts, a `bin/` folder or `!` shell embeds to the skills.
- Skills and templates must work on Windows, macOS and Linux: no platform-specific shell commands, no paths with drive letters.
- Templates in `templates/de` and `templates/en` keep the same files, the same heading levels and the same JSON keys. Change both.
- The verifier stays read-only. Do not give it Write, Edit or NotebookEdit, and do not pass it a model parameter from `/vybz-langlauf:vybz-next`.
- No keys, tokens, private paths, e-mail addresses or tracking links anywhere in the repository. The hygiene test checks this.
- The repository uses its own format. A larger change starts with an entry in `FEATURES.json` that has an acceptance text and a test command, like any feature built with vybz-langlauf.
- When a change ships, raise `version` in `plugin/.claude-plugin/plugin.json` (SemVer). Without a higher version, `claude plugin update` keeps the old copy for users.
- Add a line to `CHANGELOG.md` under `## [Unreleased]` at the top.

### Pull requests

- One topic per pull request. Open an issue first for larger changes, so nobody builds something that will not be merged.
- The structure tests, `claude plugin validate plugin --strict` and `claude plugin validate . --strict` pass.
- Say in the description what you tested and how. If you ran end-to-end tests, name which ones.
- Commit messages follow the pattern `feat(<id>): <title>` or `fix: <what>`.

## Security

Please do not open a public issue for a security problem. Use **Report a vulnerability** on the repository's Security tab instead.

## License

By contributing, you agree that your contribution is published under the [MIT License](LICENSE) of this repository.
