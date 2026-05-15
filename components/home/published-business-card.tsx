import { memo } from "react";

import {
  getBusinessInitial,
  getBusinessTrustBadge,
  getCategoryAccent,
  type BusinessRow,
} from "@/lib/businesses";
import WhatsAppShareButton from "@/components/shared/whatsapp-share-button";
import LaunchEventOnView from "@/components/shared/launch-event-on-view";
import BusinessCardClickTracker from "@/components/shared/business-card-click-tracker";
import ReportMistakeForm from "@/components/shared/report-mistake-form";
import TrackedLink from "@/components/shared/tracked-link";
import PublicIcon from "@/components/shared/public-icon";
import type { FunnelEventSource } from "@/lib/funnel-events";
import {
  formatStructuredHoursSummary,
  getAvailabilityDisclaimer,
  getAvailabilityBadge,
  isSameAvailabilityText,
  isUsefulHoursContext,
  shouldShowPublicAvailabilityNote,
} from "@/lib/availability";
import {
  buildBusinessLocationQuery,
  buildGoogleMapsUrl,
  buildWazeUrl,
  getNavigationLabel,
} from "@/lib/navigation-links";
import {
  buildBusinessPath,
  buildBusinessUpdateIntentPath,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import { getBusinessExternalLinkMeta } from "@/lib/business-external-link";
import { getBusinessExternalLinkTheme } from "@/lib/business-external-link-theme";
import {
  getPublicServiceAreaBadgeText,
  getPublicServiceModeText,
} from "@/lib/service-area";

type Props = {
  business: BusinessRow;
  featured?: boolean;
  source?: FunnelEventSource | null;
};

/**
 * Public-facing card for a single published business.
 *
 * Visual notes:
 * - Initial avatar (first letter of name) with a stable category-derived
 *   color, for instant visual identification.
 * - Thin gradient stripe on top, also category-derived.
 * - Stronger hover lift (4px) with colored shadow.
 * - Fade-in animation on first render via globals.css `.by-fade-up` class.
 *
 * We never claim "פתוח עכשיו" — opening_hours_text is free text and we don't
 * parse Hebrew schedules yet. The text is rendered as-is.
 *
 * launch_benefit_text shows only when the business is published AND the
 * field is non-empty, so we never produce fake offers.
 */
function PublishedBusinessCardComponent({ business, featured = false, source }: Props) {
  const accent = getCategoryAccent(business.category);
  const initial = getBusinessInitial(business.name);
  const trustBadge = getBusinessTrustBadge(business);

  const locationQuery = buildBusinessLocationQuery(business);
  const location = locationQuery?.query ?? "";
  const hours = business.opening_hours_text?.trim() ?? "";
  const availabilityNote = business.availability_note?.trim() ?? "";
  const structuredHoursSummary = formatStructuredHoursSummary(
    business.opening_hours_structured
  );
  const availabilityBadge = getAvailabilityBadge(business);
  const availabilityDisclaimer = getAvailabilityDisclaimer(business);
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const serviceModeText = getPublicServiceModeText(business);
  const hoursDisplay = getNonDuplicateHoursDisplay(
    hours,
    structuredHoursSummary,
    availabilityBadge?.label
  );
  const shouldShowAvailabilityNote = shouldShowPublicAvailabilityNote(
    availabilityNote,
    [hoursDisplay, availabilityBadge?.label, availabilityDisclaimer]
  );
  const phone = business.public_phone?.trim() ?? "";
  const whatsapp = business.public_whatsapp?.trim() ?? "";
  const website = business.website_url?.trim() ?? "";
  const externalLinkMeta = getBusinessExternalLinkMeta(website);
  const externalLinkTheme = getBusinessExternalLinkTheme(
    website,
    externalLinkMeta
  );
  const social = business.social_url?.trim() ?? "";
  const socialLinkMeta = getBusinessExternalLinkMeta(social);
  const socialLinkTheme = getBusinessExternalLinkTheme(social, socialLinkMeta);
  const benefit = business.launch_benefit_text?.trim() ?? "";
  const detailPath = buildBusinessPath(business.slug);
  const updateDetailsPath = buildBusinessUpdateIntentPath(business.slug);
  const sanitizedDescription = sanitizeDisplayText(business.description);
  const compactDescription = getCompactDescription(sanitizedDescription);
  const hasLongDescription =
    compactDescription.trim() !== sanitizedDescription.trim();
  const lastUpdatedLabel = formatLastReviewedDate(
    business.last_reviewed_at ?? business.updated_at
  );

  // Step 1.15: navigation deep links built from address/neighborhood + city.
  // Both URLs return null when the business has no usable location, in which
  // case the buttons stay hidden. `precision` lets us flag area-only routing.
  const wazeUrl = buildWazeUrl(business);
  const googleMapsUrl = buildGoogleMapsUrl(business);
  const locationPrecision = locationQuery?.precision ?? null;
  const navigationLabel = getNavigationLabel(business);

  return (
    <article className={`by-business-card by-fade-up relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[rgba(99,102,241,0.32)] bg-[linear-gradient(155deg,rgba(13,22,43,0.9),rgba(18,30,58,0.84),rgba(7,11,26,0.96))] p-5 shadow-[0_14px_36px_rgba(2,6,20,0.45)] transition duration-300 sm:backdrop-blur-xl hover:-translate-y-0.5 hover:border-[rgba(34,230,210,0.4)] hover:shadow-[0_18px_44px_rgba(99,102,241,0.18)] ${featured ? "lg:p-6" : ""}`}>
      <LaunchEventOnView
        eventName="business_card_view"
        businessId={business.id}
        businessSlug={business.slug}
        category={business.category}
      />
      {/* Category-colored gradient stripe across the top edge. */}
      <div
        aria-hidden="true"
        className={`by-business-card__stripe absolute inset-x-0 top-0 h-[3px] ${accent.gradientStripe}`}
      />

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`by-business-card__avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-bold shadow-sm ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="by-business-card__tags flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[rgba(79,111,232,0.12)] px-2.5 py-0.5 text-xs font-medium text-[#4F6FE8]">
                {business.category}
              </span>
              {trustBadge.tone === "founder" ? (
                <span
                  className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-2.5 py-0.5 text-xs font-semibold text-[#FBBF24]"
                  title={trustBadge.title}
                >
                  {trustBadge.label}
                </span>
              ) : null}
              <span
                className="inline-flex items-center gap-1 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-2.5 py-0.5 text-xs font-semibold text-[#2DD4BF]"
                title={
                  trustBadge.tone === "curated"
                    ? trustBadge.title
                    : "הכרטיס נבדק ידנית לפני פרסום."
                }
              >
                <QualitySealIcon className="h-3.5 w-3.5" />
                {trustBadge.tone === "curated" ? trustBadge.label : "נבדק ידנית"}
              </span>
              {availabilityBadge ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getAvailabilityBadgeClass(
                    availabilityBadge.tone
                  )}`}
                >
                  {availabilityBadge.tone === "open" ? (
                    <span aria-hidden="true" className="by-livedot" />
                  ) : null}
                  {availabilityBadge.label}
                </span>
              ) : null}
              {business.neighborhood &&
                business.neighborhood.trim().length > 0 &&
                business.neighborhood !== "אחר / לא בטוח" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(139,92,246,0.36)] bg-[rgba(139,92,246,0.1)] px-2.5 py-0.5 text-xs font-semibold text-[#C4B5FD]">
                  <PublicIcon name="map-pin" className="h-3.5 w-3.5" />
                  {business.neighborhood}
                </span>
              ) : null}
              {serviceAreaBadge ? (
                <span className="rounded-full border border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.12)] px-2.5 py-0.5 text-xs font-semibold text-[#9AA9FF]">
                  {serviceAreaBadge}
                </span>
              ) : null}
            </div>
            <BusinessCardClickTracker
              href={detailPath}
              businessSlug={business.slug}
              businessName={business.name}
              category={business.category}
              source={source}
              className={`by-business-card__title block break-words font-semibold text-[#EEF0FF] transition hover:text-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] ${featured ? "text-xl sm:text-2xl" : "text-lg"}`}
            >
              {business.name}
            </BusinessCardClickTracker>
          </div>
        </div>

        <p className={`by-business-card__description whitespace-pre-line leading-6 text-[#9DA3C8] ${featured ? "text-base" : "text-sm"}`}>
          {compactDescription}
        </p>
        {hasLongDescription ? (
          <BusinessCardClickTracker
            href={detailPath}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
            source={source}
            className="-mt-1 inline-flex text-xs font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            קראו את הפרטים המלאים
          </BusinessCardClickTracker>
        ) : null}

        {location.length > 0 || hoursDisplay.length > 0 ? (
          <div className="rounded-xl border border-[rgba(99,108,200,0.2)] bg-[rgba(8,17,34,0.35)] p-3">
            <dl className="by-business-card__meta space-y-1.5 text-sm text-[#9DA3C8]">
              {location.length > 0 ? (
                <div className="flex min-w-0 items-start gap-2">
                  <PublicIcon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                  <dt className="shrink-0 font-medium text-[#EEF0FF]">כתובת / אזור:</dt>
                  <dd className="min-w-0 break-words">
                    {getSafeLocationLabel(location, serviceAreaBadge)}
                  </dd>
                </div>
              ) : null}
              {hoursDisplay.length > 0 ? (
                <div className="flex min-w-0 items-start gap-2">
                  <PublicIcon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <dt className="shrink-0 font-medium text-[#EEF0FF]">שעות:</dt>
                  <dd className="min-w-0 whitespace-pre-line break-words leading-5">
                    {hoursDisplay}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}
        {serviceModeText ? (
          <p className="inline-flex items-start gap-1.5 text-xs leading-5 text-[#9DA3C8]">
            <PublicIcon name="users" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9AA9FF]" />
            שירות לתושבים: {serviceModeText}
          </p>
        ) : null}
        {availabilityDisclaimer ? (
          <p className="text-xs leading-5 text-[#5B6080]">
            {availabilityDisclaimer}
          </p>
        ) : null}
        {shouldShowAvailabilityNote ? (
          <p className="rounded-xl border border-[rgba(99,108,200,0.24)] bg-[rgba(17,18,32,0.7)] px-3 py-2 text-xs leading-5 text-[#9DA3C8]">
            {availabilityNote}
          </p>
        ) : null}

        {benefit.length > 0 ? (
          <p className="inline-flex items-start gap-2 rounded-xl border border-[rgba(251,191,36,0.32)] bg-[rgba(251,191,36,0.10)] px-3 py-2 text-xs leading-6 text-[#FBBF24]">
            <PublicIcon name="gift" className="mt-1 h-3.5 w-3.5 shrink-0" />
            הטבת השקה: {benefit}
          </p>
        ) : null}
      </div>

      {phone.length > 0 ||
        whatsapp.length > 0 ||
        website.length > 0 ||
        social.length > 0 ||
        wazeUrl !== null ||
        googleMapsUrl !== null ? (
        <div className="space-y-3 border-t border-[rgba(99,108,200,0.2)] pt-3">
          <p className="text-[11px] font-semibold tracking-[0.15em] text-[#94A3B8]">פעולות מהירות</p>
          <div className="by-business-card__actions grid grid-cols-2 gap-2 text-sm font-medium sm:grid-cols-3">
            {whatsapp.length > 0 ? (
              <TrackedLink
                href={buildWhatsappLink(whatsapp, business.name)}
                eventName="whatsapp_click"
                businessId={business.id}
                businessSlug={business.slug}
                businessName={business.name}
                category={business.category}
                source={source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-2.5 py-2 text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <PublicIcon name="whatsapp" className="h-4 w-4" />
                <span>WhatsApp</span>
              </TrackedLink>
            ) : null}
            {phone.length > 0 ? (
              <TrackedLink
                href={`tel:${phone}`}
                eventName="phone_click"
                businessId={business.id}
                businessSlug={business.slug}
                businessName={business.name}
                category={business.category}
                source={source}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-2.5 py-2 text-[#DDE3FF] shadow-sm transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <PublicIcon name="phone" className="h-4 w-4" />
                <span>חיוג</span>
              </TrackedLink>
            ) : null}
            {wazeUrl !== null ? (
              <TrackedLink
                href={wazeUrl}
                eventName="waze_click"
                businessId={business.id}
                businessSlug={business.slug}
                businessName={business.name}
                category={business.category}
                source={source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(45,212,191,0.34)] bg-[rgba(45,212,191,0.07)] px-2.5 py-2 text-[#2DD4BF] shadow-sm transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <PublicIcon name="navigation" className="h-4 w-4" />
                <span>{navigationLabel ?? "ניווט"}</span>
              </TrackedLink>
            ) : null}
            {googleMapsUrl !== null && wazeUrl === null ? (
              <TrackedLink
                href={googleMapsUrl}
                eventName="google_maps_click"
                businessId={business.id}
                businessSlug={business.slug}
                category={business.category}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-2.5 py-2 text-[#DDE3FF] shadow-sm transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <PublicIcon name="map-pin" className="h-4 w-4" />
                <span>{navigationLabel ?? "ניווט"}</span>
              </TrackedLink>
            ) : null}
            {website.length > 0 ? (
              <TrackedLink
                href={website}
                eventName="website_click"
                businessId={business.id}
                businessSlug={business.slug}
                category={business.category}
                target="_blank"
                rel="noopener noreferrer"
                className={`col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:col-span-1 ${externalLinkTheme.buttonClassName}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${externalLinkTheme.iconWrapperClassName}`}
                >
                  <PublicIcon name={externalLinkMeta.icon} className="h-3.5 w-3.5" />
                </span>
                <span>{externalLinkMeta.label}</span>
              </TrackedLink>
            ) : null}
            {social.length > 0 ? (
              <TrackedLink
                href={social}
                eventName="social_click"
                businessId={business.id}
                businessSlug={business.slug}
                category={business.category}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] ${socialLinkTheme.buttonClassName}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${socialLinkTheme.iconWrapperClassName}`}
                >
                  <PublicIcon name="external-link" className="h-3.5 w-3.5" />
                </span>
                <span>
                  {socialLinkMeta.kind === "social"
                    ? socialLinkMeta.label
                    : "רשת חברתית"}
                </span>
              </TrackedLink>
            ) : null}
          </div>
          {locationPrecision === "neighborhood" ? (
            <p className="text-[11px] text-[#5B6080]">פתיחה במפה לפי אזור</p>
          ) : null}
        </div>
      ) : null}

      <div className="border-t border-[rgba(99,108,200,0.16)] pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5B6080]">
          <span>{lastUpdatedLabel}</span>
          <span className="rounded-full border border-[rgba(45,212,191,0.18)] bg-[rgba(45,212,191,0.06)] px-2.5 py-1 font-medium text-[#8FEFE4]">
            מוכן לשיתוף כששואלים בקבוצה
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <BusinessCardClickTracker
            href={detailPath}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
            source={source}
            className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3 py-2 text-sm font-semibold text-[#DDE3FF] shadow-sm transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            צפייה בכרטיס
          </BusinessCardClickTracker>
          <WhatsAppShareButton
            businessName={business.name}
            slug={business.slug}
            businessId={business.id}
            category={business.category}
            source={source}
            label="שתפו ב־WhatsApp"
            className="inline-flex items-center justify-center rounded-xl border border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.07)] px-3 py-2 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] hover:text-[#CCFFFA] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          />
        </div>

        <div className="mt-3 grid gap-2">
          <ReportMistakeForm
            businessId={business.id}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <TrackedLink
              href={updateDetailsPath}
              eventName="update_business_click"
              businessId={business.id}
              businessSlug={business.slug}
              category={business.category}
              className="inline-flex py-1 font-medium text-[#6F7898] underline decoration-[rgba(111,120,152,0.28)] underline-offset-4 transition hover:text-[#C8D0F2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
            >
              עדכון פרטי העסק
            </TrackedLink>
          </div>
        </div>
      </div>
    </article>
  );
}

// Memoized so that typing in the homepage search doesn't re-render every
// card while the deferred query is settling. Props are stable references
// from the parent's memoized filter output, so shallow compare is enough.
const PublishedBusinessCard = memo(PublishedBusinessCardComponent);
export default PublishedBusinessCard;

/**
 * Build a wa.me link from a free-text phone field. Strips everything that's
 * not a digit. Israeli local numbers (starting with 0) get the country code
 * prepended so the deep link works cross-platform.
 */
function buildWhatsappLink(rawWhatsapp: string, businessName: string): string {
  return buildBusinessWhatsappContactUrl(rawWhatsapp, businessName);
}

function QualitySealIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={className}
      fill="none"
    >
      <path
        d="M10 1.8 12 3l2.3-.2 1.1 2 2 1.1-.2 2.3 1 1.8-1 1.8.2 2.3-2 1.1-1.1 2-2.3-.2-2 1.2L8 17l-2.3.2-1.1-2-2-1.1.2-2.3-1-1.8 1-1.8-.2-2.3 2-1.1 1.1-2L8 3l2-1.2Z"
        className="fill-current opacity-20"
      />
      <path
        d="m6.8 10.2 2 2 4.5-4.7"
        className="stroke-current"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 1.8 12 3l2.3-.2 1.1 2 2 1.1-.2 2.3 1 1.8-1 1.8.2 2.3-2 1.1-1.1 2-2.3-.2-2 1.2L8 17l-2.3.2-1.1-2-2-1.1.2-2.3-1-1.8 1-1.8-.2-2.3 2-1.1 1.1-2L8 3l2-1.2Z"
        className="stroke-current"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatLastReviewedDate(iso: string | null | undefined): string {
  if (!iso) {
    return "עודכן לאחרונה: לאחר בדיקה";
  }
  try {
    const formatted = new Intl.DateTimeFormat("he-IL", {
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
    return `עודכן לאחרונה: ${formatted}`;
  } catch {
    return "עודכן לאחרונה: לאחר בדיקה";
  }
}

function sanitizeDisplayText(value: string): string {
  return value
    .replace(/�/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getCompactDescription(description: string): string {
  const normalized = description.replace(/\n+/g, " ").trim();
  if (normalized.length <= 220) {
    return normalized;
  }

  const firstLine = normalized.split(/\r?\n/)[0]?.trim() ?? "";
  if (firstLine.length > 40 && firstLine.length <= 220) {
    return firstLine;
  }

  const slice = normalized.slice(0, 220);
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 140 ? slice.slice(0, lastSpace) : slice).trim();
}

function getNonDuplicateHoursDisplay(
  hours: string,
  structuredSummary: string | null,
  availabilityLabel: string | undefined
): string {
  if (structuredSummary) {
    return isUsefulHoursContext(hours, availabilityLabel)
      ? `${structuredSummary}\n${hours}`
      : structuredSummary;
  }
  if (hours.length > 0 && !isSameAvailabilityText(hours, availabilityLabel)) {
    return hours;
  }
  return "";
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


function getSafeLocationLabel(location: string, serviceAreaBadge: string | null): string {
  const cleaned = sanitizeDisplayText(location).replace(/^[,\-\s]+/, "");
  const withoutPunctuation = cleaned.replace(/[\s,\-]/g, "");
  const cityOnly = withoutPunctuation === "באריעקב";
  if (!cleaned || cleaned === "-" || cityOnly) {
    return serviceAreaBadge ? "שירות באזור באר יעקב" : "בתיאום מראש";
  }
  return cleaned;
}
