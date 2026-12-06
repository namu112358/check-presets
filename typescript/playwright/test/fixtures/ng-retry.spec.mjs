import { expect, test } from "@playwright/test";

test.describe.configure({ retries: 1 });

test("2 回めで通る", ({}, testInfo) => {
  expect(testInfo.retry).toBe(1);
});
