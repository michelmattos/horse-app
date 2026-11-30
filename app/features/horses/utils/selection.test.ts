import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSelection } from "./selection";

const artax = { id: "1", name: "Artax" };
const epona = { id: "2", name: "Epona" };
const shadowfax = { id: "3", name: "Shadowfax" };

describe("useSelection", () => {
  it("keeps at most two horses, in the order they were picked", () => {
    const { result } = renderHook(() => useSelection());

    act(() => {
      result.current.toggle(epona);
      result.current.toggle(artax);
      result.current.toggle(shadowfax);
    });
    expect(result.current.selected).toEqual([epona, artax]);

    act(() => result.current.toggle(epona));
    expect(result.current.selected).toEqual([artax]);
  });
});
