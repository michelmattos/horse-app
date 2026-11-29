/** Renders a horse field for display, using "-" when it has no value. */
export function formatValue(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value).trim();
  return text === "" ? "-" : text;
}
