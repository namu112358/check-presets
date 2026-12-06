"use strict";
const { skipper, skippedFile } = require("../lib/regions.js");

function flat(node, start, acc) {
  if (!node) return acc;
  if (node.type === "Str") {
    [...node.value].forEach((ch, i) => acc.push([ch, node.range[0] - start + i]));
  } else if (node.type === "Code") {
    [...node.value].forEach((ch) => acc.push([ch, node.range[0] - start]));
  } else if (node.type === "Image" || node.type === "Html") {
    return acc;
  } else if (node.type === "Break") {
    acc.push(["\n", node.range[0] - start]);
  } else {
    for (const c of node.children || []) flat(c, start, acc);
  }
  return acc;
}

module.exports = function (context, options = {}) {
  const { Syntax, RuleError, report } = context;
  if (skippedFile(context, options)) return {};
  const max = Number.isInteger(options.max) ? options.max : 30;
  const skip = skipper(context, options);
  const check = (node) => {
    const r = node.range;
    if (skip(r)) return;
    const chars = flat(node, r[0], []);
    const stack = [];
    chars.forEach(([ch], i) => {
      if (ch === "（") stack.push(i);
      else if (ch === "）" && stack.length) {
        const s = stack.pop();
        const nested = stack.length > 0;
        if (nested) return;
        const len = i - s - 1;
        if (len > max) {
          report(
            node,
            new RuleError(
              `（）の中が ${len} 字あります（${max} 字まで）。別の文にするか、箇条書きの下の段にしてください。`,
              { index: chars[s][1] },
            ),
          );
        }
      }
    });
  };
  return { [Syntax.Paragraph]: check, [Syntax.Header]: check, [Syntax.TableCell]: check };
};
