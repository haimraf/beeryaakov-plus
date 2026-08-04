import { describe, expect, it } from "vitest";

import { PUBLIC_CATEGORIES } from "@/lib/categories";
import {
  getBusinessSitemapLastModified,
  getCategorySitemapLastModified,
} from "@/lib/sitemap-dates";

const category = PUBLIC_CATEGORIES[0];

describe("sitemap dates", () => {
  it("uses reviewed, updated, then published dates in that order", () => {
    const date = getBusinessSitemapLastModified({
      category: category.name,
      last_reviewed_at: "2026-02-03T00:00:00.000Z",
      updated_at: "2026-02-02T00:00:00.000Z",
      published_at: "2026-02-01T00:00:00.000Z",
    });

    expect(date?.toISOString()).toBe("2026-02-03T00:00:00.000Z");
  });

  it("falls back past invalid dates and omits dates with no valid source", () => {
    expect(
      getBusinessSitemapLastModified({
        category: category.name,
        last_reviewed_at: "not-a-date",
        updated_at: null,
        published_at: "2026-01-01T00:00:00.000Z",
      })?.toISOString()
    ).toBe("2026-01-01T00:00:00.000Z");

    expect(
      getBusinessSitemapLastModified({
        category: category.name,
        last_reviewed_at: null,
        updated_at: null,
        published_at: null,
      })
    ).toBeUndefined();
  });

  it("uses the latest published business date in a category", () => {
    const date = getCategorySitemapLastModified(
      [
        {
          category: category.name,
          last_reviewed_at: null,
          updated_at: "2026-01-02T00:00:00.000Z",
          published_at: "2026-01-01T00:00:00.000Z",
        },
        {
          category: category.name,
          last_reviewed_at: "2026-02-03T00:00:00.000Z",
          updated_at: null,
          published_at: null,
        },
      ],
      category.slug
    );

    expect(date?.toISOString()).toBe("2026-02-03T00:00:00.000Z");
  });
});
