import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { CompareTray } from "./compare-tray";

function renderTray(selected: { id: string; name: string }[]) {
  const Stub = createRoutesStub([
    { path: "/horses", Component: () => <CompareTray selected={selected} onRemove={() => {}} /> },
  ]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("CompareTray", () => {
  it("is hidden until a horse is selected", () => {
    renderTray([]);
    expect(screen.queryByRole("region", { name: "Comparison" })).not.toBeInTheDocument();
  });

  it("can't compare a single horse", () => {
    renderTray([{ id: "1", name: "Artax" }]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();
  });

  it("links to the comparison of both selected horses", () => {
    renderTray([
      { id: "1", name: "Artax" },
      { id: "2", name: "Epona" },
    ]);

    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/horses/compare?id=1&id=2",
    );
  });
});
