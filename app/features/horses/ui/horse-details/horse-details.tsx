export interface HorseDetailsProps {
  profile: {
    favouriteFood: string | null;
    physical: { height: number | null; weight: number | null } | null;
  } | null;
}

export function HorseDetails({ profile }: HorseDetailsProps) {
  const fields = [
    { label: "Favourite food", value: profile?.favouriteFood },
    { label: "Height", value: profile?.physical?.height },
    { label: "Weight", value: profile?.physical?.weight },
  ];

  return (
    <dl className="divide-y divide-gray-200 rounded-2xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
      {fields.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-4 px-4 py-3">
          <dt className="text-gray-600 dark:text-gray-300">{label}</dt>
          <dd>{formatValue(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function formatValue(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value).trim();
  return text === "" ? "-" : text;
}
