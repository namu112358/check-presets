"use strict";
const ja = require("textlint-rule-preset-ja-technical-writing");
const space = require("textlint-rule-ja-space-between-half-and-full-width");

const pick = (m) => m.default ?? m;
const error = (o = {}) => ({ severity: "error", ...o });
const warning = (o = {}) => ({ severity: "warning", ...o });

const rules = {
  ...ja.rules,
  "ja-space-between-half-and-full-width": pick(space),
  "paragraph-sentences": require("./rules/paragraph-sentences.js"),
  "paren-length": require("./rules/paren-length.js"),
  "no-ai-tells": require("./rules/no-ai-tells.js"),
};

const stop = {
  "no-mix-dearu-desumasu": error({
    preferInHeader: "",
    preferInList: "",
    preferInBody: "ですます",
    strict: false,
  }),
  "ja-no-successive-word": error({ allow: ["）", "（", "「", "」", "々", "-", "―", "…"] }),
  "ja-space-between-half-and-full-width": error({ space: "always" }),
  "paragraph-sentences": error({ max: 3 }),
  "no-ai-tells": error(),
};

const notify = {
  "sentence-length": warning({ max: 100 }),
  "max-ten": warning({ max: 3 }),
  "max-comma": warning({ max: 3 }),
  "no-doubled-joshi": warning(),
  "no-double-negative-ja": warning(),
  "no-doubled-conjunction": warning(),
  "no-doubled-conjunctive-particle-ga": warning(),
  "ja-no-weak-phrase": warning(),
  "ja-no-mixed-period": warning(),
  "paren-length": warning({ max: 30 }),
};

const unused = {
  "max-kanji-continuous-len": false,
  "no-unmatched-pair": false,
};

const rulesConfig = { ...ja.rulesConfig, ...stop, ...notify, ...unused };

module.exports = { rules, rulesConfig };
