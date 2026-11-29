import { z } from "zod";

import { env } from "~/shared/utils/env.server";

const HorseSchema = z.object({
  id: z.string(),
  name: z.string(),
  profile: z.object({
    favouriteFood: z.string(),
    physical: z.object({ height: z.number(), weight: z.number() }),
  }),
});

export type Horse = z.infer<typeof HorseSchema>;

export async function getHorses(): Promise<Horse[]> {
  const response = await fetch(`${env.API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }

  const result = z.array(HorseSchema).safeParse(await response.json());
  if (!result.success) {
    console.error(`GET /horse returned an invalid response:\n${z.prettifyError(result.error)}`);
    throw new Response("Failed to load horses", { status: 500 });
  }
  return result.data;
}
