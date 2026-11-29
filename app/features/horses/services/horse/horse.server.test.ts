import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import { getHorse, getHorses } from "./horse.server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("getHorses", () => {
  it("responds 500 and logs the error when the backend breaks the contract", async () => {
    const brokenHorse = { id: "1", name: "Artax", profile: { favouriteFood: "Carrots" } };
    vi.stubGlobal("fetch", async () => Response.json([brokenHorse]));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(getHorses()).rejects.toMatchObject({ status: 500 });
    expect(log).toHaveBeenCalledWith(expect.stringContaining("profile.physical"));
  });
});

describe("getHorse", () => {
  it("accepts a horse created without profile data", async () => {
    const horse = {
      id: "1",
      name: "Artax",
      profile: { favouriteFood: null, physical: { height: 150, weight: null } },
    };
    vi.stubGlobal("fetch", async () => Response.json(horse));

    await expect(getHorse("1")).resolves.toEqual(horse);
  });

  it.each([400, 404])("responds 404 when the backend answers %i", async (status) => {
    vi.stubGlobal("fetch", async () => new Response(null, { status }));

    await expect(getHorse("unknown")).rejects.toMatchObject({ status: 404 });
  });
});
