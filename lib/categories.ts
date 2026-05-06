import type { BusinessRow } from "@/lib/businesses";

export type PublicCategory = {
  name: string;
  slug: string;
};

export type VisibleCategory = PublicCategory & {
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

export function getCategoryBySlug(slug: string): PublicCategory | null {
  return CATEGORY_BY_SLUG.get(slug.trim()) ?? null;
}

export function getCategoryByName(name: string): PublicCategory | null {
  return CATEGORY_BY_NAME.get(name.trim()) ?? null;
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

export function filterBusinessesByCategorySlug(
  businesses: ReadonlyArray<BusinessRow>,
  slug: string
): BusinessRow[] {
  const category = getCategoryBySlug(slug);
  if (!category) {
    return [];
  }
  return businesses.filter((business) => business.category.trim() === category.name);
}

