import type { Horse } from "../services/horse/horse.server";

export const ANIMAL_TYPE_LABELS: Record<NonNullable<Horse["type"]>, string> = {
  horse: "Horse",
  pony: "Pony",
};
