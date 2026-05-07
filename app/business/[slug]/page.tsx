import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import WhatsAppShareButton from "@/components/shared/whatsapp-share-button";
import LaunchEventOnView from "@/components/shared/launch-event-on-view";
import TrackedLink from "@/components/shared/tracked-link";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import {
  fetchPublishedBusinessBySlug,
  getBusinessInitial,
  type BusinessRow,
} from "@/lib/businesses";
import {
  buildBusinessLocationQuery,
  buildGoogleMapsUrl,
  buildWazeUrl,
} from "@/lib/navigation-links";
import {
  buildBusinessOgImagePath,
  buildBusinessReportIntentPath,
  buildBusinessUpdateIntentPath,
  buildBusinessUrl,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import {
  formatStructuredHoursRows,
  getAvailabilityBadge,
  hasAnyStructuredHours,
  normalizeStructuredHours,
  WEEKDAYS,
} from "@/lib/availability";
import {
  getPublicServiceAreaBadgeText,
  getPublicServiceModeText,
  shouldShowServiceAreaBadge,
} from "@/lib/service-area";

type BusinessPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { slug } = await params;
  const business = await fetchPublishedBusinessBySlug(decodeURIComponent(slug));

  if (!business) {
    return {
      title: "עסק לא נמצא · באר יעקב פלוס",
    };
  }

  const category = business.category.trim();
  const isServiceAreaBusiness =
    business.service_area_type === "serves_beer_yaakov";
  const title = isServiceAreaBusiness
    ? `${business.name} לתושבי באר יעקב | ${category} | BY+`
    : `${business.name} בבאר יעקב | ${category} | BY+`;
  const description = isServiceAreaBusiness
    ? `${business.name} נותן שירות לתושבי באר יעקב. פרטי קשר, ניווט וזמינות ב־BY+ באר יעקב פלוס.`
    : `${business.name} בקטגוריית ${category}. פרטי קשר, ניווט, וואטסאפ וזמינות ב־BY+ באר יעקב פלוס.`;
  const serviceAreaLabel = getPublicServiceAreaBadgeText(business);
  const ogImage =
    buildBusinessOgImagePath({
      name: business.name,
      category,
      serviceAreaLabel,
      badge: business.is_founder_business ? "מייסדי BY+ · נבחרת ההשקה" : "חותמת איכות BY+",
    }) ?? "/og.jpg";

  return {
    title,
    description,
    alternates: {
      canonical: buildBusinessUrl(business.slug),
    },
    openGraph: {
      title,
      description,
      url: buildBusinessUrl(business.slug),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${business.name} | BY+ באר יעקב פלוס`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { slug } = await params;
  const business = await fetchPublishedBusinessBySlug(decodeURIComponent(slug));

  if (!business) {
    notFound();
  }

  const phone = business.public_phone?.trim() ?? "";
  const whatsapp = business.public_whatsapp?.trim() ?? "";
  const website = business.website_url?.trim() ?? "";
  const social = business.social_url?.trim() ?? "";
  const hours = business.opening_hours_text?.trim() ?? "";
  const availabilityNote = business.availability_note?.trim() ?? "";
  const availabilityBadge = getAvailabilityBadge(business);
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const isServiceAreaBusiness = shouldShowServiceAreaBadge(business);
  const serviceModeText = getPublicServiceModeText(business);
  const structuredHoursRows =
    hasAnyStructuredHours(business.opening_hours_structured)
      ? formatStructuredHoursRows(business.opening_hours_structured)
      : [];
  const hasStructuredHours = structuredHoursRows.length > 0;
  const shouldShowHours =
    hours.length > 0 &&
    !isSameAvailabilityText(hours, availabilityBadge?.label) &&
    (!hasStructuredHours || isUsefulHoursContext(hours, availabilityBadge?.label));
  const shouldShowAvailabilityNote =
    availabilityNote.length > 0 && availabilityNote !== hours;
  const isRegularHoursMissingStructured =
    business.availability_mode === "regular_hours" &&
    !hasStructuredHours;
  const benefit = business.launch_benefit_text?.trim() ?? "";
  const location = getSafeLocationLabel(
    buildBusinessLocationQuery(business)?.query ?? "",
    isServiceAreaBusiness
  );
  const locationLabel = isServiceAreaBusiness ? "מיקום העסק" : "כתובת / אזור";
  const wazeUrl = buildWazeUrl(business);
  const googleMapsUrl = buildGoogleMapsUrl(business);
  const lastUpdated = formatLastReviewedDate(
    business.last_reviewed_at ?? business.updated_at
  );
  const jsonLd = buildBusinessJsonLd(business);

  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-8 lg:py-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <LaunchEventOnView
          eventName="business_detail_view"
          businessId={business.id}
          businessSlug={business.slug}
          category={business.category}
        />

        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex rounded-full border border-[rgba(99,108,200,0.25)] bg-[#161728] px-3 py-1.5 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            חזרה למדריך
          </Link>
        </div>

        <article className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.2)] bg-[#161728] shadow-[0_24px_70px_rgba(0,0,0,0.32)]">
          <div className="border-b border-[rgba(99,108,200,0.18)] bg-[#111220] p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F6FE8] to-[#8B5CF6] text-3xl font-bold text-white">
                {getBusinessInitial(business.name)}
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[rgba(79,111,232,0.12)] px-3 py-1 text-xs font-semibold text-[#8EA2FF]">
                    {business.category}
                  </span>
                  {business.is_founder_business ? (
                    <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
                      מייסדי BY+ · נבחרת ההשקה
                    </span>
                  ) : null}
                  <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                    חותמת איכות BY+
                  </span>
                  {availabilityBadge ? (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${getAvailabilityBadgeClass(
                        availabilityBadge.tone
                      )}`}
                    >
                      {availabilityBadge.tone === "open" ? (
                        <span aria-hidden="true" className="by-livedot" />
                      ) : null}
                      {availabilityBadge.label}
                    </span>
                  ) : null}
                  {serviceAreaBadge ? (
                    <span className="rounded-full border border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.12)] px-3 py-1 text-xs font-semibold text-[#9AA9FF]">
                      {serviceAreaBadge}
                    </span>
                  ) : null}
                </div>

                <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF] sm:text-4xl">
                  {business.name}
                </h1>
                <p className="whitespace-pre-line text-base leading-8 text-[#C3C8E8]">
                  {sanitizeDisplayText(business.description)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_0.85fr]">
            <section className="space-y-4" aria-labelledby="business-details-title">
              <h2 id="business-details-title" className="text-xl font-semibold">
                פרטי העסק
              </h2>

              <dl className="grid gap-3 text-sm text-[#9DA3C8]">
                {location ? (
                  <InfoRow label={locationLabel} value={location} />
                ) : null}
                {shouldShowHours ? (
                  <InfoRow label="שעות פעילות" value={hours} />
                ) : null}
                {phone ? <InfoRow label="טלפון" value={phone} /> : null}
                {lastUpdated ? <InfoRow label="עודכן לאחרונה" value={lastUpdated} /> : null}
              </dl>

              {isServiceAreaBusiness ? (
                <section className="rounded-2xl border border-[rgba(79,111,232,0.24)] bg-[rgba(79,111,232,0.08)] px-4 py-3">
                  <h3 className="text-sm font-semibold text-[#EEF0FF]">
                    שירות לתושבי באר יעקב
                  </h3>
                  <p className="mt-1 text-sm leading-7 text-[#C3C8E8]">
                    העסק אינו בהכרח ממוקם בבאר יעקב, אך נותן שירות גם לתושבי העיר.
                  </p>
                  <dl className="mt-3 grid gap-2 text-sm text-[#9DA3C8]">
                    {location ? (
                      <InlineInfoRow label="מיקום העסק" value={location} />
                    ) : null}
                    <InlineInfoRow label="שירות לתושבי באר יעקב" value="כן" />
                    {serviceModeText ? (
                      <InlineInfoRow label="אופן שירות" value={serviceModeText} />
                    ) : null}
                    {business.service_area_note?.trim() ? (
                      <InlineInfoRow
                        label="הערת שירות"
                        value={business.service_area_note.trim()}
                      />
                    ) : null}
                  </dl>
                </section>
              ) : null}

              {structuredHoursRows.length > 0 ? (
                <section
                  className="rounded-2xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-4 py-3"
                  aria-labelledby="weekly-hours-title"
                >
                  <h3
                    id="weekly-hours-title"
                    className="text-sm font-semibold text-[#EEF0FF]"
                  >
                    שעות שבועיות
                  </h3>
                  <dl className="mt-2 grid gap-1 text-sm leading-7 text-[#9DA3C8]">
                    {structuredHoursRows.map((row) => (
                      <div key={row.key} className="flex justify-between gap-3">
                        <dt className="font-medium text-[#EEF0FF]">{row.label}</dt>
                        <dd>{row.text}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              {shouldShowAvailabilityNote ? (
                <p className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-3 text-sm leading-7 text-[#9DA3C8]">
                  {availabilityNote}
                </p>
              ) : null}

              {isRegularHoursMissingStructured ? (
                <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                  שעות מובנות טרם הוגדרו. יש לוודא זמינות מול העסק לפני הגעה.
                </p>
              ) : shouldShowHours || structuredHoursRows.length > 0 ? (
                <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                  יש לוודא זמינות מול העסק לפני הגעה.
                </p>
              ) : (
                <p className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-3 text-sm leading-7 text-[#9DA3C8]">
                  זמינות ושעות פעילות יתעדכנו לאחר בדיקה נוספת מול העסק.
                </p>
              )}

              {benefit ? (
                <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                  הטבת השקה: {benefit}
                </p>
              ) : null}
            </section>

            <aside className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-4">
              <h2 className="text-lg font-semibold text-[#EEF0FF]">
                פעולות
              </h2>
              <div className="grid gap-2 text-sm font-semibold">
                {whatsapp ? (
                  <TrackedLink
                    href={buildBusinessWhatsappContactUrl(whatsapp, business.name)}
                    eventName="whatsapp_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-3 text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    WhatsApp
                  </TrackedLink>
                ) : null}
                {phone ? (
                  <TrackedLink
                    href={`tel:${phone}`}
                    eventName="phone_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    חיוג
                  </TrackedLink>
                ) : null}
                {wazeUrl ? (
                  <TrackedLink
                    href={wazeUrl}
                    eventName="waze_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.08)] px-4 py-3 text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    ניווט
                  </TrackedLink>
                ) : null}
                {googleMapsUrl && !wazeUrl ? (
                  <TrackedLink
                    href={googleMapsUrl}
                    eventName="google_maps_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    ניווט
                  </TrackedLink>
                ) : null}
                {website ? (
                  <TrackedLink
                    href={website}
                    eventName="website_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    אתר העסק
                  </TrackedLink>
                ) : null}
                {social ? (
                  <TrackedLink
                    href={social}
                    eventName="social_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    רשת חברתית
                  </TrackedLink>
                ) : null}
              </div>

              <div className="grid gap-2 border-t border-[rgba(99,108,200,0.18)] pt-4">
                <p className="text-xs font-semibold text-[#5B6080]">
                  עזרה ועדכונים
                </p>
                <WhatsAppShareButton
                  businessName={business.name}
                  slug={business.slug}
                  businessId={business.id}
                  category={business.category}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.08)] px-4 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                />
                <TrackedLink
                  href={buildBusinessReportIntentPath(business.slug)}
                  eventName="report_mistake_click"
                  businessId={business.id}
                  businessSlug={business.slug}
                  category={business.category}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(99,108,200,0.25)] px-4 py-3 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  דווחו על טעות
                </TrackedLink>
                <TrackedLink
                  href={buildBusinessUpdateIntentPath(business.slug)}
                  eventName="update_business_click"
                  businessId={business.id}
                  businessSlug={business.slug}
                  category={business.category}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(99,108,200,0.25)] px-4 py-3 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  עדכון פרטים
                </TrackedLink>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

function isSameAvailabilityText(
  value: string,
  availabilityLabel: string | undefined
): boolean {
  const normalizedValue = value.trim().replace(/\s+/g, " ");
  const normalizedLabel = availabilityLabel?.trim().replace(/\s+/g, " ") ?? "";
  return (
    normalizedValue.length > 0 &&
    normalizedLabel.length > 0 &&
    normalizedValue === normalizedLabel
  );
}

function isUsefulHoursContext(
  value: string,
  availabilityLabel: string | undefined
): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || isSameAvailabilityText(trimmed, availabilityLabel)) {
    return false;
  }

  return !looksLikeScheduleOnly(trimmed);
}

function looksLikeScheduleOnly(value: string): boolean {
  const withoutTimes = value
    .replace(/\d{1,2}:\d{2}/g, "")
    .replace(
      /ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת|יום|ימים|א|ב|ג|ד|ה|ו|ש|עד|סגור/g,
      ""
    )
    .replace(/[0-9\s:.,;'"׳״/\\|()[\]{}+\-–—_]+/g, "");

  return withoutTimes.trim().length === 0;
}

function getAvailabilityBadgeClass(tone: "open" | "closed" | "neutral" | "warning"): string {
  if (tone === "open") {
    return "border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] text-[#2DD4BF]";
  }
  if (tone === "closed") {
    return "border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.1)] text-[#FBBF24]";
  }
  if (tone === "warning") {
    return "border-[rgba(239,68,68,0.35)] bg-[rgba(239,68,68,0.1)] text-[#FCA5A5]";
  }
  return "border-[rgba(99,108,200,0.35)] bg-[rgba(99,108,200,0.1)] text-[#9DA3C8]";
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-4 py-3">
      <dt className="text-xs font-semibold text-[#5B6080]">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm leading-7 text-[#EEF0FF]">
        {value}
      </dd>
    </div>
  );
}

function InlineInfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <dt className="min-w-[8rem] text-xs font-semibold text-[#8EA2FF]">
        {label}
      </dt>
      <dd className="whitespace-pre-line text-[#EEF0FF]">{value}</dd>
    </div>
  );
}

function formatLastReviewedDate(iso: string | null | undefined): string {
  if (!iso) {
    return "לאחר בדיקה";
  }
  try {
    return new Intl.DateTimeFormat("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "לאחר בדיקה";
  }
}

function buildBusinessJsonLd(business: BusinessRow) {
  const sameAs = [business.website_url, business.social_url]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value));
  const addressText = [business.address, business.neighborhood]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(", ");

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: business.description,
    url: buildBusinessUrl(business.slug),
    telephone: business.public_phone?.trim() || undefined,
    address: addressText
      ? {
          "@type": "PostalAddress",
          streetAddress: addressText,
          addressLocality: business.city,
          addressCountry: "IL",
        }
      : undefined,
    areaServed: "באר יעקב",
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    openingHoursSpecification:
      business.availability_mode === "regular_hours"
        ? buildOpeningHoursSpecification(business.opening_hours_structured)
        : undefined,
  };
}

