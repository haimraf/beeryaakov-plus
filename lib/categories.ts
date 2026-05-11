import type { BusinessRow } from "@/lib/businesses";

export type PublicCategory = {
  name: string;
  slug: string;
};

export type VisibleCategory = PublicCategory & {
  count: number;
};

export type AdditionalCategory = {
  name: string;
  count: number;
};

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
 * Categories present on published businesses that don't match any known
 * `PUBLIC_CATEGORIES` entry. Used to surface coverage gaps on /businesses
 * without inventing broken /category/[slug] links for unknown labels.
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
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name, "he")
    );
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
