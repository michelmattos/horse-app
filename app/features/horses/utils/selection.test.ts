import { describe, expect, it } from "vitest";

import { type SelectedHorse, type SelectionAction, selectionReducer } from "./selection";

const artax = { id: "1", name: "Artax" };
const epona = { id: "2", name: "Epona" };
const shadowfax = { id: "3", name: "Shadowfax" };

const toggle = (horse: SelectedHorse): SelectionAction => ({ type: "toggle", horse });

describe("selectionReducer", () => {
  it("keeps at most two horses, in the order they were picked", () => {
    const picked = [toggle(epona), toggle(artax), toggle(shadowfax)].reduce(selectionReducer, []);
    expect(picked).toEqual([epona, artax]);

    expect(selectionReducer(picked, toggle(epona))).toEqual([artax]);
  });
});
