import assert from "node:assert/strict";
import { test } from "node:test";

import base from "../base.mjs";
import { verdict } from "../verdict.mjs";

test("違反が無く、ファイルを読めていれば通す", () => {
  assert.equal(verdict({ totalCruised: 12, error: 0 }).ok, true);
});

test("違反があれば落とす（256 件でも落とす）", () => {
  assert.equal(verdict({ totalCruised: 12, error: 1 }).ok, false);
  assert.equal(verdict({ totalCruised: 300, error: 256 }).ok, false);
});

test("1 つも読めていなければ落とす", () => {
  assert.equal(verdict({ totalCruised: 0, error: 0 }).ok, false);
  assert.equal(verdict(undefined).ok, false);
});

test("共通の決まりは、すべて止める扱い", () => {
  const names = (base.forbidden ?? []).map((rule) => `${rule.name}:${rule.severity}`);
  assert.deepEqual(names, [
    "no-circular:error",
    "not-to-unresolvable:error",
    "no-test-from-production:error",
  ]);
});
