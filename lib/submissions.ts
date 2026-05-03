export const submissionCategories = [
  "קפה ואוכל",
  "סופרים ומכולות",
  "בריאות וטיפוח",
  "שירותים ומקצוענים",
  "בית ותיקונים",
  "משפחה וילדים",
  "חינוך וחוגים",
  "כושר ותנועה",
  "רכב ותחבורה",
  "חיות מחמד",
  "יופי וטיפוח",
  "אירועים ופנאי",
  "אחר",
] as const;

export type SubmitterType = "resident" | "business";

export type SubmissionStatus = "pending" | "needs_info" | "approved" | "rejected";

export type SubmissionCategory = (typeof submissionCategories)[number];

export type BusinessSubmissionFormState = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string;
  suggested_category: SubmissionCategory | "";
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
};

export type BusinessSubmissionInsert = {
  submitter_type: SubmitterType;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: SubmissionCategory | null;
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
};

export const initialBusinessSubmissionFormState: BusinessSubmissionFormState = {
  submitter_type: "resident",
  submitter_name: "",
  contact_info: "",
  request_details: "",
  suggested_business_name: "",
  suggested_category: "",
  consent_given: false,
  business_address: "",
  neighborhood: "",
  public_phone: "",
  public_whatsapp: "",
  opening_hours_text: "",
  website_url: "",
  social_url: "",
};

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
    return "תודה על ההמלצה! נבדוק ונעדכן את המאגר.";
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
