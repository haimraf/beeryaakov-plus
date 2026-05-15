/**
 * Manually-maintained map of old business slugs that should redirect to a
 * new canonical slug.
 *
 * BY+ does not yet have a slug history table. When an already-published
 * business slug needs to be corrected (e.g. transliteration was wrong),
 * we update business.slug in the database and add an entry here so that
 * previously-shared links keep working.
 *
 * Conventions:
 * - Keys are the *old* slug exactly as it would appear in a URL path.
 * - Values are the *current* canonical slug stored in the businesses row.
 * - Both sides must be lowercase, hyphenated, URL-safe (see lib/slugs.ts).
 * - Do not chain entries — every value should be a final destination.
 * - Do not add a self-redirect (key === value).
 */
const BUSINESS_SLUG_REDIRECTS: Readonly<Record<string, string>> = {
  "ktif-dnial": "katif-daniel",
};

export function resolveBusinessSlugRedirect(slug: string): string | null {
  if (typeof slug !== "string") {
    return null;
  }

  const normalized = slug.trim().toLowerCase();
  if (normalized.length === 0) {
    return null;
  }

  const target = BUSINESS_SLUG_REDIRECTS[normalized];
  if (!target || target === normalized) {
    return null;
  }

  return target;
}
