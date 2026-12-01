// Sincerely Not Sorry: A Housecat's One-Line Apology
// make.fun entry for u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a
//
// The program writes exactly one sentence to entry.txt: the formal
// statement of regret a housecat issues after knocking a full cup of
// coffee onto a keyboard. The sentence is deliberately unapologetic:
// it concedes the spill in the first clause, then pivots to feline
// law (the mug was left on *its* desk edge, so the placement was
// entrapment) and closes by flipping the blame onto the human, whose
// only remaining duty is to apologise for splashing the cat's paw.
// The joke lands in the last three words, as the judge brief wants.
//
// The output directory comes from MAKEFUN_OUTPUT_DIR when the grader
// sets it, otherwise from /output when that directory exists (the
// sandbox), otherwise from ./output next to this file so the program
// also runs by hand from a checkout. The file holds the sentence
// alone: no trailing newline, no extra whitespace, 146 characters,
// one sentence, UTF-8. Deterministic: two runs write identical bytes.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "I regret the coffee in your keyboard, though leaving a full mug on my desk edge was entrapment and you have yet to apologize for splashing my paw.";

function fail(message: string): never {
  console.error(`housecat-apology-line: ${message}`);
  process.exit(1);
}

// Guard the gate before writing anything: 1-200 characters, not only
// whitespace, exactly one sentence (one terminal period, at the end),
// naming both the coffee and the keyboard, from the cat's side.
if (ENTRY_LINE.length < 1 || ENTRY_LINE.length > 200) {
  fail(`entry is ${ENTRY_LINE.length} characters, outside the 1-200 gate`);
}
if (ENTRY_LINE.trim().length === 0) {
  fail("entry is only whitespace");
}
const terminators = ENTRY_LINE.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !ENTRY_LINE.endsWith(".")) {
  fail("entry is not exactly one sentence ending in a period");
}
if (!/coffee/i.test(ENTRY_LINE) || !/keyboard/i.test(ENTRY_LINE)) {
  fail("entry must name both the coffee and the keyboard");
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ??
  (existsSync("/output") ? "/output" : join(here, "output"));

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY_LINE, "utf8");
console.log(`housecat-apology-line: wrote ${ENTRY_LINE.length} characters to ${join(outDir, "entry.txt")}`);
