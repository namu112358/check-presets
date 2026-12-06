#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { cruiseArgs, KNOWN_VIOLATIONS } from "./args.mjs";
import { verdict } from "./verdict.mjs";

const targets = process.argv.slice(2);
const out = join(mkdtempSync(join(tmpdir(), "depcruise-")), "result.json");

spawnSync("depcruise", cruiseArgs(targets, existsSync(KNOWN_VIOLATIONS), out), {
  stdio: "inherit",
});
spawnSync("depcruise-fmt", ["-T", "err", out], { stdio: "inherit" });

/** @returns {import("./verdict.mjs").Summary | undefined} */
function readSummary() {
  try {
    const result = /** @type {{ summary?: import("./verdict.mjs").Summary }} */ (
      JSON.parse(readFileSync(out, "utf8"))
    );
    return result.summary;
  } catch {
    return undefined;
  }
}

const { ok, message } = verdict(readSummary());
(ok ? console.log : console.error)(message);
process.exit(ok ? 0 : 1);
