// First to pass: JSONL object filter.
//
// Reads lines split at LF (0x0A) only and keeps, byte for byte, exactly
// those lines that parse per RFC 8259 as a single JSON value whose top
// level is an object. Every kept line is written unchanged followed by
// one LF. Malformed lines, blank lines, and lines whose top-level JSON
// value is not an object (array, string, number, boolean, null) are
// dropped. Nothing here ever throws on bad input data.
//
// Modes:
//   node main.ts            grader mode: read the only *.in file in
//                           $MAKEFUN_INPUT_DIR (default /input), write
//                           $MAKEFUN_OUTPUT_DIR/<basename>.out
//                           (default /output)
//   node main.ts <file>     local testing: read <file>, write to stdout
//
// Plain JavaScript, Node.js standard library only, no network,
// deterministic: same input bytes always produce same output bytes.

import { isUtf8 } from "node:buffer";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const LF_BUFFER = Buffer.from([LF]);

// Decide whether one line (raw bytes, without its LF) is a JSON object.
function isJsonObjectLine(line) {
  // Fast byte-level pre-check, before any decoding: the first byte that
  // is not JSON whitespace (space 0x20, tab 0x09, CR 0x0D; LF cannot
  // occur inside a line) must be "{" (0x7B), otherwise the top-level
  // value cannot be an object. This drops blank lines, arrays, strings,
  // numbers, literals, and BOM-prefixed lines without decoding them.
  let i = 0;
  while (i < line.length) {
    const b = line[i];
    if (b === 0x20 || b === 0x09 || b === 0x0d) {
      i += 1;
    } else {
      break;
    }
  }
  if (line[i] !== 0x7b) {
    return false;
  }

  // Strict UTF-8 check: invalid byte sequences make a line malformed
  // instead of being silently replaced with U+FFFD before parsing.
  if (!isUtf8(line)) {
    return false;
  }
  const text = line.toString("utf8");

  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return false; // malformed JSON (raw control chars, bad numbers, ...)
  }
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Filter a whole input buffer, returning the output buffer.
function filterBuffer(input) {
  const chunks = [];
  let totalLength = 0;
  let start = 0;

  // Split at LF bytes only. A CR stays part of its line. A final line
  // without LF still counts; a trailing LF adds no extra line; an
  // empty file has no lines. Buffer.indexOf keeps this fast on large
  // inputs and on very long lines.
  while (start < input.length) {
    const lfIndex = input.indexOf(LF, start);
    const end = lfIndex === -1 ? input.length : lfIndex;
    const line = input.subarray(start, end);
    if (isJsonObjectLine(line)) {
      // Original bytes unchanged (CRLF, surrounding whitespace,
      // duplicate keys, escapes, number forms all preserved), plus LF.
      chunks.push(line, LF_BUFFER);
      totalLength += line.length + 1;
    }
    if (lfIndex === -1) {
      break;
    }
    start = lfIndex + 1;
  }

  // Passing the exact total length lets Buffer.concat allocate once.
  return Buffer.concat(chunks, totalLength);
}

function main() {
  const arg = process.argv[2];

  if (arg !== undefined) {
    // Local testing mode: one argument is an input file path and the
    // result goes to stdout as raw bytes.
    process.stdout.write(filterBuffer(readFileSync(arg)));
    return;
  }

  // Grader mode: the only file ending in .in in the input directory is
  // the input, and the answer is <same basename>.out in the output
  // directory. The directories come from MAKEFUN_INPUT_DIR /
  // MAKEFUN_OUTPUT_DIR, falling back to /input and /output (the server
  // container sets the variables to those paths; a local grader driver
  // points them at local directories). The output file is always
  // written, even when the result (or the input) is empty.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  if (inputName === undefined) {
    return;
  }
  const outputName = inputName.slice(0, -".in".length) + ".out";
  const result = filterBuffer(readFileSync(join(inputDir, inputName)));
  writeFileSync(join(outputDir, outputName), result);
}

main();
