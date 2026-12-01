// Tests for the housecat apology entry.
//
// Runs main.ts twice into fresh temporary directories and checks the
// output file against the gate in competition.yaml and the judge
// brief: UTF-8 text, 1-200 characters, not only whitespace, exactly
// one sentence, naming the coffee and the keyboard, byte-identical
// across runs, and exactly the chosen line (146 characters).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED =
  "I regret the coffee in your keyboard, though leaving a full mug on my desk edge was entrapment and you have yet to apologize for splashing my paw.";

const here = dirname(fileURLToPath(import.meta.url));
let failures = 0;

function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

function runOnce() {
  const dir = mkdtempSync(join(tmpdir(), "housecat-test-"));
  try {
    execFileSync(process.execPath, [join(here, "main.ts")], {
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
      stdio: "pipe",
    });
    return readFileSync(join(dir, "entry.txt"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const first = runOnce();
const second = runOnce();

// Exact content: the chosen line, nothing else.
check("output is exactly the chosen sentence", first.toString("utf8") === EXPECTED);
check("output is deterministic across runs", first.equals(second));

// Gate: 1-200 characters, UTF-8, not only whitespace.
const text = first.toString("utf8");
check("length is 146 characters", text.length === 146, `${text.length} chars`);
check("length within the 1-200 gate", text.length >= 1 && text.length <= 200);
check("not only whitespace", text.trim().length > 0);
check("no leading or trailing whitespace", text === text.trim());
check("valid UTF-8 (no replacement characters)", !text.includes("\uFFFD"));
check("byte length equals char length (pure ASCII)", first.length === text.length);

// One single sentence, ending in a period, no other terminators.
const terminators = text.match(/[.!?]/g) ?? [];
check("exactly one sentence terminator", terminators.length === 1, `${terminators.length} found`);
check("ends with a period", text.endsWith("."));

// Judge brief, criterion 1: a housecat apologising for the coffee spill.
check("names the coffee", /coffee/i.test(text));
check("names the keyboard", /keyboard/i.test(text));
check("first person, from the cat", /^I regret/i.test(text));

// Judge brief, criterion 5: the joke lands in the final words.
check(
  "final words land the reversal",
  text.endsWith("for splashing my paw."),
  `"...${text.slice(-24)}"`,
);
check("no genuine regret offered", !/sorry|i will|i promise|my fault|forgive me/i.test(text.replace(/^I regret/, "")));

if (failures > 0) {
  console.error(`\n${failures} test(s) failed`);
  process.exit(1);
}
console.log("\nAll tests passed.");
