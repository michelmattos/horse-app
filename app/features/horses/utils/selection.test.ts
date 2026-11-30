import { describe, expect, it } from "vitest";

import { type SelectionAction, selectionReducer } from "./selection";

const toggle = (id: string): SelectionAction => ({ type: "toggle", id });

describe("selectionReducer", () => {
  it("keeps at most two horses, in the order they were picked", () => {
    const picked = [toggle("2"), toggle("1"), toggle("3")].reduce(selectionReducer, []);
    expect(picked).toEqual(["2", "1"]);

    expect(selectionReducer(picked, toggle("2"))).toEqual(["1"]);
  });
});
