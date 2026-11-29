import { API_URL } from "~/config.server";

export async function getHorses() {
  const response = await fetch(`${API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }
  return response.json();
}
