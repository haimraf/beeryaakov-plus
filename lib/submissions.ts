export const submissionCategories = [
  "קפה ואוכל",
  "יופי וטיפוח",
  "מיתוג ומתנות",
  "שירותים ומקצוענים",
  "בית ותיקונים",
  "משפחה וילדים",
  "חינוך וחוגים",
  "כושר ותנועה",
  "רכב ותחבורה",
  "חיות מחמד",
  "אירועים ופנאי",
  "אחר",
] as const;

export type SubmitterType = "resident" | "business";

export type SubmissionStatus = "pending" | "needs_info" | "approved" | "rejected";

export type SubmissionServiceAreaType =
  | "local"
  | "serves_beer_yaakov"
  | "unknown";

export type SubmissionServiceMode =
  | "at_business"
  | "by_appointment"
  | "delivery"
  | "home_visit"
  | "online"
  | "pickup"
  | "nearby_location"
  | "other";

export type SubmissionCategory = (typeof submissionCategories)[number];

export const submissionServiceModeOptions: Array<{
  value: SubmissionServiceMode;
  label: string;
}> = [
  {
    value: "at_business",
    label: "הגעה לבית העסק / שירות בבית העסק",
  },
  {
    value: "home_visit",
    label: "שירות בבית הלקוח / בעסק הלקוח",
  },
  {
    value: "by_appointment",
    label: "בתיאום מראש בלבד",
  },
  {
    value: "delivery",
    label: "משלוחים / איסוף",
  },
  {
    value: "online",
    label: "שירות אונליין / טלפוני",
  },
  {
    value: "nearby_location",
    label: "מיקום פיזי קרוב מחוץ לעיר, עם שירות לתושבי באר יעקב",
  },
  {
    value: "other",
    label: "לא בטוח / נבדוק ידנית",
  },
];

export type BusinessSubmissionFormState = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string;
  suggested_category: SubmissionCategory | "";
  custom_category: string;
  consent_given: boolean;
  // Step 1.11: optional business details. Business submitters can provide
  // official details; residents can provide only what they happen to know so
  // admins have less manual lookup work before verification.
  business_address: string;
  neighborhood: string;
  public_phone: string;
  public_whatsapp: string;
  opening_hours_text: string;
  website_url: string;
  social_url: string;
  service_area_type: SubmissionServiceAreaType;
  service_mode: SubmissionServiceMode | "";
  service_area_note: string;
};

export type BusinessSubmissionInsert = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: string | null;
  city: "באר יעקב";
  status: "pending";
  source: "homepage";
  consent_given: boolean;
  // Step 1.11: optional business details, normalized + null when missing.
  business_address: string | null;
  neighborhood: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  opening_hours_text: string | null;
  website_url: string | null;
  social_url: string | null;
  service_area_type: SubmissionServiceAreaType | null;
  service_mode: SubmissionServiceMode | null;
  service_area_note: string | null;
};

export const initialBusinessSubmissionFormState: BusinessSubmissionFormState = {
  submitter_type: "resident",
  submitter_name: "",
  contact_info: "",
  request_details: "",
  suggested_business_name: "",
  suggested_category: "",
  custom_category: "",
  consent_given: false,
  business_address: "",
  neighborhood: "",
  public_phone: "",
  public_whatsapp: "",
  opening_hours_text: "",
  website_url: "",
  social_url: "",
  service_area_type: "local",
  service_mode: "",
  service_area_note: "",
};

type InferSubmissionCategoryInput = {
  suggestedCategory?: string | null;
  submitterName?: string | null;
  businessName?: string | null;
  details?: string | null;
};

/**
 * Best-effort category fallback for admin draft creation.
 *
 * This never publishes anything by itself. It only helps the admin avoid
 * "אחר" when a resident/business left the category blank but the text clearly
 * points to a common local category.
 */
