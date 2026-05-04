export type ServiceAreaType = "local" | "serves_beer_yaakov" | "unknown";

export type ServiceMode =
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
  by_appointment: "בתיאום מראש",
  delivery: "משלוחים לבאר יעקב",
  home_visit: "הגעה לבית הלקוח",
  online: "שירות אונליין",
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
  "by_appointment",
  "delivery",
  "home_visit",
  "online",
  "pickup",
  "nearby_location",
  "other",
]);

export function normalizeServiceAreaType(value: unknown): ServiceAreaType {
  return typeof value === "string" && SERVICE_AREA_TYPES.has(value as ServiceAreaType)
    ? (value as ServiceAreaType)
    : "local";
}

export function normalizeServiceMode(value: unknown): ServiceMode | null {
  const normalized = typeof value === "string" ? value.trim() : "";
  return SERVICE_MODES.has(normalized as ServiceMode)
    ? (normalized as ServiceMode)
    : null;
}

export function shouldShowServiceAreaBadge(
  business: ServiceAreaFields
): boolean {
  return normalizeServiceAreaType(business.service_area_type) === "serves_beer_yaakov";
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
  if (!shouldShowServiceAreaBadge(business)) {
    return null;
  }

  const mode = normalizeServiceMode(business.service_mode);
  if (mode === null) {
    return null;
  }

  if (mode === "other") {
    const note = business.service_area_note?.trim() ?? "";
    return note.length > 0 ? note : "שירות לתושבי באר יעקב";
  }

  return SERVICE_MODE_LABEL[mode];
}
