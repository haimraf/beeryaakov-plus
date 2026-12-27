import { describe, expect, it } from "vitest";

import { getAvailabilityDisclaimer } from "@/lib/availability";
import { computeReadiness, type BusinessRow } from "@/lib/businesses";
import {
  computeCardCompleteness,
  type CompletenessInput,
} from "@/lib/card-completeness";
import { NEIGHBORHOOD_OTHER } from "@/lib/neighborhoods";
import { buildBusinessFaqEntries, buildBusinessJsonLd } from "@/lib/seo/json-ld";

const NOTE = "שירות בבאר יעקב והסביבה";
const HOURS = "ראשון עד חמישי 09:00-18:00";

function states(input: CompletenessInput) {
  const { location, neighborhood, hours } = computeCardCompleteness(input);
  return [location, neighborhood, hours];
}

function card(overrides: Partial<BusinessRow>): BusinessRow {
  return {
    id: "business-id",
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    source_submission_id: null,
    name: "עסק לדוגמה",
    slug: "example-business",
    category: "שירותים ומקצוענים",
    description: "תיאור לדוגמה",
    city: "באר יעקב",
    address: null,
    neighborhood: null,
    service_area_type: "local",
    service_mode: null,
    service_area_note: null,
    public_phone: "0500000000",
    public_whatsapp: null,
    opening_hours_text: null,
    availability_mode: "unknown",
    opening_hours_structured: null,
    availability_note: null,
    timezone: "Asia/Jerusalem",
    website_url: null,
    ordering_url: null,
    social_url: null,
    status: "draft",
    is_founder_business: false,
    founder_position: null,
    launch_benefit_text: null,
    verified_at: null,
    published_at: null,
    last_reviewed_at: null,
    admin_notes: null,
    merge_target_business_id: null,
    duplicate_merged_at: null,
    duplicate_merge_note: null,
    ...overrides,
  };
}

describe("computeCardCompleteness", () => {
  // [mode, location, neighborhood, hours] for a card with no details at all.
  it.each([
    ["at_business", "missing", "missing", "missing"],
    ["pickup", "missing", "missing", "missing"],
    ["nearby_location", "missing", "not_relevant", "missing"],
    ["home_visit", "missing", "not_relevant", "not_relevant"],
    ["delivery", "missing", "not_relevant", "not_relevant"],
    ["online", "not_relevant", "not_relevant", "not_relevant"],
    ["by_appointment", "missing", "missing", "present"],
    ["other", "missing", "missing", "missing"],
    [null, "missing", "missing", "missing"],
    ["not-a-mode", "missing", "missing", "missing"],
  ])("empty card, mode %s", (service_mode, location, neighborhood, hours) => {
    expect(states({ service_mode })).toEqual([location, neighborhood, hours]);
  });

  it.each(["home_visit", "delivery", "by_appointment", "other", null])(
    "a service area note covers the location for mode %s",
    (service_mode) => {
      const result = computeCardCompleteness({
        service_mode,
        service_area_note: NOTE,
      });
      expect(result.location).toBe("present");
      expect(result.neighborhood).toBe("not_relevant");
    }
  );

  it.each(["at_business", "pickup", "nearby_location"])(
    "a service area note does not replace a physical place for mode %s",
    (service_mode) => {
      expect(
        computeCardCompleteness({ service_mode, service_area_note: NOTE })
          .location
      ).toBe("missing");
    }
  );

  it("accepts an area without an address for a physical business", () => {
    expect(
      states({
        service_mode: "at_business",
        neighborhood: "שכונת הרצל",
        opening_hours_text: HOURS,
      })
    ).toEqual(["present", "present", "present"]);
  });

  it("does not ask a business outside the city for a neighborhood", () => {
    expect(
      states({
        service_mode: "at_business",
        service_area_type: "serves_beer_yaakov",
        address: "כתובת לדוגמה",
        opening_hours_text: HOURS,
      })
    ).toEqual(["present", "not_relevant", "present"]);
  });

  it("never counts the opt-out value as a real area", () => {
    expect(
      states({ service_mode: "at_business", neighborhood: NEIGHBORHOOD_OTHER })
    ).toEqual(["missing", "missing", "missing"]);
    expect(
      states({ service_mode: "online", neighborhood: NEIGHBORHOOD_OTHER })
    ).toEqual(["not_relevant", "not_relevant", "not_relevant"]);
  });

  it("treats blank text as empty", () => {
    expect(
      states({
        service_mode: "at_business",
        address: "  ",
        neighborhood: "\n",
        opening_hours_text: " ",
      })
    ).toEqual(["missing", "missing", "missing"]);
  });

  it("needs structured hours when regular hours were chosen without text", () => {
    const base = {
      service_mode: "at_business",
      availability_mode: "regular_hours",
    } as const;
    expect(
      computeCardCompleteness({ ...base, opening_hours_structured: null }).hours
    ).toBe("missing");
    expect(computeCardCompleteness(base).hours).toBe("missing");
    expect(
      computeCardCompleteness({
        ...base,
        opening_hours_structured: { sun: [["09:00", "18:00"]] },
      }).hours
    ).toBe("present");
  });
});

describe("computeReadiness", () => {
  it("does not mark a not relevant detail as failing", () => {
    const result = computeReadiness(card({ service_mode: "online" }));
    expect(result.ready).toBe(true);
    expect(result.states.hasLocation).toBe("not_relevant");
    expect(result.states.hasHours).toBe("not_relevant");
  });

  it("keeps requiring the base details for every mode", () => {
    for (const missing of [
      { name: "" },
      { category: "" },
      { description: " " },
      { public_phone: null },
    ]) {
      expect(
        computeReadiness(card({ service_mode: "online", ...missing })).ready
      ).toBe(false);
    }
  });
});

describe("public card output", () => {
  it("keeps the opt-out value out of structured data and the FAQ", () => {
    for (const service_mode of ["at_business", "home_visit", "online"] as const) {
      const business = card({
        service_mode,
        address: "כתובת לדוגמה",
        neighborhood: NEIGHBORHOOD_OTHER,
      });
      const output = JSON.stringify([
        buildBusinessJsonLd(business),
        buildBusinessFaqEntries(business),
      ]);
      expect(output).not.toContain(NEIGHBORHOOD_OTHER);
    }
  });

  it("keeps a real neighborhood in the FAQ", () => {
    const business = card({
      service_mode: "at_business",
      neighborhood: "שכונת הרצל",
    });
    expect(JSON.stringify(buildBusinessFaqEntries(business))).toContain(
      "שכונת הרצל"
    );
  });

  it("does not report missing hours or a visit when neither is relevant", () => {
    expect(
      getAvailabilityDisclaimer(card({ service_mode: "online" }))
    ).toBeNull();
    expect(
      getAvailabilityDisclaimer(
        card({ service_mode: "online", opening_hours_text: HOURS })
      )
    ).not.toContain("הגעה");
    expect(
      getAvailabilityDisclaimer(card({ service_mode: "at_business" }))
    ).toContain("לא פורסמו שעות פעילות");
  });
});
