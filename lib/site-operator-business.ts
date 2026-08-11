/**
 * BY+ is built and maintained by Studio Haim, and Studio Haim also has a
 * regular business card in the catalog. Without saying so out loud, that card
 * looks like any other manually reviewed business, which is exactly the kind
 * of quiet conflict of interest a local directory should not have.
 *
 * The slug is kept as a constant on purpose. This is a one-off editorial fact
 * about a single row, not a new data dimension, so it does not justify a
 * schema column or an admin toggle.
 */
export const SITE_OPERATOR_BUSINESS_SLUG = "studio-haim";

/** Short chip label, used where space is tight (cards, badge rows). */
export const SITE_OPERATOR_DISCLOSURE_LABEL = "הסטודיו שבונה את BY+";

/**
 * Full disclosure sentence for the business page. Says the relationship and
 * immediately says what it does not buy, so the card cannot read like a paid
 * placement.
 */
export const SITE_OPERATOR_DISCLOSURE_TEXT =
  "גילוי נאות: זה הסטודיו שבונה ומתחזק את BY+. הכרטיס נבדק לפי אותם כללים כמו כל עסק אחר, בלי עדיפות בחיפוש, בדירוג או בהצגה.";

export function isSiteOperatorBusiness(business: { slug: string }): boolean {
  return business.slug.trim() === SITE_OPERATOR_BUSINESS_SLUG;
}
