import { z } from "zod";

import { env } from "~/shared/utils/env.server";

const HORSE_MIN_WEIGHT_KG = 400;

// The backend only requires `name`: it stores and returns `null` for any
// profile field a horse was created without.
const HorseSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    profile: z
      .object({
        favouriteFood: z.string().nullable(),
        physical: z
          .object({ height: z.number().nullable(), weight: z.number().nullable() })
          .nullable(),
      })
      .nullable(),
  })
  // `type` isn't part of the backend contract: strip it before sending a horse back.
  .transform((horse) => ({ ...horse, type: animalType(horse.profile?.physical?.weight) }));

export type Horse = z.infer<typeof HorseSchema>;

function animalType(weight: number | null | undefined): "horse" | "pony" | null {
  if (weight == null) return null;
  return weight >= HORSE_MIN_WEIGHT_KG ? "horse" : "pony";
}

export async function getAllHorses(): Promise<Horse[]> {
  const response = await fetch(`${env.API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }
  return parseResponse(z.array(HorseSchema), response, "GET /horse", "Failed to load horses");
}

export async function getHorse(id: string): Promise<Horse> {
  const response = await fetch(`${env.API_URL}/horse/${encodeURIComponent(id)}`);
  // The backend answers 400 for ids that aren't GUIDs and 404 for unknown ones.
  if (response.status === 400 || response.status === 404) {
    throw new Response("Horse not found", { status: 404 });
  }
  if (!response.ok) {
    throw new Response("Failed to load horse", { status: 502 });
  }
  return parseResponse(HorseSchema, response, "GET /horse/{id}", "Failed to load horse");
}

export interface HorseUpdate {
  name: string;
  favouriteFood?: string;
  height?: number;
  weight?: number;
}

export type UpdateHorseResult = { ok: true } | { ok: false; error: string; status: 400 | 502 };

const SAVE_FAILED = "Could not save the horse. Please try again.";

export async function updateHorse(id: string, update: HorseUpdate): Promise<UpdateHorseResult> {
  let response: Response;
  try {
    response = await fetch(`${env.API_URL}/horse/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      // PUT replaces the whole horse, so cleared fields must be sent as null.
      body: JSON.stringify({
        name: update.name,
        profile: {
          favouriteFood: update.favouriteFood || null,
          physical: { height: update.height ?? null, weight: update.weight ?? null },
        },
      }),
    });
  } catch (error) {
    console.error("PUT /horse/{id} failed:", error);
    return { ok: false, error: SAVE_FAILED, status: 502 };
  }

  if (response.status === 404) {
    throw new Response("Horse not found", { status: 404 });
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`PUT /horse/{id} answered ${response.status}: ${body}`);
    // The backend explains its own validation rules (e.g. "Must provide a
    // name") as plain text; anything else isn't meant for users.
    const isMessage =
      response.status === 400 && response.headers.get("Content-Type")?.startsWith("text/plain");
    return isMessage && body
      ? { ok: false, error: body, status: 400 }
      : { ok: false, error: SAVE_FAILED, status: 502 };
  }

  return { ok: true };
}

async function parseResponse<T extends z.ZodType>(
  schema: T,
  response: Response,
  endpoint: string,
  failureMessage: string,
): Promise<z.infer<T>> {
  const result = schema.safeParse(await response.json());
  if (!result.success) {
    console.error(`${endpoint} returned an invalid response:\n${z.prettifyError(result.error)}`);
    throw new Response(failureMessage, { status: 500 });
  }
  return result.data;
}
