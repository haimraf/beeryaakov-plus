/**
 * Canonical list of Beer Yaakov neighborhoods.
 *
 * Sources:
 *   - Beer Yaakov 106 city hotline street directory (codes 6500–6516, the
 *     ones tagged as neighborhood and not as `streets`).
 *   - Marketing-era project names that residents and developers actively
 *     use (פארק המושבה, באר יעקב הירוקה, רובע אקליפטוס, רובע שקמים,
 *     שכונת תלמים, שכונת צמרות) but the official street registry doesn't
 *     list yet.
 *
 * The submission form renders this list as a <select> with a final
 * "אחר / לא בטוח" opt-out. Anything outside this set is treated as null
 * server-side and surfaced to the admin via the "בלי שכונה" health row.
 *
 * Order is roughly geographic (center outward) and groups together similar
 * neighborhood types — named neighborhoods, then housing projects (שיכון),
 * then industrial.
 */
export const BEER_YAAKOV_NEIGHBORHOODS = [
  "מרכז העיר / המושבה הישנה",
  "פארק המושבה",
  "באר יעקב הירוקה",
  "רובע אקליפטוס",
  "רובע שקמים",
  "שכונת תלמים",
  "שכונת תלמי מנשה",
  "גני מנחם",
  "נווה דורון",
  "נווה ספיר",
  "גבעת חוטר",
  "שכונת צמרות / צמרות המושבה",
  "שכונת הרצל",
  "שכונת חתני פרס ישראל",
  'שכונת רמב"ם',
  "צריפין",
  "סרפנד אל עמר",
  'שיכון אגש"ח',
  "שיכון טוניס",
  "שיכון נווה עובד",
  'שיכון עובדי מלב"ן',
  'פארק תל"מ / אזור תעשייה',
] as const;

export type CanonicalNeighborhood =
  (typeof BEER_YAAKOV_NEIGHBORHOODS)[number];

/**
 * Explicit opt-out for users who don't know which neighborhood applies.
 * Stored as-is in the DB so the admin can sort and triage these rows
 * separately from rows where the field was simply skipped.
 */
export const NEIGHBORHOOD_OTHER = "אחר / לא בטוח";

/**
 * The neighborhood as a real area, or null when it is empty or the
 * "אחר / לא בטוח" opt-out, which names no place.
 */
export function getMeaningfulNeighborhood(
  value: string | null | undefined
): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 && trimmed !== NEIGHBORHOOD_OTHER ? trimmed : null;
}

export const NEIGHBORHOOD_FIELD_LABEL = "אזור העסק";

export const NEIGHBORHOOD_FIELD_HELPER =
  'בחרו את האזור הכי קרוב. לא בטוחים? סמנו "אחר / לא בטוח" ואנחנו נסדר את זה ידנית.';

export const ALL_NEIGHBORHOOD_VALUES = [
  ...BEER_YAAKOV_NEIGHBORHOODS,
  NEIGHBORHOOD_OTHER,
] as const;

const VALID_VALUES = new Set<string>(ALL_NEIGHBORHOOD_VALUES);

/**
 * Map legacy / free-text neighborhood values to canonical names.
 * Used by the data migration and as a fallback for unexpected POST bodies.
 *
 * Only mappings we are confident about — anything we can't classify falls
 * through to null and ends up in the admin "בלי שכונה" panel for triage.
 */
