import { matchPath, redirect, useLocation, useNavigate, useNavigation } from "react-router";
import { z } from "zod";

import { getAllHorses } from "./services/horse/horse.server";

import type { Route } from "./+types/list-horses.route";
import { CompareTray } from "./ui/compare-tray/compare-tray";
import { HorseList } from "./ui/horse-list/horse-list";
import { pageParamSchema, paginate } from "./utils/paginate";
import { listHref, resolveSelection } from "./utils/selection";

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
  const requestedSelection = url.searchParams.getAll("selected");

  const horses = await getAllHorses();
  const { items, page, totalPages } = paginate(horses, requestedPage ?? 1, PAGE_SIZE);
  const selected = resolveSelection(horses, requestedSelection);

  if (page !== requestedPage || selected.length !== requestedSelection.length) {
    if (page === 1) url.searchParams.delete("page");
    else url.searchParams.set("page", String(page));
    url.searchParams.delete("selected");
    for (const { id } of selected) url.searchParams.append("selected", id);
    // Keep the pathname: React Router doesn't resolve search-only redirects
    // on client navigations, so `?page=2` would point at the `.data` URL.
    throw redirect(url.pathname + url.search);
  }

  return {
    horses: items.map(({ id, name }) => ({ id, name })),
    selected: selected.map(({ id, name }) => ({ id, name })),
    page,
    totalPages,
  };
}

// Reads the selection from the pending navigation when there is one, so a
// toggle made before the previous one finished loading builds on it.
function useSelectedIds() {
  const location = useLocation();
  const { location: pending } = useNavigation();
  const { search } = pending && matchPath("/horses", pending.pathname) ? pending : location;
  return new URLSearchParams(search).getAll("selected");
}

export default function ListHorses({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  // A pending selection only adds horses from this page to the loader's.
  const selected = resolveSelection(
    [...loaderData.selected, ...loaderData.horses],
    useSelectedIds(),
  );
  const selectedIds = selected.map(({ id }) => id);

  function toggle(id: string) {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((other) => other !== id)
      : [...selectedIds, id];
    void navigate(listHref(loaderData.page, next), { replace: true, preventScrollReset: true });
  }

  return (
    <main
      className={`container mx-auto max-w-xl space-y-6 px-4 pt-16 ${selected.length > 0 ? "pb-24" : "pb-4"}`}
    >
      <h1 className="text-2xl font-semibold">Horses</h1>
      <HorseList
        horses={loaderData.horses}
        page={loaderData.page}
        totalPages={loaderData.totalPages}
        selected={selectedIds}
        onToggle={toggle}
      />
      <CompareTray selected={selected} onRemove={toggle} />
    </main>
  );
}
