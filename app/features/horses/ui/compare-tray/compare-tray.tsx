import { useRef } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router";

import { formatValue } from "../../utils/format-value";
import { compareHref, MAX_SELECTED, type SelectedHorse } from "../../utils/selection";

export interface CompareTrayProps {
  selected: SelectedHorse[];
  onRemove: (id: string) => void;
}

const BUTTON = "shrink-0 rounded-xl bg-blue-700 px-4 py-2 text-sm font-medium text-white";

export function CompareTray({ selected, onRemove }: CompareTrayProps) {
  const trayRef = useRef<HTMLElement>(null);

  if (selected.length === 0) return null;

  // The focused button unmounts, so hand focus to the other pick's button, or
  // once the tray is gone, to the horse's checkbox (or the first one when the
  // horse is on another page).
  function remove(id: string) {
    flushSync(() => onRemove(id));
    const next =
      trayRef.current?.querySelector<HTMLElement>("li button") ??
      document.querySelector<HTMLElement>(`input[type="checkbox"][value="${CSS.escape(id)}"]`) ??
      document.querySelector<HTMLElement>('input[type="checkbox"]');
    next?.focus();
  }

  const slots = Array.from({ length: MAX_SELECTED }, (_, index) => selected[index]);

  return (
    <section
      ref={trayRef}
      data-compare-tray
      aria-label="Comparison"
      className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white/95 backdrop-blur dark:border-gray-700 dark:bg-gray-950/95"
    >
      <div className="mx-auto flex max-w-xl items-center gap-2 px-4 py-3">
        <ul className="grid min-w-0 flex-1 grid-cols-2 gap-2">
          {slots.map((horse, index) =>
            horse ? (
              <li
                key={horse.id}
                className="flex h-10 min-w-0 items-center rounded-xl border border-gray-200 pl-3 dark:border-gray-700"
              >
                <span className="min-w-0 flex-1 truncate text-sm">{formatValue(horse.name)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${formatValue(horse.name)}`}
                  onClick={() => remove(horse.id)}
                  className="grid size-10 shrink-0 place-items-center rounded-xl text-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                >
                  ×
                </button>
              </li>
            ) : (
              <li
                key={`empty-${index}`}
                aria-hidden="true"
                className="h-10 rounded-xl border border-dashed border-gray-300 dark:border-gray-600"
              />
            ),
          )}
        </ul>
        {selected.length === MAX_SELECTED ? (
          <Link
            to={compareHref(selected.map(({ id }) => id))}
            className={`${BUTTON} hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500`}
          >
            Compare
          </Link>
        ) : (
          <button type="button" disabled className={`${BUTTON} opacity-40 dark:bg-blue-600`}>
            Compare
          </button>
        )}
      </div>
    </section>
  );
}
