import { Link } from "react-router";

import { getAllHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/compare-horses.route";
import { HorseComparison, type StatRange } from "./ui/horse-comparison/horse-comparison";
import { formatValue } from "./utils/format-value";

function statRange(values: readonly (number | null | undefined)[]): StatRange | null {
  const known = values.filter((value) => value != null);
  if (known.length === 0) return null;
  return { min: Math.min(...known), max: Math.max(...known) };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData
        ? loaderData.horses.map(({ name }) => formatValue(name)).join(" vs ")
        : "Compare horses",
    },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const ids = [params.firstId, params.secondId];
  if (params.firstId === params.secondId) {
    throw new Response("Horses not found", { status: 404 });
  }

  const horses = await getAllHorses();
  const compared = ids.flatMap((id) => horses.find((horse) => horse.id === id) ?? []);
  if (compared.length !== ids.length) {
    throw new Response("Horses not found", { status: 404 });
  }

  return {
    horses: compared,
    ranges: {
      height: statRange(horses.map(({ profile }) => profile?.physical?.height)),
      weight: statRange(horses.map(({ profile }) => profile?.physical?.weight)),
    },
  };
}

export default function CompareHorses({ loaderData }: Route.ComponentProps) {
  const { horses, ranges } = loaderData;

  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <Link to="/horses" className="inline-block text-blue-700 hover:underline dark:text-blue-500">
        Back to horses
      </Link>
      <h1 className="text-2xl font-semibold">Compare horses</h1>
      <HorseComparison horses={horses} ranges={ranges} />
    </main>
  );
}
