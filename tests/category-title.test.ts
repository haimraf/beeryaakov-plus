import { describe, expect, it } from "vitest";

import { PUBLIC_CATEGORIES } from "@/lib/categories";
import {
  buildCategoryTitles,
  CATEGORY_TITLE_OVERRIDES,
} from "@/lib/seo/category-title";

describe("category titles", () => {
  it.each(PUBLIC_CATEGORIES.map((category) => [category.slug, category] as const))(
    "leaves the brand to the layout and names the city once for %s",
    (_slug, category) => {
      const { pageTitle, socialTitle } = buildCategoryTitles(category);

      expect(pageTitle).not.toMatch(/BY\+|פלוס/);
      expect(pageTitle.match(/באר יעקב/g)).toHaveLength(1);
      expect(socialTitle).toBe(`${pageTitle} | BY+`);
    },
  );

  it("builds the title from the category name", () => {
    expect(buildCategoryTitles({ name: "קפה ואוכל", slug: "food" })).toEqual({
      pageTitle: "קפה ואוכל בבאר יעקב",
      socialTitle: "קפה ואוכל בבאר יעקב | BY+",
    });
  });

  it("uses the search title for fitness without renaming the category", () => {
    const fitness = PUBLIC_CATEGORIES.find(({ slug }) => slug === "fitness")!;

    expect(fitness.name).toBe("כושר ותנועה");
    expect(buildCategoryTitles(fitness).pageTitle).toBe(
      "חדר כושר ואימונים בבאר יעקב",
    );
  });

  it("covers a category that is not on the public list", () => {
    expect(buildCategoryTitles({ name: "גינון", slug: "ginun" }).pageTitle).toBe(
      "גינון בבאר יעקב",
    );
  });

  it("has overrides only for public categories", () => {
    const slugs = PUBLIC_CATEGORIES.map((category) => category.slug);
    expect(slugs).toEqual(
      expect.arrayContaining(Object.keys(CATEGORY_TITLE_OVERRIDES)),
    );
  });
});
