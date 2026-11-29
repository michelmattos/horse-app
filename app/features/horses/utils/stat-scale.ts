export interface StatRange {
  min: number;
  max: number;
}

export function statRange(values: readonly (number | null | undefined)[]): StatRange | null {
  const known = values.filter((value) => value != null);
  if (known.length === 0) return null;
  return { min: Math.min(...known), max: Math.max(...known) };
}

// Keeps the smallest value in the range visible as a bar rather than an empty track.
const MIN_WIDTH = 6;

/** Width in percent of a bar for `value`, scaled from the range's minimum to its maximum. */
export function barWidth(value: number, { min, max }: StatRange): number {
  if (max === min) return 100;
  return MIN_WIDTH + ((100 - MIN_WIDTH) * (value - min)) / (max - min);
}
