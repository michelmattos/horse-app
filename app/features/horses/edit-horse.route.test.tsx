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

// Playwright can't intercept the backend calls the server makes, and the real
// backend won't fail on demand, so these cases live here instead of in E2E.
describe("EditHorse", () => {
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
  // The backend accepts values the form rejects (e.g. a blank name), so the
  // action must not trust that the browser validated them.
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
    expect(puts).toEqual([]);
  });
});
