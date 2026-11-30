import { z } from "zod";

import { env } from "~/shared/utils/env.server";

import type { HorseFormValues } from "../../utils/horse-form-schema";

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

type SaveHorseFailure = { ok: false; error: string; status: 400 | 502 };

export type CreateHorseResult = { ok: true; id: string } | SaveHorseFailure;

export type UpdateHorseResult = { ok: true } | SaveHorseFailure;

const SAVE_FAILED = "Could not save the horse. Please try again.";

export async function createHorse(values: HorseFormValues): Promise<CreateHorseResult> {
  const sent = await sendHorse(`${env.API_URL}/horse`, values, "PUT /horse");
  if (!sent.ok) return sent;
  if (!sent.response.ok) return saveFailure(sent.response, "PUT /horse");

  return {
    ok: true,
    id: await parseResponse(z.guid(), sent.response, "PUT /horse", SAVE_FAILED),
  };
}

export async function updateHorse(id: string, values: HorseFormValues): Promise<UpdateHorseResult> {
  const url = `${env.API_URL}/horse/${encodeURIComponent(id)}`;
  const sent = await sendHorse(url, values, "PUT /horse/{id}");
  if (!sent.ok) return sent;
  if (sent.response.status === 404) {
    throw new Response("Horse not found", { status: 404 });
  }
  if (!sent.response.ok) return saveFailure(sent.response, "PUT /horse/{id}");

  return { ok: true };
}

async function sendHorse(
  url: string,
  values: HorseFormValues,
  endpoint: string,
): Promise<{ ok: true; response: Response } | SaveHorseFailure> {
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      // PUT replaces the whole horse, so cleared fields must be sent as null.
      body: JSON.stringify({
        name: values.name,
        profile: {
          favouriteFood: values.favouriteFood || null,
          physical: { height: values.height ?? null, weight: values.weight ?? null },
        },
      }),
    });
    return { ok: true, response };
  } catch (error) {
    console.error(`${endpoint} failed:`, error);
    return { ok: false, error: SAVE_FAILED, status: 502 };
  }
}

async function saveFailure(response: Response, endpoint: string): Promise<SaveHorseFailure> {
  const body = await response.text().catch(() => "");
  console.error(`${endpoint} answered ${response.status}: ${body}`);
  // The backend explains its own validation rules (e.g. "Must provide a
  // name") as plain text; anything else isn't meant for users.
  const isMessage =
    response.status === 400 && response.headers.get("Content-Type")?.startsWith("text/plain");
  return isMessage && body
    ? { ok: false, error: body, status: 400 }
    : { ok: false, error: SAVE_FAILED, status: 502 };
}

async function parseResponse<T extends z.ZodType>(
  schema: T,
  response: Response,
  endpoint: string,
  failureMessage: string,
): Promise<z.infer<T>> {
  // A body that isn't JSON breaks the contract too, so log it the same way.
  const result = schema.safeParse(await response.json().catch(() => undefined));
  if (!result.success) {
    console.error(`${endpoint} returned an invalid response:\n${z.prettifyError(result.error)}`);
    throw new Response(failureMessage, { status: 500 });
  }
  return result.data;
}
