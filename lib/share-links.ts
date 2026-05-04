export const SITE_URL = "https://beeryaakovplus.co.il";

export function buildBusinessPath(slug: string): string {
  return `/business/${encodeURIComponent(slug)}`;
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

export function buildWhatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildBusinessShareUrl(name: string, slug: string): string {
  const businessUrl = buildBusinessUrl(slug, "whatsapp_share");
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
  return `/?${params.toString()}`;
}

export function buildBusinessReportIntentPath(slug: string): string {
  const params = new URLSearchParams({
    intent: "report-mistake",
    business: slug,
  });
  return `/?${params.toString()}`;
}

export function buildBusinessOwnerInviteShareUrl(): string {
  return buildWhatsappShareUrl(
    `היי, ראיתי שפתחו מאגר עסקים חדש ומסודר לבאר יעקב (BY+).
הם נותנים ל-50 העסקים הראשונים חשיפה בחינם ותג של מייסדים.
חשבתי עליך, כדאי לך להירשם שיופיע גם העסק שלך:
${SITE_URL}`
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
