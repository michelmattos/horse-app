import { Link } from "react-router";

import { getHorse } from "./services/horse/horse.server";

import type { Route } from "./+types/view-horse.route";
import { HorseDetails } from "./ui/horse-details/horse-details";
import { formatValue } from "./utils/format-value";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData ? formatValue(loaderData.horse.name) : "Horse" }];
}

export async function loader({ params }: Route.LoaderArgs) {
  return { horse: await getHorse(params.id) };
}

export default function ViewHorse({ loaderData }: Route.ComponentProps) {
  const { horse } = loaderData;

  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <Link to="/horses" className="inline-block text-blue-700 hover:underline dark:text-blue-500">
        Back to horses
      </Link>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{formatValue(horse.name)}</h1>
        <Link
          to={`/horses/${encodeURIComponent(horse.id)}/edit`}
          className="text-blue-700 hover:underline dark:text-blue-500"
        >
          Edit
        </Link>
      </div>
      <HorseDetails type={horse.type} profile={horse.profile} />
    </main>
  );
}
