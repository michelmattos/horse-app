import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import { getHorse, getAllHorses } from "./horse.server";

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

  it("derives the horse's type from its weight", async () => {
    const pony = { favouriteFood: null, physical: { height: 120, weight: 250 } };
    vi.stubGlobal("fetch", async () => Response.json({ id: "1", name: "Pebble", profile: pony }));

    await expect(getHorse("1")).resolves.toMatchObject({ type: "pony" });
  });

  it.each([400, 404])("responds 404 when the backend answers %i", async (status) => {
    vi.stubGlobal("fetch", async () => new Response(null, { status }));

    await expect(getHorse("unknown")).rejects.toMatchObject({ status: 404 });
  });
});
