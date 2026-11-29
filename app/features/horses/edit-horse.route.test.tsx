import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import EditHorse, { action, loader } from "./edit-horse.route";

const horse = {
  id: "1",
  name: "Artax",
  profile: { favouriteFood: "Carrots", physical: { height: 198.99, weight: 400 } },
};

function stubApi(answerPut: () => Response = () => Response.json(horse)) {
  const puts: unknown[] = [];
  vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
    if (init?.method !== "PUT") return Response.json(horse);
    puts.push(JSON.parse(String(init.body)));
    return answerPut();
  });
  return puts;
}

function renderEditPage() {
  const Stub = createRoutesStub([
    {
      path: "/horses/:id/edit",
      Component: EditHorse,
      // The stub's args are typed for any route, so they lack the typed `id` param.
      loader: (args) => loader(args as Parameters<typeof loader>[0]),
      action: (args) => action(args as Parameters<typeof action>[0]),
    },
    { path: "/horses/:id", Component: () => <h1>Horse page</h1> },
  ]);
  render(<Stub initialEntries={["/horses/1/edit"]} />);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("EditHorse", () => {
  it("shows validation errors as fields are left and blocks saving", async () => {
    const puts = stubApi();
    const user = userEvent.setup();
    renderEditPage();

    await user.clear(await screen.findByLabelText("Name"));
    await user.clear(screen.getByLabelText("Height (cm)"));
    await user.type(screen.getByLabelText("Height (cm)"), "180cm");
    await user.clear(screen.getByLabelText("Weight (kg)"));
    await user.type(screen.getByLabelText("Weight (kg)"), "-5");
    await user.tab();

    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Name is required");
    expect(screen.getByLabelText("Height (cm)")).toHaveAccessibleDescription(
      "Height must be a number",
    );
    expect(screen.getByLabelText("Weight (kg)")).toHaveAccessibleDescription(
      "Weight must be greater than 0",
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(puts).toEqual([]);
  });

  it("saves the edited horse, clearing emptied fields, and opens its page", async () => {
    const puts = stubApi();
    const user = userEvent.setup();
    renderEditPage();

    await user.clear(await screen.findByLabelText("Name"));
    await user.type(screen.getByLabelText("Name"), "  Artax II ");
    await user.clear(screen.getByLabelText("Favourite food"));
    await user.clear(screen.getByLabelText("Height (cm)"));
    await user.type(screen.getByLabelText("Height (cm)"), "200.5");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("heading", { name: "Horse page" })).toBeInTheDocument();
    expect(puts).toEqual([
      {
        name: "Artax II",
        profile: { favouriteFood: null, physical: { height: 200.5, weight: 400 } },
      },
    ]);
  });

  it("shows the API's error after submitting and keeps the entered values", async () => {
    stubApi(() => new Response("Must provide a name", { status: 400 }));
    const user = userEvent.setup();
    renderEditPage();

    await user.type(await screen.findByLabelText("Name"), " II");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Must provide a name");
    expect(screen.getByLabelText("Name")).toHaveValue("Artax II");
  });
});

describe("action", () => {
  // Covers submissions that skip client validation, e.g. before hydration.
  it("rejects invalid values without calling the API", async () => {
    const puts = stubApi();
    const formData = new FormData();
    formData.set("name", "   ");
    formData.set("height", "tall");

    const result = await action({
      request: new Request("http://app.test/horses/1/edit", { method: "POST", body: formData }),
      params: { id: "1" },
    } as Parameters<typeof action>[0]);

    expect(result.init?.status).toBe(400);
    expect(result.data.error).toEqual({
      name: ["Name is required"],
      height: ["Height must be a number"],
    });
    expect(puts).toEqual([]);
  });
});
