export const submissionCategories = [
  "קפה ואוכל",
  "אפייה וקינוחים",
  "סופרים ומכולות",
  "קיוסקים",
  "משקאות ופיצוחים",
  "בריאות וטיפוח",
  "קוסמטיקה וטיפוח",
  "שירותים ומקצוענים",
  "בית ותיקונים",
  "משפחה וילדים",
  "חינוך וחוגים",
  "כושר ותנועה",
  "רכב ותחבורה",
  "חיות מחמד",
  "יופי וטיפוח",
  "מיתוג ומתנות",
  "צילום ומגנטים",
  "עיצוב ובלונים",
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
  | "by_appointment"
  | "delivery"
  | "home_visit"
  | "online"
  | "pickup"
  | "nearby_location"
  | "other";

export type SubmissionCategory = (typeof submissionCategories)[number];

export type BusinessSubmissionFormState = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string;
  suggested_category: SubmissionCategory | "";
  custom_category: string;
  consent_given: boolean;
  // Step 1.11: optional business details. Only filled by business submitters.
  // Resident submissions keep all of these as empty strings and they are sent
  // as NULL when the form is submitted.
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

/**
 * Builds the success message shown after a submission is saved.
 * - Residents always get the simple thank-you.
 * - Business submitters get a richer message when they filled at least two
 *   optional details, otherwise a softer "we got your basics" message.
 */
export function buildSubmissionSuccessMessage(
  submission: BusinessSubmissionInsert
): string {
  if (submission.submitter_type === "resident") {
    return "תודה על ההמלצה! נבדוק אם העסק מתאים לנבחרת.";
  }

  const optionalFields: Array<string | null> = [
    submission.business_address,
    submission.neighborhood,
    submission.public_phone,
    submission.public_whatsapp,
    submission.opening_hours_text,
    submission.website_url,
    submission.social_url,
  ];
  const filledCount = optionalFields.filter((value) => value !== null).length;

  if (filledCount >= 2) {
    return "תודה! מילאתם פרטים שיעזרו לנו לאשר את העסק מהר יותר.";
  }
  return "תודה! קיבלנו את הפרטים. אם נצטרך מידע נוסף, נחזור אליכם.";
}
