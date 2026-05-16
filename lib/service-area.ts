import {
  isSamePublicNoteText,
  normalizePublicNoteText,
  publicNoteContainsSameText,
} from "@/lib/public-note-dedupe";

export type ServiceAreaType = "local" | "serves_beer_yaakov" | "unknown";

export type ServiceMode =
  | "at_business"
  | "by_appointment"
  | "delivery"
  | "home_visit"
  | "online"
  | "pickup"
  | "nearby_location"
  | "other";

export type ServiceAreaFields = {
  service_area_type?: string | null;
  service_mode?: string | null;
  service_area_note?: string | null;
};

export const SERVICE_AREA_TYPE_LABEL: Record<ServiceAreaType, string> = {
  local: "עסק מקומי בבאר יעקב",
  serves_beer_yaakov: "נותן שירות לתושבי באר יעקב",
  unknown: "לא ידוע",
};

export const SERVICE_MODE_LABEL: Record<ServiceMode, string> = {
  at_business: "הגעה לבית העסק",
  by_appointment: "בתיאום מראש",
  delivery: "משלוחים / איסוף",
  home_visit: "שירות עד הלקוח",
  online: "אונליין / טלפוני",
  pickup: "איסוף עצמי",
  nearby_location: "מיקום קרוב מחוץ לעיר",
  other: "אחר",
};

const SERVICE_AREA_TYPES = new Set<ServiceAreaType>([
  "local",
  "serves_beer_yaakov",
  "unknown",
]);

const SERVICE_MODES = new Set<ServiceMode>([
  "at_business",
  "by_appointment",
  "delivery",
  "home_visit",
  "online",
  "pickup",
  "nearby_location",
  "other",
]);

const CUSTOMER_LOCATION_SERVICE_MODES = new Set<ServiceMode>([
  "by_appointment",
  "delivery",
  "home_visit",
  "online",
]);

export function normalizeServiceAreaType(value: unknown): ServiceAreaType {
  return typeof value === "string" &&
    SERVICE_AREA_TYPES.has(value as ServiceAreaType)
    ? (value as ServiceAreaType)
    : "local";
}

export function normalizeServiceMode(value: unknown): ServiceMode | null {
  const normalized = typeof value === "string" ? value.trim() : "";
  return SERVICE_MODES.has(normalized as ServiceMode)
    ? (normalized as ServiceMode)
    : null;
}

// True when the service mode implies the business serves the customer at the
// customer's location (or remotely) rather than at a fixed shop/clinic. For
// these modes any address/neighborhood we store is the provider's base of
// operations — NOT the service-coverage area — so the public card must avoid
// labels like "אזור שירות" that imply the neighborhood is the full service area.
export function isCustomerLocationServiceMode(
  business: ServiceAreaFields
): boolean {
  const mode = normalizeServiceMode(business.service_mode);
  return mode !== null && CUSTOMER_LOCATION_SERVICE_MODES.has(mode);
}

// Pick the value for the top "אזור שירות" info tile when the business is a
// customer-location provider (home_visit / delivery / by_appointment / online)
// without an exact public address. We prefer the admin's service_area_note when
// it's short enough to read inside a compact tile; otherwise fall back to a
// neutral coverage phrase so the tile never bloats or wraps awkwardly.
const SERVICE_AREA_TILE_NOTE_MAX_LENGTH = 60;

export function getCustomerLocationServiceAreaTileValue(
  business: ServiceAreaFields
): string {
  const note = business.service_area_note?.trim() ?? "";

  if (
    note.length > 0 &&
    note.length <= SERVICE_AREA_TILE_NOTE_MAX_LENGTH &&
    !note.includes("\n")
  ) {
    return note;
  }

  return "באר יעקב והסביבה";
}

export function shouldShowServiceAreaBadge(
  business: ServiceAreaFields
): boolean {
  return (
    normalizeServiceAreaType(business.service_area_type) ===
    "serves_beer_yaakov"
  );
}

export function getPublicServiceAreaBadgeText(
  business: ServiceAreaFields
): string | null {
  return shouldShowServiceAreaBadge(business)
    ? "זמין לתושבי באר יעקב"
    : null;
}

export function getPublicServiceModeText(
  business: ServiceAreaFields
): string | null {
  const mode = normalizeServiceMode(business.service_mode);

  if (mode === null) {
    return null;
  }

  if (mode === "other") {
    const note = business.service_area_note?.trim() ?? "";

    if (note.length > 0) {
      return note;
    }

    return shouldShowServiceAreaBadge(business)
      ? "שירות לתושבי באר יעקב"
      : "שירות מקומי";
  }

  return SERVICE_MODE_LABEL[mode];
}

export function shouldShowPublicServiceAreaNote(
  note: string,
  relatedTexts: Array<string | null | undefined>
): boolean {
  const normalizedNote = normalizePublicNoteText(note);

  if (normalizedNote.length === 0) {
    return false;
  }

  return !relatedTexts.some((relatedText) => {
    if (!relatedText) {
      return false;
    }

    return (
      isSamePublicNoteText(note, relatedText) ||
      publicNoteContainsSameText(note, relatedText) ||
      isSameGenericServiceAreaMeaning(note, relatedText)
    );
  });
}

function isSameGenericServiceAreaMeaning(
  note: string,
  relatedText: string
): boolean {
  const normalizedNote = normalizePublicNoteText(note);
  const normalizedRelatedText = normalizePublicNoteText(relatedText);

  if (!hasServiceAreaMeaning(normalizedNote)) {
    return false;
  }

  return hasServiceAreaMeaning(normalizedRelatedText);
}

function hasServiceAreaMeaning(value: string): boolean {
  return /שירות/.test(value) && /(באר יעקב|תושבי|אזור|אזורי)/.test(value);
}
