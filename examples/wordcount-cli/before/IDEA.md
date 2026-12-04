# wordcount-cli – the idea

This is everything there was before vybz-langlauf: one paragraph, no code.

> A small Node.js command-line tool without dependencies that counts lines, words and characters, like `wc`.
> Usage: `node bin/wordcount.js [-l] [-w] [-c] [file ...]`. It prints one line per file and a total line when there is more than one file.
> Without a file it reads standard input. `-l`, `-w` and `-c` choose which counts to show (default: all three).
> A missing file prints a clear error and ends with exit code 1.

For your own project, setting up takes three commands:

```
claude plugin marketplace add DailyVYBZ/vybz-langlauf
claude plugin install vybz-langlauf@dailyvybz
/vybz-langlauf:vybz-start <your idea> --yes
```

`../after/` was produced from exactly this idea with the plugin's local copy (`--plugin-dir`), by `../generate.mjs`. First came `/vybz-langlauf:vybz-start <the idea above> --yes`, then `/vybz-langlauf:vybz-next` built one feature per run until stage 1 was complete. Nothing in `after/` was edited by hand.
