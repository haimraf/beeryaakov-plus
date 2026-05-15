import type { BusinessRow } from "@/lib/businesses";
import { createBusinessSlug } from "@/lib/slugs";

export type PublicCategory = {
  name: string;
  slug: string;
};

export type VisibleCategory = PublicCategory & {
  count: number;
};

export type AdditionalCategory = {
  name: string;
  /**
   * URL-safe slug for `/category/[slug]`. `null` when the category should
   * not be linked — either because it is deferred to a future area (see
   * `deferred`) or because the transliterated slug is empty or would
   * collide with a canonical category.
   */
  slug: string | null;
  count: number;
  /**
   * Marked `true` when the category is intentionally held back from a
   * regular category page (e.g. שימושי בעיר, which will become a separate
   * Local Essentials area). Deferred categories never receive a slug.
   */
  deferred: boolean;
};

/**
 * Hebrew category names that BY+ treats as future "Local Essentials"
 * style areas rather than regular business categories. We keep them in
 * the additional-categories list so counts stay honest, but we never
 * render them as clickable category pages.
 */
export const DEFERRED_ADDITIONAL_CATEGORY_NAMES: readonly string[] = [
  "שימושי בעיר",
] as const;

export const DEFERRED_ADDITIONAL_CATEGORY_NOTE =
  "שימושי בעיר הוא תחום עזר מקומי, ובהמשך יטופל כאזור מסודר ונפרד.";

const DEFERRED_NAME_SET = new Set(DEFERRED_ADDITIONAL_CATEGORY_NAMES);

export const PUBLIC_CATEGORIES: readonly PublicCategory[] = [
  { name: "קפה ואוכל", slug: "food" },
  { name: "יופי וטיפוח", slug: "beauty" },
  { name: "מיתוג ומתנות", slug: "branding-gifts" },
  { name: "שירותים ומקצוענים", slug: "services" },
  { name: "בית ותיקונים", slug: "home-repairs" },
  { name: "משפחה וילדים", slug: "family-kids" },
  { name: "חינוך וחוגים", slug: "education-classes" },
  { name: "כושר ותנועה", slug: "fitness" },
  { name: "רכב ותחבורה", slug: "transport" },
  { name: "חיות מחמד", slug: "pets" },
  { name: "אירועים ופנאי", slug: "events-leisure" },
  { name: "אחר", slug: "other" },
] as const;

const CATEGORY_BY_NAME = new Map(
  PUBLIC_CATEGORIES.map((category) => [category.name, category])
);
const CATEGORY_BY_SLUG = new Map(
  PUBLIC_CATEGORIES.map((category) => [category.slug, category])
);
const CANONICAL_SLUG_SET = new Set(
  PUBLIC_CATEGORIES.map((category) => category.slug)
);
const CATEGORY_ALIASES = new Map<string, string>([
  ["קוסמטיקה וטיפוח", "יופי וטיפוח"],
  ["בריאות וטיפוח", "יופי וטיפוח"],
  ["אפייה וקינוחים", "קפה ואוכל"],
  ["משקאות ופיצוחים", "קפה ואוכל"],
  ["סופרים ומכולות", "קפה ואוכל"],
  ["קיוסקים", "קפה ואוכל"],
  ["תבלינים", "קפה ואוכל"],
  ["חנות תבלינים", "קפה ואוכל"],
  ["חליטות", "קפה ואוכל"],
  ["מוצרי אפייה", "קפה ואוכל"],
  ["מוצרי טבע", "קפה ואוכל"],
  ["צילום ומגנטים", "אירועים ופנאי"],
  ["עיצוב ובלונים", "אירועים ופנאי"],
  ["אירועים והפעלות", "אירועים ופנאי"],
  ["מתנפחים", "אירועים ופנאי"],
  ["מתקנים מתנפחים", "אירועים ופנאי"],
  ["דוכני מזון", "אירועים ופנאי"],
  ["דוכני אוכל", "אירועים ופנאי"],
  ["ימי הולדת", "אירועים ופנאי"],
  ["הפעלות", "אירועים ופנאי"],
  ["הפעלה לילדים", "אירועים ופנאי"],
  ["אירועים לילדים", "אירועים ופנאי"],
  ["הפעלות לימי הולדת", "אירועים ופנאי"],
  ["הפעלת יום הולדת", "אירועים ופנאי"],
  ["יום הולדת לילדים", "אירועים ופנאי"],
  ["בניית אתרים", "שירותים ומקצוענים"],
  ["שילוח ועמילות מכס", "שירותים ומקצוענים"],
]);
const CATEGORY_NAMES_BY_CANONICAL = new Map<string, string[]>(
  PUBLIC_CATEGORIES.map((category) => [category.name, [category.name]])
);

for (const [alias, canonical] of CATEGORY_ALIASES) {
  const names = CATEGORY_NAMES_BY_CANONICAL.get(canonical) ?? [canonical];
  names.push(alias);
  CATEGORY_NAMES_BY_CANONICAL.set(canonical, names);
}

