import { useRef } from "react";
import { flushSync } from "react-dom";

import { compareHref, MAX_SELECTED } from "../../utils/selection";
import { Button, ButtonLink } from "../button/button";

export interface CompareBarProps {
  selected: string[];
  onClear: () => void;
}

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
    <div ref={barRef} className="flex w-full items-center gap-1 sm:w-auto">
      <span className="mr-auto text-sm text-gray-600 dark:text-gray-300">
        {selected.length} of {MAX_SELECTED} selected
      </span>
      <Button variant="ghost" onClick={clear}>
        Clear
      </Button>
      {selected.length === MAX_SELECTED ? (
        <ButtonLink to={compareHref(selected)}>Compare</ButtonLink>
      ) : (
        <Button disabled>Compare</Button>
      )}
    </div>
  );
}
