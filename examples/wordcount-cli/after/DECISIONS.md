# DECISIONS – vybz-e2e-Yeoq2R

Every decision with date and reason. Assumptions are recommendations nobody has approved yet.

## Decisions

Format: `### D<n> <Title>` with the lines `Decision:`, `Date:`, `Reason:`.

## Assumptions

Open for approval. Format: `### A<n> <Title>` with the lines `Assumption:`, `Recommendation:`, `Reason:`. To approve one, move it under "Decisions" as `D<n>` and remove it here.

### A1 Meaning of characters
Assumption: `-c` counts Unicode code points of the UTF-8 decoded input.
Recommendation: count code points; the alternative is bytes, as `wc -c` does.
Reason: the request speaks of characters, not bytes.

### A2 Meaning of lines and words
Assumption: lines are newline characters, words are whitespace-separated runs.
Recommendation: follow `wc`; the alternative is to count a last line without a newline too.
Reason: the tool is meant to behave like `wc`.

### A3 Output format
Assumption: counts and name are separated by single spaces, the total line is named `total`, standard input has no name.
Recommendation: single spaces; the alternative is right-aligned columns as in `wc`.
Reason: it is simple to test and to process in scripts.

### A4 Missing file among several
Assumption: the other files are still counted, the total covers the readable files, the exit code is 1, and the message is `wordcount: <file>: no such file` on standard error.
Recommendation: continue; the alternative is to stop at the first missing file.
Reason: this matches what `wc` users expect.

### A5 Option handling
Assumption: options can be combined (`-wl`), the output order is fixed, and unknown options end with an error and exit code 1.
Recommendation: reject unknown options; the alternative is to ignore them.
Reason: silently ignored typos would give misleading output.

### A6 Module format and Node version
Assumption: CommonJS, Node.js 18 or newer, no `package.json` needed.
Recommendation: CommonJS; the alternative is ES modules with a `package.json`.
Reason: `bin/wordcount.js` then runs without any configuration.

### A7 Audience
Assumption: developers and other terminal users.
Recommendation: keep it a local tool; the alternative is preparing an npm package.
Reason: the request names only a direct `node` call.

### A8 Budget
Assumption: the template brakes apply (1 feature per run, 3 attempts, reviewer on Sonnet).
Recommendation: keep the defaults; the alternative is more features per run.
Reason: small steps keep cost and review effort low.
