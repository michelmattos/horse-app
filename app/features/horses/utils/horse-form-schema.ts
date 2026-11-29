import { z } from "zod";

function measurement(label: string) {
  return z
    .number({ error: `${label} must be a number` })
    .positive(`${label} must be greater than 0`)
    .optional();
}

// Conform's parseWithZod turns empty inputs into `undefined` and numeric
// strings into numbers before this schema runs.
export const horseFormSchema = z.object({
  name: z.string({ error: "Name is required" }).trim().min(1, "Name is required"),
  favouriteFood: z.string().trim().optional(),
  height: measurement("Height"),
  weight: measurement("Weight"),
});

export type HorseFormValues = z.infer<typeof horseFormSchema>;
