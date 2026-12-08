import { existsSync, readFileSync, writeFileSync } from "node:fs";

/** @typedef {{ name: string, files: string[], role: string, command?: string, package?: string }} Item */

const START = "<!-- catalog:start -->";
const END = "<!-- catalog:end -->";

/** @type {Record<string, Item[]>} */
const catalog = JSON.parse(readFileSync("catalog.json", "utf8"));

/** @param {Item} item */
function place(item) {
  if (item.command !== undefined) return `\`${item.command}\` のコマンド`;
  if (item.package !== undefined) return `\`${item.package}\` のパッケージ`;
  return item.files.map((file) => `\`${file}\``).join("・");
}

/** @param {Item[]} items */
export function table(items) {
  const rows = items.map((item) => `| ${item.name} | ${place(item)} | ${item.role} |`);
  return ["| もの | 場所 | 役目 |", "| --- | --- | --- |", ...rows].join("\n");
}

/** @param {string} text @param {string} body */
export function replaceBlock(text, body) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < start) throw new Error(`${START} と ${END} の組が見つからない`);
  return `${text.slice(0, start + START.length)}\n\n${body}\n\n${text.slice(end)}`;
}

/** @param {string} dir @param {Item[]} items */
function missingFiles(dir, items) {
  return items.flatMap((item) =>
    item.files
      .filter((file) => !existsSync(`${dir}/${file}`))
      .map((file) => `${dir}/${file} が無い（catalog.json の「${item.name}」）`),
  );
}

const check = process.argv.includes("--check");
const problems = [];
for (const [dir, items] of Object.entries(catalog)) {
  problems.push(...missingFiles(dir, items));
  const readme = `${dir}/README.md`;
  const before = readFileSync(readme, "utf8");
  const after = replaceBlock(before, table(items));
  if (before === after) continue;
  if (check)
    problems.push(`${readme} の表が catalog.json と合っていない。npm run catalog で作り直す`);
  else writeFileSync(readme, after);
}

for (const problem of problems) console.error(problem);
process.exit(problems.length > 0 ? 1 : 0);
