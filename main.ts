// Late Again: The One-Line Excuse-Off — make.fun entry writer.
//
// Writes one late-arrival excuse to entry.txt inside the output directory
// and nothing else. Pure Node 22 standard library: no network access, no
// random numbers, no timestamps, so two runs produce byte-identical files.
//
// The kit's gate for /output/entry.txt: UTF-8 text, 1 to 140 characters,
// not blank. This program checks the line against that gate before writing,
// then reads the file back to confirm what landed on disk.
//
// Local run:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// (The grader runs it with /output as the output directory.)

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LENGTH = 140;

// The entry: the alarm rang, it got snoozed, and then the bed itself filed
// the paperwork to keep its occupant — so the lateness is, technically,
// "legally retained". The joke lands on the last two words.
const LINE =
  "My alarm went off, I snoozed it, and then my bed filed a formal request to keep me, so here I am, late but legally retained.";

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  const charCount = [...line].length;
  if (charCount < 1 || charCount > MAX_LENGTH) {
    fail(`line is ${charCount} characters, outside the 1-${MAX_LENGTH} gate`);
  }
  if (line.trim().length === 0) {
    fail("line is only white space");
  }
  if (line !== line.trim()) {
    fail("line has leading or trailing white space");
  }
  // One sentence only: a single sentence-ending mark, sitting at the end,
  // and no line breaks anywhere in the line.
  const closers = line.match(/[.!?]/g) ?? [];
  if (line.includes("\n") || closers.length !== 1 || !/[.!?]$/.test(line)) {
    fail("line is not exactly one sentence");
  }
}

function main(): void {
  validate(LINE);
  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(targetDir, { recursive: true });
  const target = join(targetDir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Read it back: the bytes on disk must match the line exactly.
  const onDisk = readFileSync(target);
  if (!onDisk.equals(Buffer.from(LINE, "utf8"))) {
    fail("entry.txt on disk does not match the line");
  }
  const digest = createHash("sha256").update(LINE, "utf8").digest("hex");
  console.error(
    `entry: wrote entry.txt (${[...LINE].length} chars, ${Buffer.byteLength(LINE, "utf8")} bytes, sha256 ${digest})`,
  );
}

main();
