/**
 * Renders a horse field for display, using "-" when it has no value and
 * appending `unit` only when it has one.
 */
export function formatValue(value: string | number | null | undefined, unit?: string): string {
  const text = value == null ? "" : String(value).trim();
  if (text === "") return "-";
  return unit ? `${text} ${unit}` : text;
}
