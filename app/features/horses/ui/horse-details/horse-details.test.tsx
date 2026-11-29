import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HorseDetails } from "./horse-details";

function valueOf(label: string) {
  return screen.getByText(label).nextElementSibling;
}

describe("HorseDetails", () => {
  it("shows each field's value with its unit, or '-' when it has none", () => {
    render(
      <HorseDetails profile={{ favouriteFood: null, physical: { height: 198.99, weight: 400 } }} />,
    );

    expect(valueOf("Favourite food")).toHaveTextContent(/^-$/);
    expect(valueOf("Height")).toHaveTextContent(/^198\.99 cm$/);
    expect(valueOf("Weight")).toHaveTextContent(/^400 kg$/);
  });

  it("shows '-' for every field when the horse has no profile", () => {
    render(<HorseDetails profile={null} />);

    for (const label of ["Favourite food", "Height", "Weight"]) {
      expect(valueOf(label)).toHaveTextContent(/^-$/);
    }
  });
});