export function inferSubmissionCategory({
  suggestedCategory,
  submitterName,
  businessName,
  details,
}: InferSubmissionCategoryInput): string {
  const explicitCategory = suggestedCategory?.trim();
  if (explicitCategory && explicitCategory !== "אחר") {
    return explicitCategory;
  }

  const text = [submitterName, businessName, details]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    /אפ(י|י)יה|עוג|קינוח|בנטו|אלרג|מאפ/i.test(text)
  ) {
    return "אפייה וקינוחים";
  }

  if (
    /קוסמט|טיפול פנים|אקנה|מיקרונידלינג|מזותרפיה|גבות|שפם|עור|אנטיאייג/i.test(text)
  ) {
    return "קוסמטיקה וטיפוח";
  }

  if (
    /מיתוג|מזכר|מתנ|מדבק|בלונ|מגנט|פוטו|בלוק|מסגר|מארז/i.test(text)
  ) {
    return "מיתוג ומתנות";
  }

  if (/פיצוח|פיצוחים|משקאות|שתייה/i.test(text)) {
    return "משקאות ופיצוחים";
  }

  if (/קיוסק|סיגר|טבק/i.test(text)) {
    return "קיוסקים";
  }

  if (/צילום|מגנט|פוטו/i.test(text)) {
    return "צילום ומגנטים";
  }

  if (/בלונ|עיצוב אירוע|סידור אירוע/i.test(text)) {
    return "עיצוב ובלונים";
  }

  if (
    /אירועים?\s*ו?הפעלות|מתקנים?\s*מתנפחים|מתנפחים|דוכני\s*(מזון|אוכל)|ימי?\s*הולדת|הפעל(ה|ות)\s*לילדים?|אירועים?\s*לילדים|הפעלת\s*יום\s*הולדת|יום\s*הולדת\s*לילדים/i.test(
      text
    )
  ) {
    return "אירועים ופנאי";
  }

  const hasFamilySignals =
    /בייביסיטר|שמרטפ(ית|ות)|מטפלת|משפחה|הדרכת\s*הורים/i.test(text);
  if (hasFamilySignals) {
    return "משפחה וילדים";
  }

  return "אחר";
}

/**
 * Normalize a user-provided URL string.
 * - Empty / whitespace returns null.
 * - Adds https:// if no protocol was supplied (e.g. "example.co.il" -> "https://example.co.il").
 * - Trims surrounding whitespace.
 */
export function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Soft validation for optional URL fields. Empty input is always valid
 * (these fields are optional). For non-empty input we accept anything that
 * parses as a URL after auto-prefixing https:// and contains a hostname
 * with at least one dot. We do NOT block on uncommon TLDs or edge cases.
 */
