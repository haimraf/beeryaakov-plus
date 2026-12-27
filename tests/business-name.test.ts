import { describe, expect, it } from "vitest";

import { quoteBusinessName } from "@/lib/business-name";
import type { BusinessRow } from "@/lib/businesses";
import { buildBusinessFaqEntries, buildBusinessJsonLd } from "@/lib/seo/json-ld";
import {
  buildBusinessShareUrl,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";

const messageOf = (url: string) => new URL(url).searchParams.get("text") ?? "";

const flowerShop = {
  slug: "kolzer",
  name: "כל זר",
  category: "מיתוג ומתנות",
  city: "באר יעקב",
  address: null,
  neighborhood: null,
  public_phone: "050-0000000",
  public_whatsapp: null,
  opening_hours_text: null,
  availability_mode: "by_appointment",
  service_area_type: "serves_beer_yaakov",
  service_mode: "delivery",
  service_area_note: null,
  description: "חנות פרחים",
} as unknown as BusinessRow;

describe("business name inside a sentence", () => {
  it.each([
    ["כל זר", "״כל זר״"],
    ["  מסביב לשעון – אלכוהול עד הבית ", "״מסביב לשעון – אלכוהול עד הבית״"],
    // An abbreviation inside the name keeps its own mark.
    ['רו"ח שמוליק גרונברג', '״רו"ח שמוליק גרונברג״'],
    ["Orin's", "״Orin's״"],
  ])("quotes %s", (name, expected) => {
    expect(quoteBusinessName(name)).toBe(expected);
  });

  it.each(['"כל זר"', "״כל זר״", "”כל זר“"])(
    "does not quote %s twice",
    (name) => {
      expect(quoteBusinessName(name)).toBe(name);
    },
  );

  it("leaves an empty name empty", () => {
    expect(quoteBusinessName("  ")).toBe("");
  });

  it("quotes the name in the share message and the message to the business", () => {
    expect(messageOf(buildBusinessShareUrl("כל זר", "kolzer"))).toContain(
      "מצאתי את ״כל זר״ בבאר יעקב+!",
    );
    expect(
      messageOf(buildBusinessWhatsappContactUrl("050-0000000", "כל זר")),
    ).toContain("אשמח לקבל פרטים לגבי ״כל זר״.");
  });

  it("quotes the name in every FAQ sentence that mentions it", () => {
    const text = buildBusinessFaqEntries(flowerShop)
      .flatMap((entry) => [entry.question, entry.answer])
      .join("\n");

    expect(text).toContain("איך יוצרים קשר עם ״כל זר״?");
    expect(text.replaceAll("״כל זר״", "")).not.toContain("כל זר");
  });

  it("keeps the plain name in the business structured data", () => {
    expect(buildBusinessJsonLd(flowerShop).name).toBe("כל זר");
  });
});