export function normalizeBusinessCategoryName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return "אחר";
  }
  return CATEGORY_ALIASES.get(trimmed) ?? trimmed;
}

export function getCategoryBySlug(slug: string): PublicCategory | null {
  return CATEGORY_BY_SLUG.get(slug.trim()) ?? null;
}

export function getCategoryByName(name: string): PublicCategory | null {
  return CATEGORY_BY_NAME.get(normalizeBusinessCategoryName(name)) ?? null;
}

export function getCategoryNamesForPublicCategory(name: string): string[] {
  const category = getCategoryByName(name);
  if (!category) {
    const trimmed = name.trim();
    return trimmed.length > 0 ? [trimmed] : [];
  }
  return CATEGORY_NAMES_BY_CANONICAL.get(category.name) ?? [category.name];
}

export function getVisibleCategories(
  businesses: ReadonlyArray<BusinessRow>
): VisibleCategory[] {
  const counts = new Map<string, number>();
  for (const business of businesses) {
    const category = getCategoryByName(business.category);
    if (!category) {
      continue;
    }
    counts.set(category.slug, (counts.get(category.slug) ?? 0) + 1);
  }

  return PUBLIC_CATEGORIES.flatMap((category) => {
    const count = counts.get(category.slug) ?? 0;
    return count > 0 ? [{ ...category, count }] : [];
  });
}

/**
 * Whether an additional category should be deferred from the regular
 * `/category/[slug]` flow because BY+ plans to surface it as its own
 * dedicated area later.
 */
export function isDeferredAdditionalCategory(name: string): boolean {
  return DEFERRED_NAME_SET.has(name.trim());
}

/**
 * Compute a URL-safe slug for a non-canonical category name using the
 * same Hebrew → Latin transliteration as business slugs. Returns `null`
 * when the slug would be empty, collide with a canonical category, or
 * the category is intentionally deferred to a future area.
 */
export function getAdditionalCategorySlug(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0 || isDeferredAdditionalCategory(trimmed)) {
    return null;
  }
  const slug = createBusinessSlug(trimmed);
  if (slug.length === 0 || slug === "business") {
    return null;
  }
  if (CANONICAL_SLUG_SET.has(slug)) {
    return null;
  }
  return slug;
}

/**
 * Categories present on published businesses that don't match any known
 * `PUBLIC_CATEGORIES` entry. Used to surface coverage gaps on /businesses
 * without inventing broken /category/[slug] links for unknown labels.
 *
 * Each entry carries a transliterated `slug` when the category can be
 * safely linked, or `null` for deferred / unsafe categories. `deferred`
 * marks the future Local Essentials style names that should never be
 * rendered as a standalone category page.
 */
export function getAdditionalBusinessCategories(
  businesses: ReadonlyArray<BusinessRow>
): AdditionalCategory[] {
  const counts = new Map<string, number>();
  for (const business of businesses) {
    const trimmed = business.category.trim();
    if (trimmed.length === 0) {
      continue;
    }
    if (getCategoryByName(trimmed)) {
      continue;
    }
    counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
  }
  const usedSlugs = new Set<string>();
  return Array.from(counts.entries())
    .map(([name, count]): AdditionalCategory => {
      const deferred = isDeferredAdditionalCategory(name);
      let slug = deferred ? null : getAdditionalCategorySlug(name);
      // Two distinct Hebrew names could transliterate to the same Latin
      // slug. Keep the first one that wins and null out the rest so we
      // never produce ambiguous /category/[slug] URLs.
      if (slug && usedSlugs.has(slug)) {
        slug = null;
      }
      if (slug) {
        usedSlugs.add(slug);
      }
      return { name, slug, count, deferred };
    })
    .sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, "he")
    );
}

/**
 * Resolve a `/category/[slug]` URL slug against the additional (non-canonical)
 * categories present on published businesses. Used as a fallback after the
 * canonical lookup fails. Deferred categories are intentionally excluded.
 */
export function getAdditionalCategoryBySlug(
  businesses: ReadonlyArray<BusinessRow>,
  slug: string
): AdditionalCategory | null {
  const trimmed = slug.trim();
  if (trimmed.length === 0) {
    return null;
  }
  const found = getAdditionalBusinessCategories(businesses).find(
    (category) => category.slug !== null && category.slug === trimmed
  );
  return found ?? null;
}

export function filterBusinessesByCategorySlug(
  businesses: ReadonlyArray<BusinessRow>,
  slug: string
): BusinessRow[] {
  const category = getCategoryBySlug(slug);
  if (!category) {
    return [];
  }
  return businesses.filter(
    (business) => getCategoryByName(business.category)?.slug === category.slug
  );
}

/**
 * Filter businesses by an exact (trimmed) Hebrew category name. Used by
 * the category page when rendering an additional (non-canonical)
 * category, where matching is by the raw name rather than a canonical
 * bucket.
 */
export function filterBusinessesByExactCategoryName(
  businesses: ReadonlyArray<BusinessRow>,
  name: string
): BusinessRow[] {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return [];
  }
  return businesses.filter((business) => business.category.trim() === trimmed);
}
