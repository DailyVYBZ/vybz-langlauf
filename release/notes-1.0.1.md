Maintenance release for the Claude plugin directory. The behavior stays the same as in 1.0.0.

The directory accepts only Markdown, text, JSON, YAML and images in a plugin from an organization that is not Verified. 1.0.1 removes the code files and a frontmatter key it rejects.

## Install or update

```
claude plugin marketplace add DailyVYBZ/vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
```

Already installed? `claude plugin marketplace update dailyvybz`, then `claude plugin update vybz-langlauf@dailyvybz`.

## What changed in 1.0.1

- Test scaffolds are Markdown files now, one per stack. `/vybz-langlauf:vybz-start` writes the test files from them, the same files as before.
- The verifier no longer sets `background: false`. That is the default anyway.

See the [CHANGELOG](https://github.com/DailyVYBZ/vybz-langlauf/blob/main/CHANGELOG.md) for all changes.

Bug reports and ideas: [GitHub issues](https://github.com/DailyVYBZ/vybz-langlauf/issues/new/choose). MIT license, by [DailyVYBZ](https://dailyvybz.com).
