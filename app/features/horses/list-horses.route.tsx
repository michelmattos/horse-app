import { useReducer, useSyncExternalStore } from "react";
import { redirect } from "react-router";
import { z } from "zod";

import { getAllHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/list-horses.route";
import { ButtonLink } from "./ui/button/button";
import { CompareBar } from "./ui/compare-bar/compare-bar";
import { HorseList } from "./ui/horse-list/horse-list";
import { pageParamSchema, paginate } from "./utils/paginate";

const PAGE_SIZE = 10;
const MAX_SELECTED = 2;

type SelectionAction = { type: "toggle"; id: string } | { type: "clear" };

const noSubscription = () => () => {};

function selectionReducer(selected: string[], action: SelectionAction): string[] {
  switch (action.type) {
    case "toggle":
      if (selected.includes(action.id)) return selected.filter((id) => id !== action.id);
      return selected.length < MAX_SELECTED ? [...selected, action.id] : selected;
    case "clear":
      return [];
  }
}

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
  // Server-rendered checkboxes can be ticked before hydration, but React then
  // discards those picks, so keep them disabled until it has hydrated.
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="text-2xl font-semibold">Horses</h1>
        <CompareBar
          selected={selected}
          max={MAX_SELECTED}
          onClear={() => dispatch({ type: "clear" })}
          idleAction={
            <ButtonLink to="/horses/add" variant="ghost">
              Add horse
            </ButtonLink>
          }
        />
      </div>
      <HorseList
        horses={loaderData.horses}
        page={loaderData.page}
        totalPages={loaderData.totalPages}
        selected={selected}
        canSelectMore={hydrated && selected.length < MAX_SELECTED}
        onToggle={(id) => dispatch({ type: "toggle", id })}
      />
    </main>
  );
}
