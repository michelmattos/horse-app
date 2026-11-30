import { useRef } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router";

import { compareHref, MAX_SELECTED } from "../../utils/selection";

export interface CompareBarProps {
  selected: string[];
  onClear: () => void;
}

const BUTTON = "rounded-lg px-2.5 py-1.5 font-medium";
const PRIMARY = `${BUTTON} bg-blue-700 text-white dark:bg-blue-600`;

export function CompareBar({ selected, onClear }: CompareBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  if (selected.length === 0) return null;

  // Clearing unmounts the focused button, so hand focus to the list.
  function clear() {
    const page = barRef.current?.closest("main");
    flushSync(onClear);
    page?.querySelector<HTMLElement>('input[type="checkbox"]')?.focus();
  }

  return (
    <div ref={barRef} className="flex w-full items-center gap-2 text-sm sm:w-auto">
      <span className="mr-auto pr-1 text-gray-600 dark:text-gray-300">
        {selected.length} of {MAX_SELECTED} horses selected
      </span>
      <button
        type="button"
        onClick={clear}
        className={`${BUTTON} text-blue-700 hover:bg-blue-50 dark:text-blue-500 dark:hover:bg-gray-800`}
      >
        Clear
      </button>
      {selected.length === MAX_SELECTED ? (
        <Link
          to={compareHref(selected)}
          className={`${PRIMARY} hover:bg-blue-800 dark:hover:bg-blue-500`}
        >
          Compare
        </Link>
      ) : (
        <button type="button" disabled className={`${PRIMARY} opacity-40`}>
          Compare
        </button>
      )}
    </div>
  );
}
