import { Link } from "react-router";

import type { Horse } from "../../services/horse/horse.server";
import { formatValue } from "../../utils/format-value";

export interface HorseListProps {
  horses: Pick<Horse, "id" | "name">[];
  page: number;
  totalPages: number;
  selected: string[];
  canSelectMore: boolean;
  onToggle: (id: string) => void;
}

export function HorseList({
  horses,
  page,
  totalPages,
  selected,
  canSelectMore,
  onToggle,
}: HorseListProps) {
  if (horses.length === 0) {
    return <p className="text-gray-600 dark:text-gray-300">No horses found.</p>;
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
        {horses.map((horse) => {
          const isSelected = selected.includes(horse.id);
          return (
            <li
              key={horse.id}
              className="flex first:rounded-t-2xl last:rounded-b-2xl hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <label className="flex shrink-0 items-center pr-1 pl-4">
                <input
                  type="checkbox"
                  value={horse.id}
                  checked={isSelected}
                  disabled={!isSelected && !canSelectMore}
                  onChange={() => onToggle(horse.id)}
                  className="size-4 accent-blue-700 disabled:opacity-40 dark:accent-blue-500"
                />
                <span className="sr-only">Compare {formatValue(horse.name)}</span>
              </label>
              <Link
                to={`/horses/${encodeURIComponent(horse.id)}`}
                className="block min-w-0 flex-1 px-3 py-3 break-words"
              >
                {formatValue(horse.name)}
              </Link>
            </li>
          );
        })}
      </ul>
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link
              to={`?page=${page - 1}`}
              className="text-blue-700 hover:underline dark:text-blue-500"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-gray-600 dark:text-gray-300">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              to={`?page=${page + 1}`}
              className="text-blue-700 hover:underline dark:text-blue-500"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