export function isLikelyValidUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return true;
  }
  if (/\s/.test(trimmed)) {
    return false;
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function hasEnoughDigits(value: string | null | undefined): boolean {
  return (value ?? "").replace(/\D/g, "").length >= 9;
}

export function looksLikeEmail(value: string | null | undefined): boolean {
  const trimmed = value?.trim() ?? "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function hasValidContact(value: string | null | undefined): boolean {
  return hasEnoughDigits(value) || looksLikeEmail(value);
}

export type DuplicateMatchReason =
  | "same_name"
  | "same_phone"
  | "same_whatsapp"
  | "same_website_domain"
  | "similar_slug";

export type DuplicateMatchInput = {
  name?: string | null;
  slug?: string | null;
  public_phone?: string | null;
  public_whatsapp?: string | null;
  website_url?: string | null;
};

export type DuplicateBusinessMatch<T extends DuplicateMatchInput> = {
  business: T;
  reasons: DuplicateMatchReason[];
};

/**
 * Normalizes business names for a conservative duplicate warning. This is
 * deliberately a warning signal, not a uniqueness key: Hebrew/English names
 * and franchise spelling can legitimately vary while referring to one place.
 */
export function normalizeBusinessNameForDuplicateCheck(
  value: string | null | undefined
): string {
  return (value ?? "")
    .normalize("NFKD")
    .replace(/[\u0591-\u05C7]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Normalizes Israeli/international phone formatting without guessing digits. */
export function normalizePhoneForDuplicateCheck(
  value: string | null | undefined
): string {
  const digits = (value ?? "").replace(/\D/g, "");
  if (digits.startsWith("972") && digits.length >= 11) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith("5") && digits.length === 9) {
    return `0${digits}`;
  }
  return digits;
}

/** Returns a hostname only, so http/www/path differences do not hide a match. */
export function normalizeWebsiteDomainForDuplicateCheck(
  value: string | null | undefined
): string {
  const normalized = normalizeUrl(value ?? "");
  if (!normalized) {
    return "";
  }
  try {
    return new URL(normalized).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function normalizeSlugForDuplicateCheck(
  value: string | null | undefined
): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Finds likely existing businesses for an admin warning. Any one of the
 * stable identifiers is enough to surface a candidate; the admin remains in
 * control and can either merge, update the existing card, or create anyway.
 */
export function findLikelyDuplicateBusinesses<T extends DuplicateMatchInput>(
  draft: DuplicateMatchInput,
  candidates: ReadonlyArray<T>,
  options: { excludeBusinessId?: string } = {}
): DuplicateBusinessMatch<T>[] {
  const draftName = normalizeBusinessNameForDuplicateCheck(draft.name);
  const draftPhone = normalizePhoneForDuplicateCheck(draft.public_phone);
  const draftWhatsapp = normalizePhoneForDuplicateCheck(draft.public_whatsapp);
  const draftDomain = normalizeWebsiteDomainForDuplicateCheck(draft.website_url);
  const draftSlug = normalizeSlugForDuplicateCheck(draft.slug);

  return candidates
    .flatMap((business) => {
      if (
        options.excludeBusinessId &&
        "id" in business &&
        business.id === options.excludeBusinessId
      ) {
        return [];
      }

      const reasons: DuplicateMatchReason[] = [];
      const candidateName = normalizeBusinessNameForDuplicateCheck(business.name);
      const candidatePhone = normalizePhoneForDuplicateCheck(
        business.public_phone
      );
      const candidateWhatsapp = normalizePhoneForDuplicateCheck(
        business.public_whatsapp
      );
      const candidateDomain = normalizeWebsiteDomainForDuplicateCheck(
        business.website_url
      );
      const candidateSlug = normalizeSlugForDuplicateCheck(business.slug);

      if (draftName && candidateName && draftName === candidateName) {
        reasons.push("same_name");
      }
      if (
        draftPhone &&
        (draftPhone === candidatePhone || draftPhone === candidateWhatsapp)
      ) {
        reasons.push("same_phone");
      }
      if (
        draftWhatsapp &&
        (draftWhatsapp === candidateWhatsapp || draftWhatsapp === candidatePhone)
      ) {
        reasons.push("same_whatsapp");
      }
      if (draftDomain && candidateDomain && draftDomain === candidateDomain) {
        reasons.push("same_website_domain");
      }
      if (areBusinessSlugsSimilar(draftSlug, candidateSlug)) {
        reasons.push("similar_slug");
      }

      return reasons.length > 0 ? [{ business, reasons }] : [];
    })
    .sort((a, b) => b.reasons.length - a.reasons.length);
}

function areBusinessSlugsSimilar(a: string, b: string): boolean {
  if (!a || !b || a === b) {
    return a === b && a.length > 0;
  }

  if (a.startsWith(`${b}-`) || b.startsWith(`${a}-`)) {
    return true;
  }

  const aTokens = new Set(a.split("-").filter((token) => token.length >= 3));
  const bTokens = new Set(b.split("-").filter((token) => token.length >= 3));
  if (aTokens.size < 2 || bTokens.size < 2) {
    return false;
  }

  let shared = 0;
  for (const token of aTokens) {
    if (bTokens.has(token)) {
      shared += 1;
    }
  }
  return shared >= 2;
}

/**
 * Soft check: looks like the user typed digits (e.g. a phone number) into a
 * free-text address field. Used for a non-blocking client warning only —
 * never affects the submission payload.
 */
export function looksLikeDigitOnlyAddress(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 4) {
    return false;
  }
  const compact = trimmed.replace(/\s+/g, "");
  const digitCount = compact.replace(/\D/g, "").length;
  if (digitCount < 5) {
    return false;
  }
  return digitCount / compact.length >= 0.7;
}

/**
 * Soft check: URL looks like a placeholder copied from a field hint
 * (e.g. "example.co.il", "facebook.com/...") rather than a real link.
 * Used for a non-blocking client warning only — never affects the payload.
 */
export function looksLikePlaceholderUrl(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length === 0) {
    return false;
  }
  const stripped = trimmed.replace(/^https?:\/\//, "");
  if (/\.\.\./.test(stripped)) {
    return true;
  }
  if (/^(www\.)?example\.(com|co\.il|org|net)(\/.*)?$/.test(stripped)) {
    return true;
  }
  if (/^(www\.)?(facebook|instagram)\.com\/?$/.test(stripped)) {
    return true;
  }
  return false;
}

/**
 * Builds the success message shown after a submission is saved.
 * The wording is tailored to the flow so the success state feels human:
 * residents see a thank-you for helping curate the local index; business
 * submitters see a reassuring note that we'll review manually and follow up.
 */
export function buildSubmissionSuccessMessage(
  submission: BusinessSubmissionInsert
): string {
  if (submission.submitter_type === "resident") {
    return "ההמלצה נשלחה לבדיקה. תודה שעוזרים לנו לבנות מאגר מקומי מדויק יותר.";
  }
  return "הפנייה נשלחה לבדיקה. נבדוק את הפרטים ידנית ונחזור אליכם אם נצטרך השלמות.";
}
