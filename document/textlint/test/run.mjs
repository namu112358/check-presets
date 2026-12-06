import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";

import { TextlintKernel } from "@textlint/kernel";
import markdown from "@textlint/textlint-plugin-markdown";

const require = createRequire(import.meta.url);
const preset = require("../index.js");
const NAMES = { sentences: "paragraph-sentences", paren: "paren-length", tells: "no-ai-tells" };
const SKIP = {
  skipSections: ["経緯"],
  skipBlocks: [
    "<!-- data:begin ([\\w-]+)[^>]*-->[\\s\\S]*?<!-- data:end \\1 -->",
    '<details class="memo">[\\s\\S]*?</details>',
  ],
};

const kernel = new TextlintKernel();
const dir = new URL("./fixtures/", import.meta.url);
async function count(rule, file, options, filePath = file) {
  const text = readFileSync(new URL(file, dir), "utf8");
  const r = await kernel.lintText(text, {
    filePath,
    ext: ".md",
    plugins: [{ pluginId: "markdown", plugin: markdown.default ?? markdown }],
    rules: [{ ruleId: rule, rule: preset.rules[rule], options }],
    filterRules: [],
  });
  return r.messages;
}

let bad = 0;
function check(label, messages, want) {
  const ok = messages.length === want;
  if (!ok) bad++;
  console.log(`${ok ? "ok " : "NG "} ${label}: ${messages.length}（期待 ${want}）`);
  if (!ok) console.log(messages.map((m) => `    L${m.line}:${m.column} ${m.message}`).join("\n"));
}

for (const file of readdirSync(dir).sort()) {
  const ng = file.match(/^ng-(.+)-(\d+)\.md$/);
  const ok = file.match(/^ok-(.+)\.md$/);
  const rule = NAMES[(ng ?? ok)[1]];
  check(`${file} ${rule}`, await count(rule, file, SKIP), ng ? Number(ng[2]) : 0);
}

check(
  "見ない範囲を渡さなければ、その中も見る",
  await count("paragraph-sentences", "ok-sentences.md", {}),
  3,
);
check("max を変える", await count("paragraph-sentences", "ng-sentences-3.md", { max: 4 }), 0);
check("skipFiles", await count("paren-length", "ng-paren-3.md", { skipFiles: ["ng-paren"] }), 0);

const unknown = Object.keys(preset.rulesConfig).filter((k) => !(k in preset.rules));
check(`設定にあるルールは全部ある ${unknown.join(",")}`, unknown, 0);

process.exit(bad ? 1 : 0);
