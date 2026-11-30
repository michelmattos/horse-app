import { beforeEach, describe, expect, it, vi } from "vitest";

// The selection is module state backed by session storage, so each test loads
// a fresh module, as a page load would.
async function loadSelection() {
  vi.resetModules();
  const selection = await import("./selection");
  const { renderHook } = await import("@testing-library/react");
  const current = () => renderHook(() => selection.useSelection()).result.current;
  return { ...selection, current };
}

const artax = { id: "1", name: "Artax" };
const epona = { id: "2", name: "Epona" };
const shadowfax = { id: "3", name: "Shadowfax" };

beforeEach(() => sessionStorage.clear());

describe("selection", () => {
  it("keeps at most two horses, in the order they were picked", async () => {
    const { toggleSelected, current } = await loadSelection();

    toggleSelected(epona);
    toggleSelected(artax);
    toggleSelected(shadowfax);
    expect(current()).toEqual([epona, artax]);

    toggleSelected(epona);
    expect(current()).toEqual([artax]);
  });

  it("refreshes the names of picked horses without picking new ones", async () => {
    const { toggleSelected, syncSelected, current } = await loadSelection();
    toggleSelected(artax);
    toggleSelected(epona);

    syncSelected([{ id: "1", name: "Artax II" }, shadowfax]);

    expect(current()).toEqual([{ id: "1", name: "Artax II" }, epona]);
  });

  it("survives a page reload", async () => {
    (await loadSelection()).toggleSelected(artax);

    expect((await loadSelection()).current()).toEqual([artax]);
  });

  it("starts empty when the stored selection is unreadable", async () => {
    sessionStorage.setItem("horses:selected", "not json");

    expect((await loadSelection()).current()).toEqual([]);
  });
});
