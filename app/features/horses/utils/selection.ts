export const MAX_SELECTED = 2;

export type SelectionAction = { type: "toggle"; id: string } | { type: "clear" };

export function selectionReducer(selected: string[], action: SelectionAction): string[] {
  switch (action.type) {
    case "toggle":
      if (selected.includes(action.id)) return selected.filter((id) => id !== action.id);
      return selected.length < MAX_SELECTED ? [...selected, action.id] : selected;
    case "clear":
      return [];
  }
}

export function compareHref(ids: readonly string[]): string {
  const search = new URLSearchParams(ids.map((id) => ["id", id]));
  return `/horses/compare?${search}`;
}
