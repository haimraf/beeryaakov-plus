/**
 * URL-based navigation helpers for BY+ business cards.
 *
 * Pure URL construction — no API keys, no geocoding, no embedded maps.
 * Both Waze and Google Maps accept a free-text destination query, which is
 * good enough for our case: addresses are entered manually by the admin, and
 * Waze / Google Maps already have their own search resolution behind the
 * URL. We just hand them the same string.
 */

import { getMeaningfulNeighborhood } from "./neighborhoods";
import type { ServiceAreaType, ServiceMode } from "./service-area";

export type NavigableBusinessFields = {
  address: string | null;
  neighborhood: string | null;
  city: string;
  service_area_type?: ServiceAreaType | null;
  service_mode?: ServiceMode | null;
};

export type LocationQuery = {
  /** Final string sent into Waze / Google Maps as the destination. */
  query: string;
  /**
   * "address"      → exact street + city (full navigation).
   * "neighborhood" → area + city only (approximate; UI should hint it).
   */
  precision: "address" | "neighborhood";
};

function nonEmpty(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

const KNOWN_CITY_MARKERS = [
  "רמלה",
  "ראשון לציון",
  "נס ציונה",
  "לוד",
  "רחובות",
  "תל אביב",
  "באר יעקב",
];

function valueAlreadyIncludesCity(value: string, city: string | null): boolean {
  if (city && value.includes(city)) {
    return true;
  }

  if (value.includes("והסביבה")) {
    return true;
  }

  if (KNOWN_CITY_MARKERS.some((knownCity) => value.includes(knownCity))) {
    return true;
  }

  const commaParts = value.split(",").map((part) => part.trim());
  return commaParts.length > 1 && commaParts[1].length > 0;
}

function appendCityIfNeeded(value: string, city: string | null): string {
  return city && !valueAlreadyIncludesCity(value, city)
    ? `${value}, ${city}`
    : value;
}

function shouldUseAddressAsEntered(
  business: NavigableBusinessFields
): boolean {
  return business.service_area_type === "serves_beer_yaakov";
}

/**
 * Build the destination query for a business. Prefers full address + city.
 * Falls back to neighborhood + city. Returns null when neither is present
 * (callers should hide navigation buttons in that case).
 *
 * If the city itself is missing (shouldn't happen — schema default is
 * "באר יעקב"), we still return whatever address/neighborhood we have so
 * the user gets a best-effort destination instead of a hidden button.
 */
export function buildBusinessLocationQuery(
  business: NavigableBusinessFields
): LocationQuery | null {
  const address = nonEmpty(business.address);
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  const city = nonEmpty(business.city);

  if (address) {
    return {
      query: shouldUseAddressAsEntered(business)
        ? address
        : appendCityIfNeeded(address, city),
      precision: "address",
    };
  }

  if (neighborhood) {
    return {
      query: appendCityIfNeeded(neighborhood, city),
      precision: "neighborhood",
    };
  }

  return null;
}

/**
 * Waze deep link. The `navigate=yes` query tells Waze to start navigation
 * immediately on mobile; on desktop Waze still shows the search result.
 * `utm_source=byplus` lets us see referral traffic if Waze ever surfaces it.
 */
export function buildWazeUrl(business: NavigableBusinessFields): string | null {
  const location = buildBusinessLocationQuery(business);
  if (!location) {
    return null;
  }
  const encoded = encodeURIComponent(location.query);
  return `https://waze.com/ul?q=${encoded}&navigate=yes&utm_source=byplus`;
}

/**
 * Google Maps "directions" URL using the documented `/maps/dir/?api=1`
 * pattern. Doesn't require a billing-enabled API key; it's the public
 * deep-link format Google publishes for sharing.
 */
export function buildGoogleMapsUrl(
  business: NavigableBusinessFields
): string | null {
  const location = buildBusinessLocationQuery(business);
  if (!location) {
    return null;
  }
  const encoded = encodeURIComponent(location.query);
  return `https://www.google.com/maps/dir/?api=1&destination=${encoded}`;
}

export function hasExactPublicBusinessAddress(
  business: NavigableBusinessFields
): boolean {
  return buildBusinessLocationQuery(business)?.precision === "address";
}

export function shouldShowPublicBusinessNavigationAction(
  business: NavigableBusinessFields
): boolean {
  const location = buildBusinessLocationQuery(business);

  if (!location) {
    return false;
  }

  if (location.precision === "address") {
    return true;
  }

  if (business.service_area_type === "serves_beer_yaakov") {
    return false;
  }

  const mode = business.service_mode?.trim() ?? "";

  if (mode === "online" || mode === "home_visit" || mode === "delivery") {
    return false;
  }

  if (mode === "by_appointment") {
    return false;
  }

  return true;
}

export function buildPublicBusinessWazeUrl(
  business: NavigableBusinessFields
): string | null {
  return shouldShowPublicBusinessNavigationAction(business)
    ? buildWazeUrl(business)
    : null;
}

export function buildPublicBusinessGoogleMapsUrl(
  business: NavigableBusinessFields
): string | null {
  return shouldShowPublicBusinessNavigationAction(business)
    ? buildGoogleMapsUrl(business)
    : null;
}

/**
 * True when the business has enough geographic information for either Waze
 * or Google Maps to do something useful with it. Used to gate the buttons.
 */
export function hasNavigableLocation(
  business: NavigableBusinessFields
): boolean {
  return buildBusinessLocationQuery(business) !== null;
}

export function getNavigationLabel(
  business: NavigableBusinessFields
): string | null {
  const location = buildBusinessLocationQuery(business);
  if (!location) {
    return null;
  }
  return location.precision === "neighborhood" ? "ניווט לאזור" : "ניווט";
}

export function getNavigationSubtitle(
  business: NavigableBusinessFields
): string | null {
  const location = buildBusinessLocationQuery(business);
  if (!location) {
    return null;
  }
  return location.precision === "neighborhood"
    ? "פתיחה במפה לפי אזור"
    : "פתיחה במפה";
}
