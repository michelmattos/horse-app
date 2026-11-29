import { describe, expect, it } from "vitest";

import { barWidth, statRange } from "./stat-scale";

describe("statRange", () => {
  it("spans the known values, ignoring missing ones", () => {
    expect(statRange([180, null, 205.5, undefined, 150])).toEqual({ min: 150, max: 205.5 });
  });

  it("is null when no value is known", () => {
    expect(statRange([null, undefined])).toBeNull();
  });
});

describe("barWidth", () => {
  it("grows from a visible minimum to full width across the range", () => {
    const range = { min: 150, max: 200 };

    expect(barWidth(150, range)).toBeGreaterThan(0);
    expect(barWidth(150, range)).toBeLessThan(barWidth(175, range));
    expect(barWidth(200, range)).toBe(100);
  });

  it("is full width when every horse has the same value", () => {
    expect(barWidth(180, { min: 180, max: 180 })).toBe(100);
  });
});
