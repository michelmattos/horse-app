import { env } from "~/shared/utils/env.server";

export interface Horse {
  id: string;
  name: string;
  profile: {
    favouriteFood: string;
    physical: { height: number; weight: number };
  };
}

export async function getHorses(): Promise<Horse[]> {
  const response = await fetch(`${env.API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }
  return response.json();
}
