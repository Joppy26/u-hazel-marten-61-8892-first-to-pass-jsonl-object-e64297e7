# First to Pass: JSONL Object Filter

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Joppy26/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Joppy26/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Reads JSON Lines input split at LF bytes only and keeps exactly the lines
that parse per RFC 8259 as a single JSON value whose top level is an
object. Passing lines are written as their original bytes unchanged plus
one LF each, in order, so CRLF endings, surrounding whitespace, duplicate
keys, escapes, and number forms are all preserved byte-exact. Arrays,
strings, numbers, booleans, null, blank lines, and malformed lines are
dropped, and bad input never crashes the program. It handles large
inputs (20 MB, 100,000 lines, 1 MB lines, nesting 1,000 deep) with the
Node.js standard library only, no network, and deterministic output.

## Run

Grader mode (no argument): reads the only file ending in `.in` in the
input directory (`MAKEFUN_INPUT_DIR`, default `/input`) and writes
`<same basename>.out` in the output directory (`MAKEFUN_OUTPUT_DIR`,
default `/output`), creating the output directory if needed. The output
file is always written, even when it is empty.

```sh
node main.ts
```

Local testing mode: pass one input file path and the filtered result is
written to stdout.

```sh
node main.ts input.in > output.out
```

Built for [make.fun](https://make.fun/).
