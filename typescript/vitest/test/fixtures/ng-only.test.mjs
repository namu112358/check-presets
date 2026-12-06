import { expect, test } from "vitest";

test.only("only のテスト", () => {
  expect(1).toBe(1);
});

test("ほかのテスト", () => {
  expect(1).toBe(1);
});
