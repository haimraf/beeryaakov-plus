import {
  normalizeStructuredHours,
  WEEKDAYS,
  type StructuredOpeningHours,
} from "@/lib/availability";
import { quoteBusinessName } from "@/lib/business-name";
import { getBusinessShortName, type BusinessRow } from "@/lib/businesses";
import { getCategoryByName } from "@/lib/categories";
import {
  getMeaningfulNeighborhood,
  getNeighborhoodCentroid,
} from "@/lib/neighborhoods";
import { isCustomerLocationServiceMode } from "@/lib/service-area";
import { SITE_URL, buildBusinessUrl } from "@/lib/share-links";

const SITE_NAME = "באר יעקב פלוס";
const SITE_ALT_NAME = "BY+";
const SITE_DESCRIPTION =
  "מדריך מקומי פרטי ועצמאי לבאר יעקב: נבחרת עסקים, שירותים ובעלי מקצוע שמתעדכנת בהדרגה לאחר בדיקה ידנית.";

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
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  const address = street
    ? {
        "@type": "PostalAddress" as const,
        streetAddress: street,
        addressLocality: locality,
        addressRegion: neighborhood || undefined,
        addressCountry: "IL",
      }
    : undefined;

  const description = business.description?.trim() || undefined;
  const telephone = business.public_phone?.trim() || undefined;
  const openingHoursSpecification =
    business.availability_mode === "regular_hours"
      ? buildOpeningHoursSpecification(business.opening_hours_structured)
      : undefined;

  // Centroid is approximate, derived from the canonical neighborhood when
  // we don't have a precise street address. Better to give Google a
  // neighborhood-accurate hint than nothing — a missing geo field hurts
  // local search ranking.
  const centroid = getNeighborhoodCentroid(neighborhood);
  const geo = centroid
    ? {
        "@type": "GeoCoordinates" as const,
        latitude: centroid[0],
        longitude: centroid[1],
      }
    : undefined;

  // Comma-separated keywords for SEO. We don't claim precise rankings but
  // this gives crawlers an explicit signal of category + area + city.
  const keywords = [
    business.category,
    neighborhood || undefined,
    locality,
    "BY+",
    "באר יעקב פלוס",
  ]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join(", ");

  // Schema.org allows areaServed as a string or as a Place. Use a Place
  // when we have neighborhood-level info so search engines can reason
  // about it properly.
  const areaServed = neighborhood
    ? {
        "@type": "Place" as const,
        name: `${neighborhood}, ${locality}`,
        address: {
          "@type": "PostalAddress" as const,
          addressLocality: locality,
          addressRegion: neighborhood,
          addressCountry: "IL",
        },
      }
    : "באר יעקב";

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${canonicalUrl}#business`,
    name: business.name,
    description,
    url: canonicalUrl,
    telephone,
    address,
    geo,
    areaServed,
    keywords,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    openingHoursSpecification,
    // verified_at is set when the admin creates the draft from a reviewed
    // submission. We expose it as a `dateModified` proxy since Schema.org
    // doesn't have a "verified" field on LocalBusiness — Google still
    // surfaces this kind of metadata in rich results.
    dateModified:
      business.last_reviewed_at ??
      business.published_at ??
      business.updated_at,
  };
}

/**
 * Auto-generate a FAQPage from the canonical fields on a business. Each
 * question is gated on having a real answer — if a field is missing we
 * skip the Q&A rather than emit "מידע לא זמין". Returns null when nothing
 * useful exists, so the caller can omit the script tag entirely.
 */
