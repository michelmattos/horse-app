import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HorseDetails } from "./horse-details";

function valueOf(label: string) {
  return screen.getByText(label).nextElementSibling;
}

describe("HorseDetails", () => {
  it("shows each field's value with its unit, or '-' when it has none", () => {
    render(
      <HorseDetails
        type="horse"
        profile={{ favouriteFood: null, physical: { height: 198.99, weight: 400 } }}
      />,
    );

    expect(valueOf("Type")).toHaveTextContent(/^Horse$/);
    expect(valueOf("Favourite food")).toHaveTextContent(/^-$/);
    expect(valueOf("Height")).toHaveTextContent(/^198\.99 cm$/);
    expect(valueOf("Weight")).toHaveTextContent(/^400 kg$/);
  });

  it("shows a pony's type as 'Pony'", () => {
    render(<HorseDetails type="pony" profile={null} />);

    expect(valueOf("Type")).toHaveTextContent(/^Pony$/);
  });

  it("shows '-' for every field when the horse has no profile", () => {
    render(<HorseDetails type={null} profile={null} />);

    for (const label of ["Type", "Favourite food", "Height", "Weight"]) {
      expect(valueOf(label)).toHaveTextContent(/^-$/);
    }
  });
});
