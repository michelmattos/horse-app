export type AnimalType = "horse" | "pony";

const HORSE_MIN_WEIGHT_KG = 400;

export function getAnimalType(weight: number | null | undefined): AnimalType | null {
  if (weight == null) return null;
  return weight >= HORSE_MIN_WEIGHT_KG ? "horse" : "pony";
}
