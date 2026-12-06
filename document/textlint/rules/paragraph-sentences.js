"use strict";
const { skipper, skippedFile } = require("../lib/regions.js");

function flat(node) {
  if (!node) return "";
  if (node.type === "Str") return node.value;
  if (node.type === "Code") return "コード";
  if (node.type === "Image" || node.type === "Html") return "";
  if (node.type === "Break") return "\n";
  return (node.children || []).map(flat).join("");
}

function stripBrackets(s) {
  const open = "（(「『";
  const close = "）)」』";
  let depth = 0;
  let out = "";
  for (const ch of s) {
    if (open.includes(ch)) {
      if (depth === 0) out += "○";
      depth++;
    } else if (close.includes(ch)) {
      if (depth > 0) depth--;
      else out += ch;
    } else if (depth === 0) out += ch;
  }
  return out;
}

function countSentences(text) {
  const s = stripBrackets(text).replace(/\s+/g, " ");
  return s.split(/[。！？]+/).filter((p) => p.replace(/[\s○]/g, "") !== "").length;
}

module.exports = function (context, options = {}) {
  const { Syntax, RuleError, report } = context;
  if (skippedFile(context, options)) return {};
  const max = Number.isInteger(options.max) ? options.max : 3;
  const skip = skipper(context, options);
  return {
    [Syntax.Paragraph](node) {
      if (skip(node.range)) return;
      const n = countSentences(flat(node));
      if (n > max) {
        report(
          node,
          new RuleError(
            `1 つの段落に文が ${n} 個あります（${max} 個まで）。段落を分けるか、箇条書きにしてください。`,
          ),
        );
      }
    },
  };
};
