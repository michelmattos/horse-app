import { describe, expect, it } from "vitest";

import { pageParamSchema, paginate } from "./paginate";

const range = (length: number) => Array.from({ length }, (_, i) => i);

describe("paginate", () => {
  it.each([0, 1, 9, 10, 11, 25, 30])(
    "splits %i items into full pages that together hold every item in order",
    (count) => {
      const items = range(count);
      const { totalPages } = paginate(items, 1, 10);
      const pages = range(totalPages).map((i) => paginate(items, i + 1, 10));

      expect(pages.flatMap((p) => p.items)).toEqual(items);
      expect(pages.map((p) => p.page)).toEqual(range(totalPages).map((i) => i + 1));
      for (const p of pages.slice(0, -1)) expect(p.items).toHaveLength(10);
      expect(totalPages).toBe(Math.max(1, Math.ceil(count / 10)));
    },
  );

  it("clamps an out-of-range page to the nearest existing page", () => {
    const items = range(25);

    expect(paginate(items, 0, 10)).toEqual(paginate(items, 1, 10));
    expect(paginate(items, 99, 10)).toEqual({
      items: range(5).map((i) => i + 20),
      page: 3,
      totalPages: 3,
    });
  });
});

describe("pageParamSchema", () => {
  it("accepts positive integers and defaults to the first page", () => {
    expect(pageParamSchema.parse(undefined)).toBe(1);
    expect(pageParamSchema.parse("42")).toBe(42);
    for (const invalid of ["", "0", "-1", "01", "1.5", "2e1", " 2", "abc"]) {
      expect(pageParamSchema.safeParse(invalid).success).toBe(false);
    }
  });
});
