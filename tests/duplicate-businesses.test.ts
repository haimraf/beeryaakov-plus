import { describe, expect, it } from "vitest";

import {
  getBusinessAvailability,
  type StructuredOpeningHours,
} from "@/lib/availability";
import { findLikelyDuplicateBusinesses } from "@/lib/submissions";

describe("duplicate business detection", () => {
  it("warns when The Greens matches stable identifiers despite formatting", () => {
    const matches = findLikelyDuplicateBusinesses(
      {
        name: "The greens -הגרינים חנות אופניים",
        slug: "the-greens-hgrinim-hnot",
        public_phone: "054-788-8358",
        public_whatsapp: "+972 54 788 8358",
        website_url: "https://thegreensbikes.com/",
      },
      [
        {
          id: "existing-greens",
          name: "The Greens - הגרינים חנות אופניים",
          slug: "the-greens-bikes",
          public_phone: "0547888358",
          public_whatsapp: null,
          website_url: "https://www.thegreensbikes.com/contact",
        },
      ]
    );

    expect(matches).toHaveLength(1);
    expect(matches[0]?.reasons).toEqual(
      expect.arrayContaining([
        "same_name",
        "same_phone",
        "same_whatsapp",
        "same_website_domain",
      ])
    );
  });

  it("does not warn for unrelated businesses", () => {
    expect(
      findLikelyDuplicateBusinesses(
        { name: "The Greens", slug: "the-greens", public_phone: "0547888358" },
        [{ id: "other", name: "מאפיית השכונה", slug: "bakery", public_phone: "0500000000" }]
      )
    ).toEqual([]);
  });
});

describe("The Greens structured hours", () => {
  const structuredHours: StructuredOpeningHours = {
    sun: [["09:30", "18:30"]],
    mon: [["09:30", "18:30"]],
    tue: [["09:30", "14:00"]],
    wed: [["09:30", "18:30"]],
    thu: [["09:30", "18:30"]],
    fri: [["09:30", "14:00"]],
    sat: [],
  };
  const business = {
    availability_mode: "regular_hours" as const,
    opening_hours_structured: structuredHours,
    timezone: "Asia/Jerusalem",
    opening_hours_text: "א', ב', ד', ה' 09:30–18:30 · ג', ו' 09:30–14:00 · שבת: סגור",
  };

  it("calculates open and closed states from the canonical hours", () => {
    expect(
      getBusinessAvailability(business, new Date("2026-08-02T08:00:00.000Z")).status
    ).toBe("open");
    expect(
      getBusinessAvailability(business, new Date("2026-08-02T16:00:00.000Z")).status
    ).toBe("closed");
    expect(
      getBusinessAvailability(business, new Date("2026-08-04T08:00:00.000Z")).status
    ).toBe("open");
    expect(
      getBusinessAvailability(business, new Date("2026-08-04T12:00:00.000Z")).status
    ).toBe("closed");
  });
});