const LEGACY_NEIGHBORHOOD_MAP: ReadonlyArray<{
  pattern: RegExp;
  canonical: CanonicalNeighborhood;
}> = [
  { pattern: /^הרצל$|שכ.*הרצל/, canonical: "שכונת הרצל" },
  { pattern: /^צמרות$|שכ.*צמרות/, canonical: "שכונת צמרות / צמרות המושבה" },
  { pattern: /נווה דורון|נוה דורון/, canonical: "נווה דורון" },
  { pattern: /נווה ספיר|נוה ספיר/, canonical: "נווה ספיר" },
  { pattern: /גבעת חוטר/, canonical: "גבעת חוטר" },
  { pattern: /גני מנחם/, canonical: "גני מנחם" },
  { pattern: /^צריפין$/, canonical: "צריפין" },
  { pattern: /סרפנד/, canonical: "סרפנד אל עמר" },
  { pattern: /תלמי מנשה/, canonical: "שכונת תלמי מנשה" },
  { pattern: /שכ.*תלמים|רובע תלמים/, canonical: "שכונת תלמים" },
  { pattern: /שכ.*רמבם|שכ.*רמב/, canonical: 'שכונת רמב"ם' },
  { pattern: /חתני פרס/, canonical: "שכונת חתני פרס ישראל" },
  { pattern: /אגשח|אגש"ח/, canonical: 'שיכון אגש"ח' },
  { pattern: /טוניס/, canonical: "שיכון טוניס" },
  { pattern: /נוה עובד|נווה עובד/, canonical: "שיכון נווה עובד" },
  { pattern: /מלב"ן|מלבן/, canonical: 'שיכון עובדי מלב"ן' },
  { pattern: /פארק תל"מ|פארק תלמ|אזור תעשיי?ה/, canonical: 'פארק תל"מ / אזור תעשייה' },
  { pattern: /פארק המושבה/, canonical: "פארק המושבה" },
  { pattern: /הירוקה/, canonical: "באר יעקב הירוקה" },
  { pattern: /אקליפטוס/, canonical: "רובע אקליפטוס" },
  { pattern: /שקמים/, canonical: "רובע שקמים" },
  { pattern: /^המושבה$|מרכז העיר|המושבה הישנה|^וותיקה$|^ותיקה$/, canonical: "מרכז העיר / המושבה הישנה" },
];

/**
 * Normalize an arbitrary string to one of:
 *   - a canonical neighborhood (from BEER_YAAKOV_NEIGHBORHOODS)
 *   - the explicit "אחר / לא בטוח" opt-out
 *   - null, for empty input or values we can't confidently map
 *
 * Tries an exact match first, then a legacy free-text mapping. Anything
 * left unrecognized returns null so the admin "בלי שכונה" health row
 * catches it for manual triage instead of silently storing junk.
 */
export function normalizeNeighborhood(
  value: string | null | undefined
): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (VALID_VALUES.has(trimmed)) {
    return trimmed;
  }
  for (const { pattern, canonical } of LEGACY_NEIGHBORHOOD_MAP) {
    if (pattern.test(trimmed)) {
      return canonical;
    }
  }
  return null;
}

/**
 * Returns true if the value is exactly one of the accepted form values
 * (canonical or the explicit opt-out). Used by server actions to decide
 * whether to persist as-is or normalize.
 */
export function isAcceptedNeighborhoodValue(value: string): boolean {
  return VALID_VALUES.has(value);
}

/**
 * Approximate geographic centroid (lat, lon) for each canonical
 * neighborhood. Hand-set, not survey-grade — meant to give Google's
 * LocalBusiness/SearchAction a reasonable hint when a business doesn't
 * have a precise street address. Accuracy: roughly the right side of the
 * city (±300m). Numbers are tuned for Beer Yaakov (city center near
 * 31.9420, 34.8420).
 *
 * Neighborhoods we don't have a confident centroid for are absent — the
 * helper returns null and the JSON-LD `geo` field is omitted instead of
 * pointing to the wrong spot.
 */
const NEIGHBORHOOD_GEO: Partial<
  Record<CanonicalNeighborhood | typeof NEIGHBORHOOD_OTHER, [number, number]>
> = {
  "מרכז העיר / המושבה הישנה": [31.9420, 34.8430],
  "פארק המושבה": [31.9388, 34.8395],
  "באר יעקב הירוקה": [31.9462, 34.8312],
  "רובע אקליפטוס": [31.9445, 34.8275],
  "רובע שקמים": [31.9418, 34.8262],
  "שכונת תלמים": [31.9376, 34.8350],
  "שכונת תלמי מנשה": [31.9368, 34.8302],
  "גני מנחם": [31.9402, 34.8485],
  "נווה דורון": [31.9355, 34.8370],
  "נווה ספיר": [31.9398, 34.8358],
  "גבעת חוטר": [31.9472, 34.8412],
  "שכונת צמרות / צמרות המושבה": [31.9430, 34.8348],
  "שכונת הרצל": [31.9445, 34.8455],
  "שכונת חתני פרס ישראל": [31.9352, 34.8395],
  'שכונת רמב"ם': [31.9408, 34.8475],
  "צריפין": [31.9512, 34.8298],
  "סרפנד אל עמר": [31.9525, 34.8265],
  'שיכון אגש"ח': [31.9438, 34.8398],
  "שיכון טוניס": [31.9422, 34.8408],
  "שיכון נווה עובד": [31.9412, 34.8388],
  'שיכון עובדי מלב"ן': [31.9398, 34.8418],
  'פארק תל"מ / אזור תעשייה': [31.9498, 34.8395],
};

/**
 * Returns the approximate centroid (lat, lon) for a neighborhood, or null
 * when we don't have a hand-tuned coordinate for it. Callers that build
 * JSON-LD `geo` should treat null as "skip the field" rather than fall
 * back to (0,0).
 */
export function getNeighborhoodCentroid(
  neighborhood: string | null | undefined
): [number, number] | null {
  const normalized = normalizeNeighborhood(neighborhood);
  if (normalized === null) {
    return null;
  }
  return (
    NEIGHBORHOOD_GEO[normalized as keyof typeof NEIGHBORHOOD_GEO] ?? null
  );
}
