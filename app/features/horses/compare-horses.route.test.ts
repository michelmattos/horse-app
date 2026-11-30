import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => vi.stubEnv("API_URL", "http://api.test"));

import { loader } from "./compare-horses.route";

function horse(id: string, height: number | null) {
  return { id, name: id, profile: { favouriteFood: null, physical: { height, weight: null } } };
}

function load(firstId: string, secondId: string) {
  return loader({ params: { firstId, secondId } } as Parameters<typeof loader>[0]);
}

afterEach(() => vi.unstubAllGlobals());

describe("compare-horses loader", () => {
  it("scales each stat across every horse, not just the compared ones", async () => {
    const herd = [horse("a", 150), horse("b", 180), horse("c", 210), horse("d", null)];
    vi.stubGlobal("fetch", async () => Response.json(herd));

    const { horses, ranges } = await load("b", "d");

    expect(horses.map(({ id }) => id)).toEqual(["b", "d"]);
    expect(ranges).toEqual({ height: { min: 150, max: 210 }, weight: null });
  });

  it("responds 404 when comparing a horse with itself", async () => {
    const response = await load("a", "a").catch((error: unknown) => error);

    expect(response).toBeInstanceOf(Response);
    expect((response as Response).status).toBe(404);
  });
});
