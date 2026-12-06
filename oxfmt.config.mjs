import base from "./typescript/oxfmt.json" with { type: "json" };

export default {
  ...base,
  ignorePatterns: [...base.ignorePatterns, ".release-please-manifest.json"],
};
