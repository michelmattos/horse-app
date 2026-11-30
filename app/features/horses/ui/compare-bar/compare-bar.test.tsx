import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { CompareBar } from "./compare-bar";

function renderBar(selected: string[]) {
  const Stub = createRoutesStub([
    { path: "/horses", Component: () => <CompareBar selected={selected} onClear={() => {}} /> },
  ]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("CompareBar", () => {
  it("can't compare a single horse", () => {
    renderBar(["1"]);

    expect(screen.getByText("1 of 2 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();
  });

  it("links to the comparison of both selected horses", () => {
    renderBar(["1", "2"]);

    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/horses/compare?id=1&id=2",
    );
  });
});
