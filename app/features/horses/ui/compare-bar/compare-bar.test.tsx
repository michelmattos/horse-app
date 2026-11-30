import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { CompareBar } from "./compare-bar";

function renderBar(initial: string[]) {
  function Page() {
    const [selected, setSelected] = useState(initial);
    return (
      <main>
        <CompareBar selected={selected} onClear={() => setSelected([])} />
        <input type="checkbox" aria-label="Artax" />
      </main>
    );
  }
  const Stub = createRoutesStub([{ path: "/horses", Component: Page }]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("CompareBar", () => {
  it("can't compare a single horse", () => {
    renderBar(["1"]);

    expect(screen.getByText("1 of 2 horses selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();
  });

  it("links to the comparison of both selected horses", () => {
    renderBar(["1", "2"]);

    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/horses/compare?id=1&id=2",
    );
  });

  it("hides once cleared, moving focus to the list", async () => {
    renderBar(["1"]);

    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Artax" })).toHaveFocus();
  });
});
