import { compareHref, MAX_SELECTED } from "../../utils/selection";
import { Button, ButtonLink } from "../button/button";

export interface CompareBarProps {
  selected: string[];
  onClear: () => void;
}

export function CompareBar({ selected, onClear }: CompareBarProps) {
  if (selected.length === 0) return null;

  return (
    <div className="flex w-full items-center gap-1 sm:w-auto">
      <span className="mr-auto text-sm text-gray-600 dark:text-gray-300">
        {selected.length} of {MAX_SELECTED} selected
      </span>
      <Button variant="ghost" onClick={onClear}>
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
