import { useSyncExternalStore } from "react";
import { z } from "zod";

import type { Horse } from "../services/horse/horse.server";

export const MAX_SELECTED = 2;

export type SelectedHorse = Pick<Horse, "id" | "name">;

// The selection lives in session storage rather than the URL: history entries
// snapshot the URL, so browser Back would bring back an older selection.
const STORAGE_KEY = "horses:selected";

const storedSchema = z.array(z.object({ id: z.string(), name: z.string() })).max(MAX_SELECTED);

const NONE: SelectedHorse[] = [];
let selected: SelectedHorse[] | undefined;
const listeners = new Set<() => void>();

function load(): SelectedHorse[] {
  try {
    const result = storedSchema.safeParse(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]"));
    return result.success ? result.data : NONE;
  } catch {
    return NONE;
  }
}

function save(next: SelectedHorse[]) {
  selected = next;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable (e.g. blocked site data); keep the selection in memory.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSelection(): SelectedHorse[] {
  return useSyncExternalStore(
    subscribe,
    () => (selected ??= load()),
    () => NONE,
  );
}

export function toggleSelected(horse: SelectedHorse) {
  const current = (selected ??= load());
  if (current.some(({ id }) => id === horse.id)) removeSelected(horse.id);
  else if (current.length < MAX_SELECTED) save([...current, horse]);
}

export function removeSelected(id: string) {
  save((selected ??= load()).filter((horse) => horse.id !== id));
}

export function syncSelected(horses: readonly SelectedHorse[]) {
  const current = (selected ??= load());
  const next = current.map((pick) => ({
    id: pick.id,
    name: horses.find(({ id }) => id === pick.id)?.name ?? pick.name,
  }));
  if (next.some((pick, index) => pick.name !== current[index].name)) save(next);
}

export function compareHref(ids: readonly string[]): string {
  const search = new URLSearchParams(ids.map((id) => ["id", id]));
  return `/horses/compare?${search}`;
}
