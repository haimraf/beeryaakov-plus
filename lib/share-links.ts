import { quoteBusinessName } from "@/lib/business-name";
import {
  appendMarketingUtmParams,
  MARKETING_LINK_PRESETS,
} from "@/lib/marketing-links";

export const SITE_URL = "https://beeryaakovplus.co.il";

export function buildCanonicalUrl(path: string = "/"): string {
  const normalizedPath = path.trim();
  const url = new URL(
    normalizedPath.startsWith("/") ? normalizedPath : `/${normalizedPath}`,
    SITE_URL
  );
  url.search = "";
  url.hash = "";
  return url.toString();
}

// Bump when the visual design of the share images changes (the content part of
// `v` below takes care of business edits on its own).
const BUSINESS_SOCIAL_ASSET_VERSION = "5";

export function buildBusinessPath(slug: string): string {
  return `/business/${encodeURIComponent(slug)}`;
}

export function buildBusinessCanonicalUrl(slug: string): string {
  return buildCanonicalUrl(buildBusinessPath(slug));
}

export function buildCategoryPath(slug: string): string {
  return `/category/${encodeURIComponent(slug)}`;
}

export function buildCategoryCanonicalUrl(slug: string): string {
  return buildCanonicalUrl(buildCategoryPath(slug));
}

export function buildBusinessUrl(
  slug: string,
  ref?: "whatsapp_share"
): string {
  const url = new URL(buildBusinessPath(slug), SITE_URL);
  if (ref) {
    url.searchParams.set("ref", ref);
  }
  return url.toString();
}

export type BusinessShareImageFormat = "og" | "square" | "story";

type BusinessShareImageArgs = {
  slug: string;
  name: string;
  category: string;
  serviceAreaLabel?: string | null;
  badge?: string | null;
};

/** The address the server caches by: one per business and format. */
export function buildBusinessShareImageBasePath(
  slug: string,
  format: BusinessShareImageFormat
): string {
  return `/share/business/${encodeURIComponent(slug.trim())}/${format}.png`;
}

/**
 * The picture is drawn from the database, not from this URL. `v` is a
 * fingerprint of the text shown in it: the server ignores it, but browsers and
 * link-preview crawlers see a new address whenever the content changes.
 */
export function buildBusinessShareImagePath(
  format: BusinessShareImageFormat,
  { slug, name, category, serviceAreaLabel, badge }: BusinessShareImageArgs
): string | null {
  const cleanSlug = slug.trim();
  const cleanName = name.trim();
  const cleanCategory = category.trim();
  if (!cleanSlug || !cleanName || !cleanCategory) {
    return null;
  }

  const fingerprint = hashText(
    JSON.stringify([
      cleanName,
      cleanCategory,
      serviceAreaLabel?.trim() ?? "",
      badge?.trim() ?? "",
    ])
  );
  return `${buildBusinessShareImageBasePath(cleanSlug, format)}?v=${BUSINESS_SOCIAL_ASSET_VERSION}-${fingerprint}`;
}

export function buildBusinessShareImageUrl(
  format: BusinessShareImageFormat,
  args: BusinessShareImageArgs
): string | null {
  const path = buildBusinessShareImagePath(format, args);
  return path ? `${SITE_URL}${path}` : null;
}

// 32-bit FNV-1a. Synchronous and dependency-free because the promo kit builds
// these URLs in the browser too. Not a security measure.
function hashText(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function buildWhatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildBusinessShareUrl(name: string, slug: string): string {
  const businessUrl = appendMarketingUtmParams(
    buildBusinessUrl(slug, "whatsapp_share"),
    MARKETING_LINK_PRESETS.whatsappBusinessCardShare()
  );
  return buildWhatsappShareUrl(
    `מצאתי את ${quoteBusinessName(name)} בבאר יעקב+!
הנה הפרטים:
${businessUrl}

BY+ | התשובה שלכם ב־10 שניות`
  );
}

export function buildBusinessUpdateIntentPath(slug: string): string {
  const params = new URLSearchParams({
    intent: "business-update",
    business: slug,
  });
  return `/join?${params.toString()}`;
}

export function buildBusinessReportIntentPath(slug: string): string {
  const params = new URLSearchParams({
    intent: "report-mistake",
    business: slug,
  });
  return `/join?${params.toString()}`;
}

export function buildBusinessOwnerInviteShareUrl(): string {
  const ownerInviteJoinUrl = appendMarketingUtmParams(
    `${SITE_URL}/join?submitter=business&source=owner-invite`,
    MARKETING_LINK_PRESETS.whatsappOwnerInvite()
  );

  return buildWhatsappShareUrl(
    `היי, יש מדריך מקומי חדש לבאר יעקב (BY+).
ההופעה הבסיסית בחינם, וכל עסק נבדק ידנית לפני פרסום.
חשבתי שכדאי שהעסק שלך יופיע שם:
${ownerInviteJoinUrl}`
  );
}

export function buildBusinessWhatsappContactUrl(
  rawWhatsapp: string,
  businessName: string
): string {
  const digitsOnly = rawWhatsapp.replace(/\D/g, "");
  if (digitsOnly.length === 0) {
    return "#";
  }

  const message = encodeURIComponent(
    `היי, הגעתי אליכם דרך האתר BY+ באר יעקב פלוס. אשמח לקבל פרטים לגבי ${quoteBusinessName(businessName)}.`
  );
  if (
    digitsOnly.startsWith("0") &&
    digitsOnly.length >= 9 &&
    digitsOnly.length <= 10
  ) {
    return `https://wa.me/972${digitsOnly.slice(1)}?text=${message}`;
  }
  return `https://wa.me/${digitsOnly}?text=${message}`;
}
