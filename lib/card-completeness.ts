import type { AvailabilityMode } from "@/lib/availability";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import { normalizeServiceMode, type ServiceMode } from "@/lib/service-area";

/**
 * One shared rule for "is this detail missing from the card?".
 *
 * Whether a detail is needed depends on how the service is given, so every
 * detail has three states. `not_relevant` is never shown as missing and never
 * blocks publishing. The join form, the admin panel, the publish gate, the
 * public card and the directory all read this file instead of checking for
 * empty columns on their own.
 */
export type FieldState = "present" | "missing" | "not_relevant";

export type CompletenessInput = {
  address?: string | null;
  neighborhood?: string | null;
  service_area_type?: string | null;
  service_mode?: string | null;
  service_area_note?: string | null;
  opening_hours_text?: string | null;
  availability_mode?: AvailabilityMode | null;
  opening_hours_structured?: unknown;
};

export type CardCompleteness = {
  /** Address or area, in the form this kind of service needs. */
  location: FieldState;
  neighborhood: FieldState;
  hours: FieldState;
};

/**
 * - place: customers come to a physical place.
 * - coverage: the business comes or ships to the customer.
 * - either: the mode doesn't say where, so one of the two is enough.
 * - none: no geographic detail is needed.
 */
type LocationNeed = "place" | "coverage" | "either" | "none";

type ModeRule = { location: LocationNeed; hoursRequired: boolean };

const MODE_RULES: Record<ServiceMode, ModeRule> = {
  at_business: { location: "place", hoursRequired: true },
  pickup: { location: "place", hoursRequired: true },
  nearby_location: { location: "place", hoursRequired: true },
  home_visit: { location: "coverage", hoursRequired: false },
  delivery: { location: "coverage", hoursRequired: false },
  online: { location: "none", hoursRequired: false },
  by_appointment: { location: "either", hoursRequired: false },
  other: { location: "either", hoursRequired: true },
};

const UNKNOWN_MODE_RULE: ModeRule = { location: "either", hoursRequired: true };

function getModeRule(input: CompletenessInput): ModeRule {
  const mode = normalizeServiceMode(input.service_mode);
  return mode === null ? UNKNOWN_MODE_RULE : MODE_RULES[mode];
}

function hasText(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/** A neighborhood only matters for a physical place inside the city. */
export function isNeighborhoodRelevant(input: CompletenessInput): boolean {
  const { location } = getModeRule(input);

  if (
    input.service_area_type === "serves_beer_yaakov" ||
    normalizeServiceMode(input.service_mode) === "nearby_location"
  ) {
    return false;
  }
  if (location === "place") {
    return true;
  }
  return (
    location === "either" &&
    (hasText(input.address) || !hasText(input.service_area_note))
  );
}

function getLocationState(input: CompletenessInput): FieldState {
  const { location } = getModeRule(input);
  const hasPlace =
    hasText(input.address) ||
    getMeaningfulNeighborhood(input.neighborhood) !== null;

  if (
    hasPlace ||
    (location !== "place" && hasText(input.service_area_note))
  ) {
    return "present";
  }
  return location === "none" ? "not_relevant" : "missing";
}

function getHoursState(input: CompletenessInput): FieldState {
  const hasHours =
    hasText(input.opening_hours_text) ||
    input.availability_mode === "by_appointment" ||
    input.availability_mode === "flexible" ||
    input.availability_mode === "temporarily_closed" ||
    (input.availability_mode === "regular_hours" &&
      (input.opening_hours_structured ?? null) !== null) ||
    // "By appointment only" already answers when the service is available.
    normalizeServiceMode(input.service_mode) === "by_appointment";

  if (hasHours) {
    return "present";
  }
  return getModeRule(input).hoursRequired ? "missing" : "not_relevant";
}

export function computeCardCompleteness(
  input: CompletenessInput
): CardCompleteness {
  const neighborhood =
    getMeaningfulNeighborhood(input.neighborhood) !== null
      ? "present"
      : isNeighborhoodRelevant(input)
        ? "missing"
        : "not_relevant";

  return {
    location: getLocationState(input),
    neighborhood,
    hours: getHoursState(input),
  };
}

/** True when the business comes or ships to the customer. */
export function needsServiceArea(input: CompletenessInput): boolean {
  return getModeRule(input).location === "coverage";
}

/** True when there is no place for a customer to arrive at. */
export function hasNoCustomerArrival(input: CompletenessInput): boolean {
  const { location } = getModeRule(input);
  return (
    (location === "none" || location === "coverage") && !hasText(input.address)
  );
}
