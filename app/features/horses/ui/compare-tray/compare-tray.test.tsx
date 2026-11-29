import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { CompareTray } from "./compare-tray";

const artax = { id: "1", name: "Artax" };
const epona = { id: "2", name: "Epona" };

function renderTray(initial: { id: string; name: string }[]) {
  function Tray() {
    const [selected, setSelected] = useState(initial);
    return (
      <CompareTray
        selected={selected}
        onRemove={(id) => setSelected((current) => current.filter((horse) => horse.id !== id))}
      />
    );
  }
  const Stub = createRoutesStub([{ path: "/horses", Component: Tray }]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("CompareTray", () => {
  it("is hidden until a horse is selected", () => {
    renderTray([]);
    expect(screen.queryByRole("region", { name: "Comparison" })).not.toBeInTheDocument();
  });

  it("can't compare a single horse", () => {
    renderTray([artax]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();
  });

  it("links to the comparison of both selected horses", () => {
    renderTray([artax, epona]);

    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/horses/compare?id=1&id=2",
    );
  });

  it("keeps focus in the tray after removing a horse", async () => {
    renderTray([artax, epona]);

    await userEvent.click(screen.getByRole("button", { name: "Remove Artax" }));

    expect(screen.getByRole("button", { name: "Remove Epona" })).toHaveFocus();
  });
});
