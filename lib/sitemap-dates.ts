import { getCategoryByName } from "@/lib/categories";

export type SitemapBusinessDateSource = {
  category: string;
  last_reviewed_at: string | null;
  updated_at: string | null;
  published_at: string | null;
};

function parseDate(value: string | null): Date | undefined {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Prefer the reviewed timestamp, then the database update timestamp, then publication. */
export function getBusinessSitemapLastModified(
  business: SitemapBusinessDateSource
): Date | undefined {
  return (
    parseDate(business.last_reviewed_at) ??
    parseDate(business.updated_at) ??
    parseDate(business.published_at)
  );
}

/**
 * The sitemap already fetches all published businesses. Deriving the newest
 * category date from that result avoids an additional Supabase query.
 */
export function getCategorySitemapLastModified(
  businesses: ReadonlyArray<SitemapBusinessDateSource>,
  categorySlug: string
): Date | undefined {
  let latest: Date | undefined;

  for (const business of businesses) {
    if (getCategoryByName(business.category)?.slug !== categorySlug) {
      continue;
    }

    const date = getBusinessSitemapLastModified(business);
    if (!date || (latest && date <= latest)) {
      continue;
    }
    latest = date;
  }

  return latest;
}
