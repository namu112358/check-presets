import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./", import.meta.url));

function run(file) {
  const result = spawnSync(
    "npx",
    ["vitest", "run", "--config", "vitest.config.mjs", `fixtures/${file}`],
    {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, CI: "" },
    },
  );
  return result.status;
}

const cases = [
  { file: "ng-only.test.mjs", pass: false },
  { file: "ok-isolated.test.mjs", pass: true },
];

let bad = 0;
for (const { file, pass } of cases) {
  const got = run(file) === 0;
  if (got !== pass) bad++;
  console.log(
    `${got === pass ? "ok " : "NG "} ${file}: ${got ? "通る" : "落ちる"}（期待 ${pass ? "通る" : "落ちる"}）`,
  );
}

process.exit(bad ? 1 : 0);