function buildOpeningHoursSpecification(value: unknown) {
  const structured = normalizeStructuredHours(value);
  if (!structured) {
    return undefined;
  }

  const rows = WEEKDAYS.flatMap(({ key, label }) => {
    const intervals = structured[key] ?? [];
    return intervals.map(([open, close]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${getSchemaDayName(label)}`,
      opens: open,
      closes: close,
    }));
  });

  return rows.length > 0 ? rows : undefined;
}



function getSafeLocationLabel(location: string, isServiceAreaBusiness: boolean): string {
  const cleaned = sanitizeDisplayText(location).replace(/^[,\-\s]+/, "");
  const withoutPunctuation = cleaned.replace(/[\s,\-]/g, "");
  const cityOnly = withoutPunctuation === "באריעקב";
  if (!cleaned || cleaned === "-" || cityOnly) {
    return isServiceAreaBusiness ? "שירות באזור באר יעקב" : "בתיאום מראש";
  }
  return cleaned;
}

function sanitizeDisplayText(value: string): string {
  return value.replace(/�/g, "").replace(/\s+/g, " ").trim();
}
function getSchemaDayName(hebrewDay: string): string {
  const map: Record<string, string> = {
    ראשון: "Sunday",
    שני: "Monday",
    שלישי: "Tuesday",
    רביעי: "Wednesday",
    חמישי: "Thursday",
    שישי: "Friday",
    שבת: "Saturday",
  };
  return map[hebrewDay] ?? "Sunday";
}
