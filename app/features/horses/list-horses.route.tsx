import { redirect } from "react-router";

import { getHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/list-horses.route";
import { HorseList } from "./ui/horse-list/horse-list";
import { paginate, parsePage } from "./utils/paginate";

const PAGE_SIZE = 10;

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Horses" }];
}

export async function loader(args: Route.LoaderArgs) {
  // Copy the normalized `url`: `request.url` is `/horses/_.data?...` on client
  // navigations, and redirecting there would 404.
  const url = new URL(args.url);
  const requested = url.searchParams.get("page");
  const requestedPage = requested === null ? 1 : parsePage(requested);

  // The API is not paginated: fetch everything here, on the server, and send
  // the client only the current page with the fields it renders.
  const { items, page, totalPages } = paginate(await getHorses(), requestedPage ?? 1, PAGE_SIZE);

  // Invalid or out-of-range page: redirect so the URL matches the page shown.
  if (page !== requestedPage) {
    if (page === 1) url.searchParams.delete("page");
    else url.searchParams.set("page", String(page));
    throw redirect(url.pathname + url.search);
  }

  return {
    horses: items.map(({ id, name }) => ({ id, name })),
    page,
    totalPages,
  };
}

export default function ListHorses({ loaderData }: Route.ComponentProps) {
  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <h1 className="text-2xl font-semibold">Horses</h1>
      <HorseList {...loaderData} />
    </main>
  );
}
