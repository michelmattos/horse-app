import type { Horse } from "../services/horse/horse.server";

export const MAX_SELECTED = 2;

export type SelectedHorse = Pick<Horse, "id" | "name">;

export type SelectionAction =
  | { type: "toggle"; horse: SelectedHorse }
  | { type: "remove"; id: string };

export function selectionReducer(
  selected: SelectedHorse[],
  action: SelectionAction,
): SelectedHorse[] {
  switch (action.type) {
    case "toggle":
      if (selected.some(({ id }) => id === action.horse.id)) {
        return selected.filter(({ id }) => id !== action.horse.id);
      }
      return selected.length < MAX_SELECTED ? [...selected, action.horse] : selected;
    case "remove":
      return selected.filter(({ id }) => id !== action.id);
  }
}

export function compareHref(ids: readonly string[]): string {
  const search = new URLSearchParams(ids.map((id) => ["id", id]));
  return `/horses/compare?${search}`;
}
