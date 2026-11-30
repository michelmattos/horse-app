import { Link } from "react-router";

import type { Horse } from "../../services/horse/horse.server";
import { formatValue } from "../../utils/format-value";

export interface HorseListProps {
  horses: Pick<Horse, "id" | "name">[];
  page: number;
  totalPages: number;
}

export function HorseList({ horses, page, totalPages }: HorseListProps) {
  if (horses.length === 0) {
    return <p className="text-gray-600 dark:text-gray-300">No horses found.</p>;
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
        {horses.map((horse) => (
          <li key={horse.id}>
            <Link
              to={`/horses/${encodeURIComponent(horse.id)}`}
              className="block px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {formatValue(horse.name)}
            </Link>
          </li>
        ))}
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
