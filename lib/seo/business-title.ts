type BusinessMetadataOverride = {
  title: string;
  // Without an override the page falls back to the card's own description.
  description?: string;
};

export const BUSINESS_METADATA_OVERRIDES: Record<
  string,
  BusinessMetadataOverride
> = {
  "super-pharm-beer-yaakov": {
    title: "סופר־פארם באר יעקב | קניון, כתובת וטלפון",
    description:
      "סניף סופר־פארם בקניון באר יעקב, שא נס 17. בעמוד תמצאו טלפון, ניווט ושעות פעילות. מומלץ לוודא מול הסניף לפני הגעה.",
  },
  "beer-yaakov-public-library": {
    title: "ספריית באר יעקב | החושן 5, שעות פתיחה וטלפון",
  },
  // The name also means "any stranger", so "כל זר לתושבי באר יעקב" misreads.
  kolzer: {
    title: "כל זר | זרי פרחים ומתנות, משלוח לבאר יעקב",
  },
};

// "באר יעקב", also when written with a hyphen or a Hebrew maqaf.
const CITY_NAME_PATTERN = /באר[\s\-־]+יעקב/;

type BusinessTitleInput = {
  slug: string;
  name: string;
  category: string;
  service_area_type?: string | null;
};

/**
 * `pageTitle` leaves the brand out, because the root layout's title template
 * already ends every page title with it. That template does not apply to
 * Open Graph and Twitter titles, so `socialTitle` carries the brand itself.
 */
export function buildBusinessTitles(business: BusinessTitleInput): {
  pageTitle: string;
  socialTitle: string;
} {
  const override = BUSINESS_METADATA_OVERRIDES[business.slug];
  if (override) {
    return { pageTitle: override.title, socialTitle: override.title };
  }

  const name = business.name.trim();
  const citySuffix = CITY_NAME_PATTERN.test(name)
    ? ""
    : business.service_area_type === "serves_beer_yaakov"
      ? " לתושבי באר יעקב"
      : " בבאר יעקב";
  const pageTitle = `${name}${citySuffix} | ${business.category.trim()}`;

  return { pageTitle, socialTitle: `${pageTitle} | BY+` };
}
