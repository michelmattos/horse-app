import { type AnimalType, getAnimalType } from "../../utils/animal-type";
import { formatValue } from "../../utils/format-value";

const ANIMAL_TYPE_LABELS: Record<AnimalType, string> = { horse: "Horse", pony: "Pony" };

export interface HorseDetailsProps {
  profile: {
    favouriteFood: string | null;
    physical: { height: number | null; weight: number | null } | null;
  } | null;
}

export function HorseDetails({ profile }: HorseDetailsProps) {
  const type = getAnimalType(profile?.physical?.weight);
  const fields = [
    { label: "Type", value: type && ANIMAL_TYPE_LABELS[type] },
    { label: "Favourite food", value: profile?.favouriteFood },
    // The backend doesn't state units; its values fit centimetres and kilograms.
    { label: "Height", value: profile?.physical?.height, unit: "cm" },
    { label: "Weight", value: profile?.physical?.weight, unit: "kg" },
  ];

  return (
    <dl className="divide-y divide-gray-200 rounded-2xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
      {fields.map(({ label, value, unit }) => (
        <div key={label} className="flex justify-between gap-4 px-4 py-3">
          <dt className="text-gray-600 dark:text-gray-300">{label}</dt>
          <dd>{formatValue(value, unit)}</dd>
        </div>
      ))}
    </dl>
  );
}
