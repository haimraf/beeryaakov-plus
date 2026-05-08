import {
  normalizeStructuredHours,
  WEEKDAYS,
  type StructuredOpeningHours,
} from "@/lib/availability";
import type { BusinessRow } from "@/lib/businesses";
import { SITE_URL, buildBusinessUrl } from "@/lib/share-links";

const SITE_NAME = "באר יעקב פלוס";
const SITE_ALT_NAME = "BY+";
const SITE_DESCRIPTION =
  "מדריך מקומי פרטי ועצמאי לבאר יעקב — נבחרת עסקים, שירותים ובעלי מקצוע שמתעדכנת בהדרגה לאחר בדיקה ידנית.";

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const HEBREW_DAY_TO_SCHEMA: Record<string, string> = {
  ראשון: "Sunday",
  שני: "Monday",
  שלישי: "Tuesday",
  רביעי: "Wednesday",
  חמישי: "Thursday",
  שישי: "Friday",
  שבת: "Saturday",
};

export function absoluteUrl(path: string): string {
  if (!path) {
    return SITE_URL;
  }
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

// Escapes the closing-script-tag sequence so JSON-LD can be safely embedded
// in <script type="application/ld+json"> via dangerouslySetInnerHTML.
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: SITE_ALT_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: SITE_DESCRIPTION,
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: SITE_ALT_NAME,
    url: SITE_URL,
    inLanguage: "he-IL",
    description: SITE_DESCRIPTION,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export type BreadcrumbItem = {
  name: string;
  url: string;
};

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<BreadcrumbItem>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

function buildOpeningHoursSpecification(
  value: StructuredOpeningHours | null | undefined
) {
  const structured = normalizeStructuredHours(value);
  if (!structured) {
    return undefined;
  }

  const rows = WEEKDAYS.flatMap(({ key, label }) => {
    const intervals = structured[key] ?? [];
    const dayOfWeek = `https://schema.org/${
      HEBREW_DAY_TO_SCHEMA[label] ?? "Sunday"
    }`;
    return intervals.map(([open, close]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek,
      opens: open,
      closes: close,
    }));
  });

  return rows.length > 0 ? rows : undefined;
}

export function buildBusinessJsonLd(business: BusinessRow) {
  const canonicalUrl = buildBusinessUrl(business.slug);
  const sameAs = [business.website_url, business.social_url]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));

  const street = business.address?.trim();
  const locality = business.city?.trim() || "באר יעקב";
  const address = street
    ? {
        "@type": "PostalAddress" as const,
        streetAddress: street,
        addressLocality: locality,
        addressCountry: "IL",
      }
    : undefined;

  const description = business.description?.trim() || undefined;
  const telephone = business.public_phone?.trim() || undefined;
  const openingHoursSpecification =
    business.availability_mode === "regular_hours"
      ? buildOpeningHoursSpecification(business.opening_hours_structured)
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${canonicalUrl}#business`,
    name: business.name,
    description,
    url: canonicalUrl,
    telephone,
    address,
    areaServed: "באר יעקב",
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    openingHoursSpecification,
  };
}
