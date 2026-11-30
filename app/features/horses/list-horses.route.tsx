import { useReducer } from "react";
import { redirect } from "react-router";
import { z } from "zod";

import { getAllHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/list-horses.route";
import { CompareTray } from "./ui/compare-tray/compare-tray";
import { HorseList } from "./ui/horse-list/horse-list";
import { pageParamSchema, paginate } from "./utils/paginate";
import { selectionReducer } from "./utils/selection";

const PAGE_SIZE = 10;

const searchParamsSchema = z.object({ page: pageParamSchema });

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Horses" }];
}

export async function loader(args: Route.LoaderArgs) {
  // Copy the normalized `url`: `request.url` is `/horses/_.data?...` on client
  // navigations, and redirecting there would 404.
  const url = new URL(args.url);
  const search = searchParamsSchema.safeParse(Object.fromEntries(url.searchParams));
  const requestedPage = search.success ? search.data.page : undefined;

  const { items, page, totalPages } = paginate(await getAllHorses(), requestedPage ?? 1, PAGE_SIZE);

  if (page !== requestedPage) {
    if (page === 1) url.searchParams.delete("page");
    else url.searchParams.set("page", String(page));
    // Keep the pathname: React Router doesn't resolve search-only redirects
    // on client navigations, so `?page=2` would point at the `.data` URL.
    throw redirect(url.pathname + url.search);
  }

  return {
    horses: items.map(({ id, name }) => ({ id, name })),
    page,
    totalPages,
  };
}

export default function ListHorses({ loaderData }: Route.ComponentProps) {
  // Paging keeps this route mounted, so the picks last until the user leaves the list.
  const [selected, dispatch] = useReducer(selectionReducer, []);

  return (
    <main
      className={`container mx-auto max-w-xl space-y-6 px-4 pt-16 ${selected.length > 0 ? "pb-24" : "pb-4"}`}
    >
      <h1 className="text-2xl font-semibold">Horses</h1>
      <HorseList
        horses={loaderData.horses}
        page={loaderData.page}
        totalPages={loaderData.totalPages}
        selected={selected.map(({ id }) => id)}
        onToggle={(horse) => dispatch({ type: "toggle", horse })}
      />
      <CompareTray selected={selected} onRemove={(id) => dispatch({ type: "remove", id })} />
    </main>
  );
}
