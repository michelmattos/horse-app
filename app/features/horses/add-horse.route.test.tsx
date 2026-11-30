import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import AddHorse, { action } from "./add-horse.route";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// Playwright can't intercept the backend calls the server makes, and the real
// backend won't fail on demand, so these cases live here instead of in E2E.
describe("AddHorse", () => {
  it("shows the API's error after submitting and keeps the entered values", async () => {
    vi.stubGlobal("fetch", async () => new Response("Must provide a name", { status: 400 }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Stub = createRoutesStub([
      {
        path: "/horses/add",
        Component: AddHorse,
        action: (args) => action(args as Parameters<typeof action>[0]),
      },
    ]);
    const user = userEvent.setup();
    render(<Stub initialEntries={["/horses/add"]} />);

    await user.type(screen.getByLabelText("Name"), "Artax");
    await user.click(screen.getByRole("button", { name: "Add horse" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Must provide a name");
    expect(screen.getByLabelText("Name")).toHaveValue("Artax");
  });
});

describe("action", () => {
  // The backend saves a blank name, so the action must not trust that the
  // browser validated it.
  it("rejects invalid values without calling the API", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    vi.stubGlobal("fetch", fetch);
    const formData = new FormData();
    formData.set("name", "   ");

    const result = await action({
      request: new Request("http://app.test/horses/add", { method: "POST", body: formData }),
    } as Parameters<typeof action>[0]);

    expect(result.init?.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
});
