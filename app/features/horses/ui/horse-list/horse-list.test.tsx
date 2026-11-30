import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { HorseList } from "./horse-list";

const horses = [
  { id: "1", name: "Artax" },
  { id: "2", name: "Shadowfax" },
  { id: "3", name: "Epona" },
];

function renderPage(
  page: number,
  totalPages: number,
  selected: string[] = [],
  canSelectMore = true,
) {
  const Stub = createRoutesStub([
    {
      path: "/horses",
      Component: () => (
        <HorseList
          horses={horses}
          page={page}
          totalPages={totalPages}
          selected={selected}
          canSelectMore={canSelectMore}
          onToggle={() => {}}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/horses"]} />);
}

describe("HorseList", () => {
  it("links each horse to its page", () => {
    renderPage(1, 1);
    expect(screen.getByRole("link", { name: "Artax" })).toHaveAttribute("href", "/horses/1");
  });

  it("links to the adjacent pages", () => {
    renderPage(2, 3);

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/horses?page=1",
    );
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/horses?page=3");
  });

  it("does not link before the first page", () => {
    renderPage(1, 2);
    expect(screen.queryByRole("link", { name: "Previous" })).not.toBeInTheDocument();
  });

  it("does not link past the last page", () => {
    renderPage(2, 2);
    expect(screen.queryByRole("link", { name: "Next" })).not.toBeInTheDocument();
  });

  it("omits pagination when everything fits on one page", () => {
    renderPage(1, 1);
    expect(screen.queryByRole("navigation", { name: "Pagination" })).not.toBeInTheDocument();
  });

  it("only lets the selected horses be toggled once no more can be selected", () => {
    renderPage(1, 1, ["1", "3"], false);

    expect(screen.getByRole("checkbox", { name: "Compare Artax" })).toBeEnabled();
    expect(screen.getByRole("checkbox", { name: "Compare Epona" })).toBeEnabled();
    expect(screen.getByRole("checkbox", { name: "Compare Shadowfax" })).toBeDisabled();
  });
});
