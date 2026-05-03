import type { Business, Category, SearchState, TimeRange, Weekday } from "@/lib/types";

const weekdays: Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const categories: Category[] = [
  {
    slug: "food",
    label: "קפה ואוכל",
    description: "משהו מהיר ליד הבית או למשרד",
    emoji: "",
  },
  {
    slug: "health",
    label: "בריאות וטיפוח",
    description: "קליניקות, אופטיקה ושירותי בריאות",
    emoji: "",
  },
  {
    slug: "services",
    label: "שירותים ומקצוענים",
    description: "אנשי מקצוע ושירותים שימושיים בעיר",
    emoji: "",
  },
  {
    slug: "family",
    label: "משפחה וילדים",
    description: "מה שנוח להורים ולילדים",
    emoji: "",
  },
  {
    slug: "fitness",
    label: "כושר ותנועה",
    description: "אימונים, סטודיו ותנועה",
    emoji: "",
  },
];

export const businesses: Business[] = [];

function normalizeValue(value: string) {
  return value.trim().toLowerCase();
}

function toMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function isRangeOpen(range: TimeRange, date: Date) {
  const nowInMinutes = date.getHours() * 60 + date.getMinutes();
  const opens = toMinutes(range.opens);
  const closes = toMinutes(range.closes);

  if (closes >= opens) {
    return nowInMinutes >= opens && nowInMinutes <= closes;
  }

  return nowInMinutes >= opens || nowInMinutes <= closes;
}

export function getCurrentWeekday(date = new Date()): Weekday {
  return weekdays[date.getDay()];
}

export function getCategoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getCategoriesWithBusinesses(allBusinesses = businesses) {
  const activeCategories = new Set(allBusinesses.map((business) => business.categorySlug));
  return categories.filter((category) => activeCategories.has(category.slug));
}

export function isBusinessOpenNow(business: Business, date = new Date()) {
  const todaysRanges = business.hours[getCurrentWeekday(date)] ?? [];
  return todaysRanges.some((range) => isRangeOpen(range, date));
}

export function formatBusinessHoursForToday(business: Business, date = new Date()) {
  const todaysRanges = business.hours[getCurrentWeekday(date)] ?? [];

  if (todaysRanges.length === 0) {
    return "סגור היום";
  }

  return todaysRanges.map((range) => `${range.opens}-${range.closes}`).join(" | ");
}

export function getOpenBusinesses(allBusinesses = businesses, date = new Date()) {
  return allBusinesses.filter((business) => isBusinessOpenNow(business, date));
}

export function filterBusinesses(
  allBusinesses: Business[],
  searchState: SearchState,
  date = new Date()
) {
  const query = normalizeValue(searchState.query);

  return allBusinesses.filter((business) => {
    const category = getCategoryBySlug(business.categorySlug);
    const matchesCategory =
      searchState.selectedCategory === "" || business.categorySlug === searchState.selectedCategory;
    const matchesOpenNow = !searchState.openNowOnly || isBusinessOpenNow(business, date);

    if (!query) {
      return matchesCategory && matchesOpenNow;
    }

    const searchableText = normalizeValue(
      [
        business.name,
        business.description,
        business.address,
        business.neighborhood,
        category?.label ?? "",
      ].join(" ")
    );

    return matchesCategory && matchesOpenNow && searchableText.includes(query);
  });
}
