import { describe, expect, it } from "vitest";

import { resolveSelection } from "./selection";

describe("resolveSelection", () => {
  it("keeps up to two known, distinct horses in the requested order", () => {
    const horses = [{ id: "a" }, { id: "b" }, { id: "c" }];

    expect(resolveSelection(horses, ["c", "unknown", "c", "a", "b"])).toEqual([
      { id: "c" },
      { id: "a" },
    ]);
  });
});
