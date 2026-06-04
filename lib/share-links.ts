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

// Bump when the OG/social image visual design changes. Because the routes
// return long-lived immutable Cache-Control headers, embedding `v` in the
// URL is what actually busts the CDN/browser cache.
const BUSINESS_SOCIAL_ASSET_VERSION = "4";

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

export function buildBusinessOgImagePath({
  name,
  category,
  serviceAreaLabel,
  badge,
}: {
  name: string;
  category: string;
  serviceAreaLabel?: string | null;
  badge?: string | null;
}): string | null {
  const cleanName = name.trim();
  const cleanCategory = category.trim();
  if (!cleanName || !cleanCategory) {
    return null;
  }

  const params = new URLSearchParams({
    name: cleanName,
    category: cleanCategory,
    v: BUSINESS_SOCIAL_ASSET_VERSION,
  });
  const cleanServiceAreaLabel = serviceAreaLabel?.trim();
  const cleanBadge = badge?.trim();
  if (cleanServiceAreaLabel) {
    params.set("serviceAreaLabel", cleanServiceAreaLabel);
  }
  if (cleanBadge) {
    params.set("badge", cleanBadge);
  }

  return `/api/og/business?${params.toString()}`;
}

export function buildBusinessOgImageUrl(
  args: Parameters<typeof buildBusinessOgImagePath>[0]
): string | null {
  const path = buildBusinessOgImagePath(args);
  return path ? `${SITE_URL}${path}` : null;
}

export type BusinessSocialAssetFormat = "square" | "story";

export function buildBusinessSocialAssetPath({
  format,
  name,
  category,
  serviceAreaLabel,
  badge,
  slug,
}: {
  format: BusinessSocialAssetFormat;
  name: string;
  category: string;
  serviceAreaLabel?: string | null;
  badge?: string | null;
  slug: string;
}): string | null {
  const cleanName = name.trim();
  const cleanCategory = category.trim();
  const cleanSlug = slug.trim();
  if (!cleanName || !cleanCategory || !cleanSlug) {
    return null;
  }

  const params = new URLSearchParams({
    format,
    name: cleanName,
    category: cleanCategory,
    slug: cleanSlug,
    v: BUSINESS_SOCIAL_ASSET_VERSION,
  });
  const cleanServiceAreaLabel = serviceAreaLabel?.trim();
  const cleanBadge = badge?.trim();
  if (cleanServiceAreaLabel) {
    params.set("serviceAreaLabel", cleanServiceAreaLabel);
  }
  if (cleanBadge) {
    params.set("badge", cleanBadge);
  }

  return `/api/social/business?${params.toString()}`;
}

export function buildBusinessSocialAssetUrl(
  args: Parameters<typeof buildBusinessSocialAssetPath>[0]
): string | null {
  const path = buildBusinessSocialAssetPath(args);
  return path ? `${SITE_URL}${path}` : null;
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
    `מצאתי את ${name} בבאר יעקב+!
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
    `היי, הגעתי אליכם דרך האתר BY+ באר יעקב פלוס. אשמח לקבל פרטים לגבי ${businessName}.`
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
