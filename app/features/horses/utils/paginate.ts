import { z } from "zod";

export interface Page<T> {
  items: T[];
  page: number;
  /** Always at least 1, even when there are no items. */
  totalPages: number;
}

/**
 * Returns one page of `items`. A `page` outside `1..totalPages` is clamped to
 * the nearest existing page.
 */
export function paginate<T>(items: readonly T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: current, totalPages };
}

export const pageParamSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .default(1);
