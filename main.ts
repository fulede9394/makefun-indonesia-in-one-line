// Indonesia in One Line — entry writer.
//
// The entry is a single promotional sentence for Indonesia. This module
// keeps the sentence in a small configuration record, sanity-checks it
// against the competition gate (1-280 characters, not only whitespace,
// single line), and persists it as plain UTF-8 text.

import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

// ---------------------------------------------------------------------------
// Entry configuration
// ---------------------------------------------------------------------------

interface EntryConfig {
  /** The single promotional sentence, exactly as it will be judged. */
  sentence: string;
  /** Hard gate from the competition rules: 1-280 characters. */
  maxChars: number;
  /** Name of the file the grader reads inside the output directory. */
  fileName: string;
}

const ENTRY: EntryConfig = {
  sentence:
    "Wake above the clouds on Mount Bromo as sunrise spills gold across the crater, then dive Raja Ampat's reefs, eat rendang in a Yogyakarta night market while gamelan drifts through the warm air — Indonesia doesn't ask you to visit, it dares you to stay.",
  maxChars: 280,
  fileName: "entry.txt",
};

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/** Reasons a candidate sentence can fail the gate, for a clear error. */
type GateFailure = "empty" | "too-long" | "multi-line" | "padded";

function validate(config: EntryConfig): GateFailure | null {
  const text = config.sentence;
  if (text.trim().length === 0) return "empty";
  if (text.length > config.maxChars) return "too-long";
  if (/[\r\n]/.test(text)) return "multi-line";
  if (text !== text.trim()) return "padded";
  return null;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

function outputDir(): string {
  // The grader mounts its output directory here; locally we fall back so a
  // developer can run `node main.ts` and inspect the result in ./out.
  return resolve(process.env.OUTPUT_DIR ?? "/output");
}

async function persist(config: EntryConfig): Promise<string> {
  const dir = outputDir();
  await mkdir(dir, { recursive: true });
  const target = join(dir, config.fileName);
  await writeFile(target, config.sentence, "utf8");
  return target;
}

async function main(): Promise<void> {
  const failure = validate(ENTRY);
  if (failure !== null) {
    throw new Error(`Entry fails the gate (${failure}); refusing to write.`);
  }
  const target = await persist(ENTRY);
  console.log(`Wrote ${ENTRY.sentence.length} characters to ${target}`);
}

await main();
