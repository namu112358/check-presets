export const KNOWN_VIOLATIONS = ".dependency-cruiser-known-violations.json";

/**
 * depcruise に渡す引数を作る。今ある違反の一覧（ベースライン）があれば、そこに載った違反を数えない。
 * @param {string[]} targets
 * @param {boolean} hasKnownViolations
 * @param {string} out
 * @returns {string[]}
 */
export function cruiseArgs(targets, hasKnownViolations, out) {
  const known = hasKnownViolations ? ["--ignore-known", KNOWN_VIOLATIONS] : [];
  return ["--config", ".dependency-cruiser.mjs", ...known, "-T", "json", "-f", out, ...targets];
}