export function buildBusinessFaqJsonLd(business: BusinessRow) {
  const canonicalUrl = buildBusinessUrl(business.slug);
  const locality = business.city?.trim() || "באר יעקב";
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  const street = business.address?.trim();
  const phone = business.public_phone?.trim();
  const whatsapp = business.public_whatsapp?.trim();
  const serviceMode = business.service_mode;
  const isServiceAreaBusiness =
    business.service_area_type === "serves_beer_yaakov";
  const shouldUseServiceAreaFaqWording =
    isServiceAreaBusiness || isCustomerLocationServiceMode(business);
  const isEventsCategory =
    getCategoryByName(business.category)?.slug === "events-leisure";
  const isDeliveryBusiness = serviceMode === "delivery";
  const isPickupBusiness = serviceMode === "pickup";
  const serviceAreaNote = business.service_area_note?.trim();
  // Use the brand-only short form in question and answer text. The full
  // registered name often carries a tagline that would repeat awkwardly.
  const shortName = quoteBusinessName(getBusinessShortName(business.name));

  type FaqEntry = { question: string; answer: string };
  const entries: FaqEntry[] = [];

  function buildServiceAreaFaqEntry(): FaqEntry {
    if (isEventsCategory) {
      return {
        question: `באיזה אזור אפשר לתאם אירוע עם ${shortName}?`,
        answer: serviceAreaNote
          ? `אפשר לתאם אירוע מול ${shortName} לפי אזור השירות שמופיע בכרטיס. ${serviceAreaNote}`
          : `אפשר לתאם אירוע מול ${shortName} בבאר יעקב. הפרטים לתיאום מופיעים בכרטיס.`,
      };
    }

    if (isDeliveryBusiness) {
      return {
        question: `באיזה אזור ניתן לקבל משלוח מ־${shortName}?`,
        answer: serviceAreaNote
          ? `המשלוח מתבצע לפי אזור השירות שמופיע בכרטיס. ${serviceAreaNote}`
          : `ניתן לקבל משלוח או שירות מ־${shortName} לתושבי באר יעקב. הפרטים לתיאום מופיעים בכרטיס.`,
      };
    }

    if (serviceMode === "online") {
      return {
        question: `איך מקבלים שירות אונליין מ־${shortName}?`,
        answer: serviceAreaNote
          ? `השירות מתואם אונליין לפי הפרטים שמופיעים בכרטיס. ${serviceAreaNote}`
          : `אפשר לתאם שירות אונליין מול ${shortName} דרך ערוצי הקשר שמופיעים בכרטיס.`,
      };
    }

    if (serviceMode === "home_visit") {
      return {
        question: `באיזה אזור ניתן לקבל שירות מ־${shortName}?`,
        answer: serviceAreaNote
          ? `השירות ניתן בבית הלקוח לפי אזור השירות שמופיע בכרטיס. ${serviceAreaNote}`
          : `השירות ניתן בבית הלקוח בבאר יעקב. לתיאום, אפשר להשתמש בערוצי הקשר שמופיעים בכרטיס.`,
      };
    }

    return {
      question: `באיזה אזור ניתן לקבל שירות מ־${shortName}?`,
      answer: serviceAreaNote
        ? `השירות ניתן לפי אזור השירות שמופיע בכרטיס. ${serviceAreaNote}`
        : `השירות ניתן לתושבי באר יעקב. לתיאום, אפשר להשתמש בערוצי הקשר שמופיעים בכרטיס.`,
    };
  }

  function addEntry(entry: FaqEntry) {
    if (!entries.some((existing) => existing.question === entry.question)) {
      entries.push(entry);
    }
  }

  // Where: prefer street address for storefronts, but keep service providers
  // focused on coordination/coverage instead of implying walk-in access.
  if (street) {
    if (shouldUseServiceAreaFaqWording) {
      addEntry(buildServiceAreaFaqEntry());
    } else {
      addEntry({
        question: `איפה ${shortName} ממוקם?`,
        answer: `${shortName} ממוקם ב${street}${
          neighborhood ? `, באזור ${neighborhood}` : ""
        }, ${locality}.`,
      });
    }
  } else if (neighborhood) {
    if (shouldUseServiceAreaFaqWording) {
      addEntry(buildServiceAreaFaqEntry());
    } else {
      addEntry({
        question: `באיזה אזור פועל ${shortName}?`,
        answer: `${shortName} פועל באזור ${neighborhood}, ${locality}.`,
      });
    }
  } else if (shouldUseServiceAreaFaqWording) {
    addEntry(buildServiceAreaFaqEntry());
  }

  // How to contact.
  if (whatsapp || phone) {
    const channels: string[] = [];
    if (whatsapp) channels.push(`וואטסאפ ${whatsapp}`);
    if (phone) channels.push(`טלפון ${phone}`);
    addEntry({
      question: `איך יוצרים קשר עם ${shortName}?`,
      answer: `ניתן ליצור קשר עם ${shortName} ב${channels.join(" וב")}.`,
    });
  }

  // Opening hours.
  if (
    business.availability_mode === "regular_hours" &&
    business.opening_hours_text?.trim()
  ) {
    entries.push({
      question: `מה שעות הפעילות של ${shortName}?`,
      answer: business.opening_hours_text.trim(),
    });
  } else if (business.availability_mode === "by_appointment") {
    const isOrderBusiness = isDeliveryBusiness || isPickupBusiness;
    const question = isEventsCategory
      ? `איך מתאמים אירוע עם ${shortName}?`
      : isOrderBusiness
        ? `איך מתאמים הזמנה עם ${shortName}?`
        : shouldUseServiceAreaFaqWording
          ? `איך מתאמים שירות עם ${shortName}?`
          : `איך קובעים תור מול ${shortName}?`;
    const answer = isEventsCategory
      ? `אפשר לתאם אירוע מול ${shortName} מראש, דרך ערוצי הקשר שמופיעים בכרטיס.`
      : isOrderBusiness
        ? `ההזמנה מתבצעת מול ${shortName} בתיאום מראש, דרך ערוצי הקשר שמופיעים בכרטיס.`
        : shouldUseServiceAreaFaqWording
          ? `אפשר לתאם שירות מול ${shortName} מראש, דרך ערוצי הקשר שמופיעים בכרטיס.`
          : `אפשר לתאם מול ${shortName} מראש, דרך ערוצי הקשר שמופיעים בכרטיס.`;
    addEntry({
      question,
      answer,
    });
  }

  if (entries.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${canonicalUrl}#faq`,
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.answer,
      },
    })),
  };
}

