import { expect, test, vi } from "vitest";

const read = { value: () => "元の値" };

test("差し替える", () => {
  vi.spyOn(read, "value").mockReturnValue("差し替えた値");
  vi.stubEnv("CHECK_PRESETS_STUB", "1");
  vi.stubGlobal("checkPresetsStub", 1);
  expect(read.value()).toBe("差し替えた値");
});

test("前のテストの差し替えが残らない", () => {
  expect(read.value()).toBe("元の値");
  expect(process.env.CHECK_PRESETS_STUB).toBeUndefined();
  expect(globalThis.checkPresetsStub).toBeUndefined();
});
