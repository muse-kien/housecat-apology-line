// A housecat's one-line apology, issued after knocking a full cup of
// coffee onto a keyboard. It concedes the spill, then blames the human.
// Writes the sentence alone to entry.txt: no trailing newline.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ENTRY_LINE =
  "I regret the coffee in your keyboard, though leaving a full mug on my desk edge was entrapment and you have yet to apologize for splashing my paw.";

function resolveOutputDir() {
  const fromEnv = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  if (fromEnv.length > 0) return fromEnv;
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error ? error.code : undefined;
    if (code === "EACCES" || code === "EPERM" || code === "EROFS") {
      return join(dirname(fileURLToPath(import.meta.url)), "output");
    }
    throw error;
  }
}

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY_LINE, "utf8");
console.log(`wrote ${ENTRY_LINE.length} characters to ${join(outDir, "entry.txt")}`);
