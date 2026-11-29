export const MAX_SELECTED = 2;

/** Keeps the horses the `ids` refer to, in `ids` order, skipping unknown and repeated ids. */
export function resolveSelection<T extends { id: string }>(
  horses: readonly T[],
  ids: readonly string[],
): T[] {
  const byId = new Map(horses.map((horse) => [horse.id, horse]));
  return [...new Set(ids)].flatMap((id) => byId.get(id) ?? []).slice(0, MAX_SELECTED);
}

export function listHref(page: number, selected: readonly string[]): string {
  const search = new URLSearchParams();
  if (page > 1) search.set("page", String(page));
  for (const id of selected) search.append("selected", id);
  const query = search.toString();
  return query ? `/horses?${query}` : "/horses";
}

export function compareHref(ids: readonly string[]): string {
  const search = new URLSearchParams(ids.map((id) => ["id", id]));
  return `/horses/compare?${search}`;
}
