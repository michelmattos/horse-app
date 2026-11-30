import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import ListHorses from "./list-horses.route";

const horses = [
  { id: "1", name: "Artax" },
  { id: "2", name: "Epona" },
  { id: "3", name: "Shadowfax" },
];

function renderListPage() {
  const Stub = createRoutesStub([
    {
      path: "/horses",
      Component: ListHorses,
      loader: () => ({ horses, page: 1, totalPages: 1 }),
    },
  ]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("ListHorses", () => {
  it("picks up to two horses and compares them in the order they were picked", async () => {
    const user = userEvent.setup();
    renderListPage();

    await user.click(await screen.findByRole("checkbox", { name: "Compare Shadowfax" }));
    expect(screen.getByText("1 of 2 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: "Compare Artax" }));
    expect(screen.getByRole("link", { name: "Compare" })).toHaveAttribute(
      "href",
      "/horses/compare/3/1",
    );
    expect(screen.getByRole("checkbox", { name: "Compare Epona" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "Compare Artax" })).toBeEnabled();

    await user.click(screen.getByRole("checkbox", { name: "Compare Shadowfax" }));
    expect(screen.getByText("1 of 2 selected")).toBeInTheDocument();
  });

  it("clears every pick", async () => {
    const user = userEvent.setup();
    renderListPage();

    await user.click(await screen.findByRole("checkbox", { name: "Compare Artax" }));
    await user.click(screen.getByRole("checkbox", { name: "Compare Epona" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    for (const checkbox of screen.getAllByRole("checkbox")) {
      expect(checkbox).not.toBeChecked();
      expect(checkbox).toBeEnabled();
    }
  });

  it("hides the add link until every pick is undone", async () => {
    const user = userEvent.setup();
    renderListPage();
    const addLink = { name: "Add horse" };

    expect(await screen.findByRole("link", addLink)).toHaveAttribute("href", "/horses/add");
    await user.click(screen.getByRole("checkbox", { name: "Compare Artax" }));
    expect(screen.queryByRole("link", addLink)).not.toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Compare Artax" }));
    expect(screen.getByRole("link", addLink)).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Compare Artax" }));
    await user.click(screen.getByRole("checkbox", { name: "Compare Epona" }));
    expect(screen.queryByRole("link", addLink)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByRole("link", addLink)).toBeInTheDocument();
  });
});
