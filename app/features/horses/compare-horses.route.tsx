import { Link } from "react-router";

import { getAllHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/compare-horses.route";
import { HorseComparison } from "./ui/horse-comparison/horse-comparison";
import { formatValue } from "./utils/format-value";
import { listHref, MAX_SELECTED, resolveSelection } from "./utils/selection";
import { statRange } from "./utils/stat-scale";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData
        ? loaderData.horses.map(({ name }) => formatValue(name)).join(" vs ")
        : "Compare horses",
    },
  ];
}

export async function loader({ url }: Route.LoaderArgs) {
  const ids = url.searchParams.getAll("id");
  const horses = await getAllHorses();
  const compared = resolveSelection(horses, ids);

  if (ids.length !== MAX_SELECTED || compared.length !== MAX_SELECTED) {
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
      <Link
        to={listHref(
          1,
          horses.map(({ id }) => id),
        )}
        className="inline-block text-blue-700 hover:underline dark:text-blue-500"
      >
        Back to horses
      </Link>
      <h1 className="text-2xl font-semibold">Compare horses</h1>
      <HorseComparison horses={horses} ranges={ranges} />
    </main>
  );
}
