import type { ReactNode } from "react";

import { Button, ButtonLink } from "../button/button";

export interface CompareBarProps {
  selected: string[];
  max: number;
  onClear: () => void;
  idleAction?: ReactNode;
}

// Stays mounted while empty so the list doesn't shift when the first horse is
// picked, and so screen readers announce the count (a live region added
// together with its text isn't announced).
export function CompareBar({ selected, max, onClear, idleAction }: CompareBarProps) {
  return (
    <div className="flex min-h-10 w-full items-center gap-1 sm:w-auto">
      <output className="mr-auto text-sm text-gray-600 dark:text-gray-300">
        {selected.length > 0 && `${selected.length} of ${max} selected`}
      </output>
      {selected.length === 0 ? (
        idleAction
      ) : (
        <>
          <Button variant="ghost" onClick={onClear}>
            Clear
          </Button>
          {selected.length === max ? (
            <ButtonLink to={`/horses/compare/${selected.map(encodeURIComponent).join("/")}`}>
              Compare
            </ButtonLink>
          ) : (
            <Button disabled>Compare</Button>
          )}
        </>
      )}
    </div>
  );
}