/**
 * Public version of the auto-generated FAQ entries — same data the
 * FAQPage JSON-LD uses, exposed as a plain array so the detail page can
 * render the questions visibly. Keeping the on-page UI in sync with the
 * structured data is what unlocks Google's FAQ rich results.
 */
export function buildBusinessFaqEntries(
  business: BusinessRow
): Array<{ question: string; answer: string }> {
  const lds = buildBusinessFaqJsonLd(business);
  if (!lds) {
    return [];
  }
  return lds.mainEntity.map((entry) => ({
    question: entry.name,
    answer: entry.acceptedAnswer.text,
  }));
}

/**
 * Builds an ItemList schema for list pages, containing the businesses shown on the page.
 * Capped at 30 items to keep payloads reasonable.
 */
export function buildItemListJsonLd(
  businesses: ReadonlyArray<BusinessRow>,
  listUrl: string
) {
  const capped = businesses.slice(0, 30);
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "url": absoluteUrl(listUrl),
    "numberOfItems": capped.length,
    "itemListElement": capped.map((business, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "url": absoluteUrl(buildBusinessUrl(business.slug)),
    })),
  };
}

/**
 * Builds static FAQPage schema for pages containing visible FAQs (like /about or /how-it-works).
 */
export function buildStaticFaqJsonLd(
  faqs: ReadonlyArray<{ question: string; answer: string }>,
  pageUrl: string
) {
  if (faqs.length === 0) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absoluteUrl(pageUrl)}#faq`,
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };
}
