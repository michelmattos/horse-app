import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import { getHorses } from "./horse.server";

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
