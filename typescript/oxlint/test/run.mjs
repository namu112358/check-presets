import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./fixtures/", import.meta.url));
const RULE = "development-rule(no-comments)";

function count(file) {
  const run = spawnSync("npx", ["oxlint", "-c", "../oxlintrc.json", "--format", "unix", file], {
    cwd: dir,
    encoding: "utf8",
  });
  return run.stdout.split("\n").filter((line) => line.includes(RULE)).length;
}

let bad = 0;
for (const file of readdirSync(dir).sort()) {
  const ng = file.match(/^ng-comments-(\d+)\.ts$/);
  const ok = file.match(/^ok-comments.*\.ts$/);
  if (!ng && !ok) continue;
  const want = ng ? Number(ng[1]) : 0;
  const got = count(file);
  if (got !== want) bad++;
  console.log(`${got === want ? "ok " : "NG "} ${file} no-comments: ${got}（期待 ${want}）`);
}

process.exit(bad ? 1 : 0);
