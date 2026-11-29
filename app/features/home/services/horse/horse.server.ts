import { env } from "~/shared/utils/env.server";

export async function getHorses() {
  const response = await fetch(`${env.API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }
  return response.json();
}
