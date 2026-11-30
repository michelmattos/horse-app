import { Link } from "react-router";

import type { Horse } from "../../services/horse/horse.server";
import { formatValue } from "../../utils/format-value";

type ComparedHorse = Pick<Horse, "id" | "name" | "type" | "profile">;

export interface StatRange {
  min: number;
  max: number;
}

// Keeps the smallest value in the range visible as a bar rather than an empty track.
const MIN_WIDTH = 6;

/** Width in percent of a bar for `value`, scaled from the range's minimum to its maximum. */
function barWidth(value: number, { min, max }: StatRange): number {
  if (max === min) return 100;
  return MIN_WIDTH + ((100 - MIN_WIDTH) * (value - min)) / (max - min);
}

const LABEL_CLASS =
  "py-3 pr-2 pl-4 text-left font-normal break-words text-gray-600 dark:text-gray-300";

const TEXT_ROWS = [
  { label: "Type", valueOf: (horse: ComparedHorse) => horse.type, className: "capitalize" },
  { label: "Favourite food", valueOf: (horse: ComparedHorse) => horse.profile?.favouriteFood },
];

export interface HorseComparisonProps {
  horses: readonly [ComparedHorse, ComparedHorse];
  /** Range of each stat across all horses, so bar lengths are comparable between pages. */
  ranges: { height: StatRange | null; weight: StatRange | null };
}

const BAR_COLORS = ["bg-blue-600 dark:bg-blue-400", "bg-orange-500 dark:bg-orange-400"];

// The first horse's column mirrors the second's so their bars meet in the
// middle. Both must keep the same padding so equal widths mean equal values.
function columnClass(index: number) {
  return index === 0 ? "py-3 pr-px pl-2 text-right sm:pl-4" : "py-3 pr-2 pl-px text-left sm:pr-4";
}

function valueClass(index: number) {
  return index === 0 ? "pr-2 sm:pr-3" : "pl-2 sm:pl-3";
}

export function HorseComparison({ horses, ranges }: HorseComparisonProps) {
  const stats = [
    {
      label: "Height",
      unit: "cm",
      range: ranges.height,
      valueOf: (horse: ComparedHorse) => horse.profile?.physical?.height,
    },
    {
      label: "Weight",
      unit: "kg",
      range: ranges.weight,
      valueOf: (horse: ComparedHorse) => horse.profile?.physical?.weight,
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700">
      <table className="w-full table-fixed text-sm sm:text-base">
        <colgroup>
          <col className="w-[30%]" />
          <col />
          <col />
        </colgroup>
        <thead className="border-b border-gray-200 dark:border-gray-700">
          <tr>
            <td>
              <span className="sr-only">Stat</span>
            </td>
            {horses.map((horse, index) => (
              <th key={horse.id} scope="col" className={`${columnClass(index)} font-semibold`}>
                <Link
                  to={`/horses/${encodeURIComponent(horse.id)}`}
                  className={`${valueClass(index)} block break-words text-blue-700 hover:underline dark:text-blue-500`}
                >
                  {formatValue(horse.name)}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {TEXT_ROWS.map(({ label, valueOf, className = "" }) => (
            <tr key={label}>
              <th scope="row" className={LABEL_CLASS}>
                {label}
              </th>
              {horses.map((horse, index) => (
                <td key={horse.id} className={columnClass(index)}>
                  <div className={`${valueClass(index)} break-words ${className}`}>
                    {formatValue(valueOf(horse))}
                  </div>
                </td>
              ))}
            </tr>
          ))}
          {stats.map(({ label, unit, range, valueOf }) => (
            <tr key={label}>
              <th scope="row" className={LABEL_CLASS}>
                {label}
              </th>
              {horses.map((horse, index) => {
                const value = valueOf(horse);
                return (
                  <td key={horse.id} className={columnClass(index)}>
                    <div className={`${valueClass(index)} break-words tabular-nums`}>
                      {formatValue(value, unit)}
                    </div>
                    <div
                      aria-hidden="true"
                      className={`mt-2 flex h-2 overflow-hidden bg-gray-100 dark:bg-gray-800 ${index === 0 ? "justify-end rounded-l-full" : "rounded-r-full"}`}
                    >
                      {value != null && range && (
                        <div
                          className={`h-full ${BAR_COLORS[index]}`}
                          style={{ width: `${barWidth(value, range)}%` }}
                        />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
