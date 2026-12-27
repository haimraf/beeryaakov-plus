import { describe, expect, it } from "vitest";

import { buildBusinessTitles } from "@/lib/seo/business-title";

const titles = (
  name: string,
  service_area_type = "local",
  slug = "some-business",
  category = "קפה ואוכל",
) => buildBusinessTitles({ slug, name, category, service_area_type });

describe("business titles", () => {
  it("adds the city to a local business and leaves the brand to the layout", () => {
    expect(titles("פיצה פיאטרה")).toEqual({
      pageTitle: "פיצה פיאטרה בבאר יעקב | קפה ואוכל",
      socialTitle: "פיצה פיאטרה בבאר יעקב | קפה ואוכל | BY+",
    });
  });

  it("says a business from outside the city serves its residents", () => {
    expect(titles("קטיף דניאל", "serves_beer_yaakov").pageTitle).toBe(
      "קטיף דניאל לתושבי באר יעקב | קפה ואוכל",
    );
  });

  it.each(["פיצה האט באר יעקב", "פיצה האט באר-יעקב", "פיצה האט באר־יעקב"])(
    "does not repeat the city for %s",
    (name) => {
      expect(titles(name)).toEqual({
        pageTitle: `${name} | קפה ואוכל`,
        socialTitle: `${name} | קפה ואוכל | BY+`,
      });
    },
  );

  it("does not repeat the city for a business from outside it either", () => {
    expect(
      titles("משלוחי באר יעקב", "serves_beer_yaakov").pageTitle,
    ).toBe("משלוחי באר יעקב | קפה ואוכל");
  });

  it.each([
    [
      "super-pharm-beer-yaakov",
      "סופר־פארם קניון באר יעקב",
      "סופר־פארם באר יעקב | קניון, כתובת וטלפון",
    ],
    [
      "beer-yaakov-public-library",
      "הספרייה העירונית באר יעקב",
      "ספריית באר יעקב | החושן 5, שעות פתיחה וטלפון",
    ],
    ["kolzer", "כל זר", "כל זר | זרי פרחים ומתנות, משלוח לבאר יעקב"],
  ])("keeps the title written for %s", (slug, name, expected) => {
    expect(titles(name, "local", slug)).toEqual({
      pageTitle: expected,
      socialTitle: expected,
    });
  });
});
