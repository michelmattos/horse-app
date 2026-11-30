import { useState } from "react";

import type { Horse } from "../services/horse/horse.server";

export const MAX_SELECTED = 2;

export type SelectedHorse = Pick<Horse, "id" | "name">;

export function useSelection() {
  const [selected, setSelected] = useState<SelectedHorse[]>([]);

  function toggle(horse: SelectedHorse) {
    setSelected((current) => {
      if (current.some(({ id }) => id === horse.id)) {
        return current.filter(({ id }) => id !== horse.id);
      }
      return current.length < MAX_SELECTED ? [...current, horse] : current;
    });
  }

  function remove(id: string) {
    setSelected((current) => current.filter((horse) => horse.id !== id));
  }

  return { selected, toggle, remove };
}

export function compareHref(ids: readonly string[]): string {
  const search = new URLSearchParams(ids.map((id) => ["id", id]));
  return `/horses/compare?${search}`;
}
