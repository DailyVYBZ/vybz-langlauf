# SPEC – {{project}}

> As of {{date}}

## Goal

{{goal}}

## Audience

{{audience}}

## Scope

### Stage 1

{{scope}}

### Technology and tests

- Stack: {{stack}}
- Test command: `{{test_command}}`

### Data and security

{{data_and_security}}

## Non-goals

{{non_goals}}

## Acceptance criteria

A stage is accepted when every one of its features in `FEATURES.json` has `"passes": true`, confirmed by its test and the independent verifier.

{{acceptance_criteria}}

## Budget

- Limit: {{budget}}
- Brake per `/vybz-langlauf:vybz-next` run, adjustable under `settings` in `FEATURES.json`: `features_per_run` (default 1), `max_attempts` (default 3). The verifier always runs on Sonnet (`reviewer_model` only records this).
- A hard cost cap exists only for headless runs, for example `claude -p "/vybz-langlauf:vybz-next" --max-turns 40 --max-budget-usd 3`.
