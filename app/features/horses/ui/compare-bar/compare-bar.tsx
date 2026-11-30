import { Button, ButtonLink } from "../button/button";

export interface CompareBarProps {
  selected: string[];
  max: number;
  onClear: () => void;
}

export function CompareBar({ selected, max, onClear }: CompareBarProps) {
  if (selected.length === 0) return null;

  return (
    <div className="flex w-full items-center gap-1 sm:w-auto">
      <span className="mr-auto text-sm text-gray-600 dark:text-gray-300">
        {selected.length} of {max} selected
      </span>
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
    </div>
  );
}
