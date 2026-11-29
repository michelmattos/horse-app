import { describe, expect, it } from "vitest";

import { getAnimalType } from "./animal-type";

describe("getAnimalType", () => {
  it.each([
    [0, "pony"],
    [399.99, "pony"],
    [400, "horse"],
    [500.23, "horse"],
  ])("classifies %j kg as a %s", (weight, expected) => {
    expect(getAnimalType(weight)).toBe(expected);
  });

  it.each([null, undefined])("has no type for a %j weight", (weight) => {
    expect(getAnimalType(weight)).toBeNull();
  });
});
