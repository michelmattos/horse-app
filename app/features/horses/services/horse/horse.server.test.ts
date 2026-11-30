import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import { createHorse, getHorse, getAllHorses, updateHorse } from "./horse.server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("getAllHorses", () => {
  it("responds 500 and logs the error when the backend breaks the contract", async () => {
    const brokenHorse = { id: "1", name: "Artax", profile: { favouriteFood: "Carrots" } };
    vi.stubGlobal("fetch", async () => Response.json([brokenHorse]));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(getAllHorses()).rejects.toMatchObject({ status: 500 });
    expect(log).toHaveBeenCalledWith(expect.stringContaining("profile.physical"));
  });
});

describe("getHorse", () => {
  it.each([
    null,
    { favouriteFood: null, physical: null },
    { favouriteFood: null, physical: { height: null, weight: null } },
  ])("accepts a horse with profile %j", async (profile) => {
    const horse = { id: "1", name: "Artax", profile };
    vi.stubGlobal("fetch", async () => Response.json(horse));

    await expect(getHorse("1")).resolves.toEqual({ ...horse, type: null });
  });

  it.each([
    [0, "pony"],
    [399.99, "pony"],
    [400, "horse"],
    [500.23, "horse"],
  ])("classifies a %j kg horse as a %s", async (weight, type) => {
    const profile = { favouriteFood: null, physical: { height: null, weight } };
    vi.stubGlobal("fetch", async () => Response.json({ id: "1", name: "Artax", profile }));

    await expect(getHorse("1")).resolves.toMatchObject({ type });
  });

  it.each([400, 404])("responds 404 when the backend answers %i", async (status) => {
    vi.stubGlobal("fetch", async () => new Response(null, { status }));

    await expect(getHorse("unknown")).rejects.toMatchObject({ status: 404 });
  });
});

describe("createHorse", () => {
  // The add page redirects to the returned id, so anything else must not be
  // treated as a new horse.
  it.each([
    ["an empty id", () => Response.json("")],
    ["a path segment", () => Response.json("..")],
    ["a non-JSON body", () => new Response("not json")],
  ])("responds 500 when the backend answers with %s", async (_case, answer) => {
    vi.stubGlobal("fetch", async () => answer());
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(createHorse({ name: "Artax" })).rejects.toMatchObject({ status: 500 });
    expect(log).toHaveBeenCalledWith(expect.stringContaining("PUT /horse returned an invalid"));
  });
});

describe("updateHorse", () => {
  it.each([
    ["the backend fails", async () => new Response("boom", { status: 500 })],
    ["the backend is unreachable", async () => Promise.reject(new TypeError("fetch failed"))],
    [
      "the backend rejects the request body",
      async () =>
        Response.json({ title: "One or more validation errors occurred." }, { status: 400 }),
    ],
  ])("returns a generic error when %s", async (_case, answer) => {
    vi.stubGlobal("fetch", answer);
    vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(updateHorse("1", { name: "Artax" })).resolves.toEqual({
      ok: false,
      error: "Could not save the horse. Please try again.",
      status: 502,
    });
  });

  it("responds 404 when the horse no longer exists", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));

    await expect(updateHorse("1", { name: "Artax" })).rejects.toMatchObject({ status: 404 });
  });
});
