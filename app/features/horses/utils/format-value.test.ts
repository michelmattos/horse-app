import { describe, expect, it } from "vitest";

import { formatValue } from "./format-value";

describe("formatValue", () => {
  it.each([null, undefined, "", "   "])("shows '-' for %j", (value) => {
    expect(formatValue(value)).toBe("-");
  });

  it("appends the unit only to a present value", () => {
    expect(formatValue(400, "kg")).toBe("400 kg");
    expect(formatValue(null, "kg")).toBe("-");
  });

  it.each([
    ["Carrots", "Carrots"],
    [198.99, "198.99"],
    [0, "0"],
  ])("shows %j as %j", (value, expected) => {
    expect(formatValue(value)).toBe(expected);
  });
});
