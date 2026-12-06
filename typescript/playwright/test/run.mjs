import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./", import.meta.url));

function passes(file) {
  const result = spawnSync(
    "npx",
    ["playwright", "test", "--config", "playwright.config.mjs", file],
    {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, CI: "" },
    },
  );
  return result.status === 0;
}

const cases = [
  { file: "ng-only.spec.mjs", pass: false },
  { file: "ng-retry.spec.mjs", pass: false },
  { file: "ok.spec.mjs", pass: true },
];

let bad = 0;
for (const { file, pass } of cases) {
  const got = passes(file);
  if (got !== pass) bad++;
  console.log(
    `${got === pass ? "ok " : "NG "} ${file}: ${got ? "通る" : "落ちる"}（期待 ${pass ? "通る" : "落ちる"}）`,
  );
}

process.exit(bad ? 1 : 0);
