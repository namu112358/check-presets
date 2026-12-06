"use strict";
const path = require("node:path");

function sectionRanges(text, titles) {
  if (!titles.length) return [];
  const out = [];
  const heads = [...text.matchAll(/^(#{1,6}) (.*)$/gm)];
  heads.forEach((h, i) => {
    if (!titles.includes(h[2].trim())) return;
    const next = heads.slice(i + 1).find((x) => x[1].length <= h[1].length);
    out.push([h.index, next ? next.index : text.length]);
  });
  return out;
}

function blockRanges(text, patterns) {
  const out = [];
  for (const p of patterns) {
    for (const m of text.matchAll(new RegExp(p, "g"))) {
      if (m[0].length) out.push([m.index, m.index + m[0].length]);
    }
  }
  return out;
}

function skipper(context, options = {}) {
  const text = context.getSource();
  const front = /^---\n[\s\S]*?\n---\n/.exec(text);
  const list = [
    ...(front ? [[0, front[0].length]] : []),
    ...sectionRanges(text, options.skipSections || []),
    ...blockRanges(text, options.skipBlocks || []),
  ];
  return (range) => list.some(([s, e]) => range[0] >= s && range[1] <= e);
}

function skippedFile(context, options = {}) {
  const file = (context.getFilePath && context.getFilePath()) || "";
  const rel = file ? path.relative(process.cwd(), file).split(path.sep).join("/") : "";
  return (options.skipFiles || []).some((p) => rel.includes(p));
}

module.exports = { skipper, skippedFile };
