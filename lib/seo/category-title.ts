type CategoryTitleInput = {
  name: string;
  slug: string;
};

/**
 * Search titles for categories, keyed by slug. They change only the page and
 * share titles. The category name stays as it is, because businesses are
 * matched to their category by that name.
 */
export const CATEGORY_TITLE_OVERRIDES: Record<string, string> = {
  fitness: "חדר כושר ואימונים בבאר יעקב",
};

/**
 * `pageTitle` leaves the brand out, because the root layout's title template
 * already ends every page title with it. That template does not apply to
 * Open Graph and Twitter titles, so `socialTitle` carries the brand itself.
 */
export function buildCategoryTitles(category: CategoryTitleInput): {
  pageTitle: string;
  socialTitle: string;
} {
  const pageTitle =
    CATEGORY_TITLE_OVERRIDES[category.slug] ??
    `${category.name.trim()} בבאר יעקב`;

  return { pageTitle, socialTitle: `${pageTitle} | BY+` };
}
