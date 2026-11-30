import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { HorseComparison, type HorseComparisonProps } from "./horse-comparison";

const horses: HorseComparisonProps["horses"] = [
  {
    id: "1",
    name: "Artax",
    type: "horse",
    profile: { favouriteFood: "Carrots", physical: { height: 198.99, weight: null } },
  },
  { id: "2", name: "Epona", type: null, profile: null },
];

function cellsOf(rowHeader: string) {
  const row = screen.getByRole("rowheader", { name: rowHeader }).closest("tr")!;
  return [...row.querySelectorAll("td")].map((cell) => cell.textContent);
}

describe("HorseComparison", () => {
  it("shows each horse's stats in its own column, or '-' when it has none", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <HorseComparison
            horses={horses}
            ranges={{ height: { min: 150, max: 200 }, weight: { min: 400, max: 500 } }}
          />
        ),
      },
    ]);
    render(<Stub />);

    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Artax",
      "Epona",
    ]);
    expect(cellsOf("Type")).toEqual(["Horse", "-"]);
    expect(cellsOf("Favourite food")).toEqual(["Carrots", "-"]);
    expect(cellsOf("Height")).toEqual(["198.99 cm", "-"]);
    expect(cellsOf("Weight")).toEqual(["-", "-"]);
  });
});
