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

function renderComparison(
  compared: HorseComparisonProps["horses"],
  ranges: HorseComparisonProps["ranges"] = {
    height: { min: 150, max: 200 },
    weight: { min: 400, max: 500 },
  },
) {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <HorseComparison horses={compared} ranges={ranges} /> },
  ]);
  render(<Stub />);
}

function barWidthsOf(rowHeader: string) {
  const row = screen.getByRole("rowheader", { name: rowHeader }).closest("tr")!;
  return [...row.querySelectorAll<HTMLElement>("[aria-hidden] > div")].map((bar) =>
    parseFloat(bar.style.width),
  );
}

function withHeight(id: string, height: number): HorseComparisonProps["horses"][number] {
  return {
    id,
    name: id,
    type: null,
    profile: { favouriteFood: null, physical: { height, weight: null } },
  };
}

describe("HorseComparison", () => {
  it("shows each horse's stats in its own column, or '-' when it has none", () => {
    renderComparison(horses);

    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Artax",
      "Epona",
    ]);
    expect(cellsOf("Type")).toEqual(["horse", "-"]);
    expect(cellsOf("Favourite food")).toEqual(["Carrots", "-"]);
    expect(cellsOf("Height")).toEqual(["198.99 cm", "-"]);
    expect(cellsOf("Weight")).toEqual(["-", "-"]);
  });

  it("scales bars from a visible minimum to full width across the herd's range", () => {
    renderComparison([withHeight("a", 150), withHeight("b", 200)]);

    const [shortest, tallest] = barWidthsOf("Height");
    expect(shortest).toBeGreaterThan(0);
    expect(shortest).toBeLessThan(tallest);
    expect(tallest).toBe(100);
  });

  it("draws full bars when every horse has the same value", () => {
    renderComparison([withHeight("a", 180), withHeight("b", 180)], {
      height: { min: 180, max: 180 },
      weight: null,
    });

    expect(barWidthsOf("Height")).toEqual([100, 100]);
  });
});
