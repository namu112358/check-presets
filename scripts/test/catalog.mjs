import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../catalog.mjs", import.meta.url));
const catalog = { tools: [{ name: "設定", files: ["a.json"], role: "役目" }] };

function workspace(readme) {
  const dir = mkdtempSync(join(tmpdir(), "catalog-"));
  mkdirSync(join(dir, "tools"));
  writeFileSync(join(dir, "catalog.json"), JSON.stringify(catalog));
  writeFileSync(join(dir, "tools/a.json"), "{}");
  writeFileSync(join(dir, "tools/README.md"), readme);
  return dir;
}

function run(dir, ...args) {
  return spawnSync("node", [script, ...args], { cwd: dir, encoding: "utf8" }).status;
}

const stale = "# t\n\n<!-- catalog:start -->\n\n古い表\n\n<!-- catalog:end -->\n";
const cases = [];

const staleDir = workspace(stale);
cases.push(["表が古いと --check は落ちる", run(staleDir, "--check") === 1]);
cases.push(["作り直すと通る", run(staleDir) === 0 && run(staleDir, "--check") === 0]);
cases.push([
  "作り直した表に catalog.json の中身が入る",
  readFileSync(join(staleDir, "tools/README.md"), "utf8").includes("| 設定 | `a.json` | 役目 |"),
]);

const missingDir = workspace(stale);
writeFileSync(
  join(missingDir, "catalog.json"),
  JSON.stringify({ tools: [{ name: "設定", files: ["無い.json"], role: "役目" }] }),
);
cases.push(["catalog.json に無いファイルがあると落ちる", run(missingDir) === 1]);

const packageDir = workspace(stale);
writeFileSync(
  join(packageDir, "catalog.json"),
  JSON.stringify({ tools: [{ name: "設定", package: "@a/b", files: ["a.json"], role: "役目" }] }),
);
cases.push([
  "別のパッケージのものは、場所にパッケージの名前を書く",
  run(packageDir) === 0 &&
    readFileSync(join(packageDir, "tools/README.md"), "utf8").includes(
      "| 設定 | `@a/b` のパッケージ | 役目 |",
    ),
]);

let bad = 0;
for (const [name, ok] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok " : "NG "} ${name}`);
}
process.exit(bad ? 1 : 0);
