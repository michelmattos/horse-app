import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Welcome } from "./welcome";

describe("Welcome", () => {
  it("renders links to the React Router resources", () => {
    render(<Welcome />);

    expect(screen.getByRole("link", { name: "React Router Docs" })).toHaveAttribute(
      "href",
      "https://reactrouter.com/docs",
    );
    expect(screen.getByRole("link", { name: "Join Discord" })).toBeInTheDocument();
  });
});
