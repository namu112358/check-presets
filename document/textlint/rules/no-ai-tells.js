"use strict";
const { skipper, skippedFile } = require("../lib/regions.js");

const TELLS = [
  { pattern: /[—–―]/gu, message: "ダッシュで文をつながない。句点か読点で分ける。" },
  { pattern: /\p{Emoji_Presentation}|️/gu, message: "飾りの絵文字は使わない。" },
  { pattern: /[“”‘’]/gu, message: "曲がった引用符は使わない。「」か、まっすぐな引用符にする。" },
  {
    pattern:
      /お役に立てば幸いです|いかがでしたか|お気軽にお?(?:尋|たず|聞|問)|ご不明な点が(?:あれば|ございましたら)|素晴らしい(?:質問|ご質問|指摘)|I hope this helps|Let me know if/giu,
    message: "あいさつや呼びかけの決まり文句は書かない。用件だけを書く。",
  },
];

module.exports = function (context, options = {}) {
  const { Syntax, RuleError, report, getSource } = context;
  if (skippedFile(context, options)) return {};
  const skip = skipper(context, options);
  return {
    [Syntax.Str](node) {
      if (skip(node.range)) return;
      const text = getSource(node);
      for (const { pattern, message } of TELLS) {
        for (const found of text.matchAll(pattern)) {
          report(node, new RuleError(message, { index: found.index }));
        }
      }
    },
  };
};
