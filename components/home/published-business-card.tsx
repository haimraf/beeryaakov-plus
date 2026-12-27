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
  buildPublicBusinessGoogleMapsUrl,
  buildPublicBusinessWazeUrl,
  getNavigationLabel,
  hasExactPublicBusinessAddress,
} from "@/lib/navigation-links";
import {
  buildBusinessPath,
  buildBusinessUpdateIntentPath,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import {
  isSiteOperatorBusiness,
  SITE_OPERATOR_DISCLOSURE_LABEL,
  SITE_OPERATOR_DISCLOSURE_TEXT,
} from "@/lib/site-operator-business";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import { getBusinessExternalLinkMeta } from "@/lib/business-external-link";
import { getBusinessExternalLinkTheme } from "@/lib/business-external-link-theme";
import {
  getCustomerLocationServiceAreaTileValue,
  getPublicServiceAreaBadgeText,
  getPublicServiceModeText,
  isCustomerLocationServiceMode,
} from "@/lib/service-area";

type Props = {
  business: BusinessRow;
  featured?: boolean;
  source?: FunnelEventSource | null;
  /** Keeps the homepage sampler short without reducing detail in full listings. */
  compact?: boolean;
};

/**
 * Public-facing card for a single published business.
 *
 * Visual direction: calm premium local directory. We keep the dark BY+ surface
 * and category-accented top stripe, but reduce gradients, badge density, and
 * action grid weight so a page of cards reads like an editorial listing rather
 * than a SaaS dashboard. All contact actions, tracking, and data fields are
 * preserved — only their visual emphasis changes.
 */
function PublishedBusinessCardComponent({
  business,
  featured = false,
  compact = false,
  source,
}: Props) {
  const accent = getCategoryAccent(business.category);
  const initial = getBusinessInitial(business.name);
  const trustBadge = getBusinessTrustBadge(business);
  const isOperatorBusiness = isSiteOperatorBusiness(business);
  // Warm/light theme is now the only public theme. Source is still used by
  // child trackers below.
  const isHomepagePreview = true;
  const cardClass = isHomepagePreview
    ? `by-fade-up by-card by-card--interactive relative flex h-full flex-col justify-between ${compact ? "gap-3 p-4" : "gap-4 p-5"} overflow-hidden ${featured ? "lg:p-6" : ""}`
    : `by-business-card by-fade-up relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[#161728] p-5 shadow-[0_8px_22px_rgba(2,6,20,0.32)] transition duration-300 hover:border-[rgba(99,108,200,0.42)] ${featured ? "lg:p-6" : ""}`;
  const categoryChipClass = isHomepagePreview
    ? "inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-medium text-[#0F766E]"
    : "inline-flex items-center gap-1 rounded-full border border-[rgba(154,169,255,0.22)] px-2 py-0.5 font-medium text-[#9AA9FF]";
  const founderChipClass = isHomepagePreview
    ? "inline-flex items-center gap-1 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2 py-0.5 font-semibold text-[#9A6504]"
    : "inline-flex items-center gap-1 rounded-full border border-[rgba(251,191,36,0.32)] px-2 py-0.5 font-semibold text-[#FBBF24]";
  const verifiedChipClass = isHomepagePreview
    ? "inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-semibold text-[#0F766E]"
    : "inline-flex items-center gap-1 rounded-full border border-[rgba(45,212,191,0.30)] px-2 py-0.5 font-semibold text-[#2DD4BF]";
  // Neutral violet, deliberately not the founder gold or the verified green:
  // this chip states a relationship, it is not a quality or priority signal.
  const operatorChipClass = isHomepagePreview
    ? "inline-flex items-center gap-1 rounded-full border border-[#D6CEEA] bg-[#F6F3FC] px-2 py-0.5 font-semibold text-[#584A82]"
    : "inline-flex items-center gap-1 rounded-full border border-[rgba(139,92,246,0.32)] px-2 py-0.5 font-semibold text-[#C4B5FD]";
  const serviceAreaChipClass = isHomepagePreview
    ? "inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-semibold text-[#0F766E]"
    : "inline-flex items-center gap-1 rounded-full border border-[rgba(15,143,131,0.26)] px-2 py-0.5 font-semibold text-[#0F766E]";
  const titleClass = `block break-words font-semibold leading-tight transition focus:outline-none focus:ring-2 ${isHomepagePreview
    ? "by-focus-ring text-[#14231E] hover:text-[#0F766E]"
    : "by-business-card__title text-[#EEF0FF] hover:text-[#2DD4BF] focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
    } ${featured ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"}`;
  const descriptionClass = `${isHomepagePreview ? "text-[#5C6B64]" : "by-business-card__description text-[#9DA3C8]"} ${compact ? "line-clamp-2" : "whitespace-pre-line"} leading-6 ${featured ? "text-base" : "text-sm"}`;
  const inlineActionClass = `inline-flex items-center gap-1 transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${isHomepagePreview
    ? "text-[#4F5F58] hover:text-[#0F766E] focus:ring-[#0F8F83] focus:ring-offset-[#FFFEFA]"
    : "hover:text-[#EEF0FF] focus:ring-[#2DD4BF] focus:ring-offset-[#161728]"
    }`;
  const footerLinkClass = `font-medium underline underline-offset-4 transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${isHomepagePreview
    ? "text-[#5C6B64] decoration-[#D9CDBB] hover:text-[#0F766E] focus:ring-[#0F8F83] focus:ring-offset-[#FFFEFA]"
    : "text-[#9DA3C8] decoration-[rgba(157,163,200,0.28)] hover:text-[#EEF0FF] focus:ring-[#2DD4BF] focus:ring-offset-[#161728]"
    }`;

  const locationQuery = buildBusinessLocationQuery(business);
  const hasExactAddress = hasExactPublicBusinessAddress(business);
  const isServiceAreaBusiness = business.service_area_type === "serves_beer_yaakov";
  const shouldShowServiceAreaInsteadOfBase =
    isServiceAreaBusiness && !hasExactAddress;
  const isLocalCustomerLocationProvider =
    !isServiceAreaBusiness &&
    !hasExactAddress &&
    isCustomerLocationServiceMode(business);
  const location = shouldShowServiceAreaInsteadOfBase
    ? "באר יעקב"
    : isLocalCustomerLocationProvider
      ? getCustomerLocationServiceAreaTileValue(business)
      : locationQuery?.query ?? "";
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
  const orderingUrl = business.ordering_url?.trim() ?? "";
  const externalLinkMeta = getBusinessExternalLinkMeta(website);
  const orderLinkMeta = getBusinessExternalLinkMeta(orderingUrl);
  const orderLinkTheme = getBusinessExternalLinkTheme(orderingUrl, orderLinkMeta);
  const social = business.social_url?.trim() ?? "";
  const socialLinkMeta = getBusinessExternalLinkMeta(social);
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

  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  const hasMeaningfulNeighborhood = neighborhood !== null;

  const wazeUrl = buildPublicBusinessWazeUrl(business);
  const googleMapsUrl = buildPublicBusinessGoogleMapsUrl(business);
  const locationPrecision = locationQuery?.precision ?? null;
  const navigationLabel = getNavigationLabel(business);
  const shouldShowNeighborhoodDetail =
    hasMeaningfulNeighborhood &&
    !shouldShowServiceAreaInsteadOfBase &&
    !isLocalCustomerLocationProvider;

  return (
    <article className={cardClass}>
      <LaunchEventOnView
        eventName="business_card_view"
        businessId={business.id}
        businessSlug={business.slug}
        category={business.category}
      />
      {/* Thin category-colored accent on the top edge. Quieter than before. */}
      <div
        aria-hidden="true"
        className={`by-business-card__stripe absolute inset-x-0 top-0 h-[2px] opacity-70 ${accent.gradientStripe}`}
      />

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`by-business-card__avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="by-business-card__tags flex flex-wrap items-center gap-1.5 text-xs">
              <span className={categoryChipClass}>
                <PublicIcon name="tags" className="h-3 w-3" />
                {business.category}
              </span>
              {trustBadge.tone === "founder" ? (
                <span
                  className={founderChipClass}
                  title={trustBadge.title}
                >
                  <PublicIcon name="award" className="h-3 w-3" />
                  {trustBadge.label}
                </span>
              ) : (
                <span
                  className={verifiedChipClass}
                  title={trustBadge.title}
                >
                  <PublicIcon name="shield-check" className="h-3 w-3" />
                  {trustBadge.label}
                </span>
              )}
              {isOperatorBusiness ? (
                <span
                  className={operatorChipClass}
                  title={SITE_OPERATOR_DISCLOSURE_TEXT}
                >
                  <PublicIcon name="info" className="h-3 w-3" />
                  {SITE_OPERATOR_DISCLOSURE_LABEL}
                </span>
              ) : null}
              {serviceAreaBadge ? (
                <span className={serviceAreaChipClass}>
                  <PublicIcon name="map-pin" className="h-3 w-3" />
                  {serviceAreaBadge}
                </span>
              ) : null}
              {availabilityBadge ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-semibold ${getAvailabilityChipClass(
                    availabilityBadge.tone,
                    isHomepagePreview
                  )}`}
                >
                  {availabilityBadge.tone === "open" ? (
                    <span aria-hidden="true" className="by-livedot" />
                  ) : (
                    <PublicIcon name="clock" className="h-3 w-3" />
                  )}
                  {availabilityBadge.label}
                </span>
              ) : null}
            </div>
            <BusinessCardClickTracker
              href={detailPath}
              businessSlug={business.slug}
              businessName={business.name}
              category={business.category}
              source={source}
              className={titleClass}
            >
              {business.name}
            </BusinessCardClickTracker>
          </div>
        </div>

        <p className={descriptionClass}>
          {compactDescription}
        </p>
        {!compact && hasLongDescription ? (
          <BusinessCardClickTracker
            href={detailPath}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
            source={source}
            className={`-mt-1 inline-flex text-xs font-medium underline underline-offset-4 transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${isHomepagePreview ? "text-[#0F766E] decoration-[#A9D7CF] hover:text-[#0B4F49] focus:ring-[#0F8F83] focus:ring-offset-[#FFFEFA]" : "text-[#2DD4BF] decoration-[rgba(45,212,191,0.28)] hover:text-[#EEF0FF] focus:ring-[#2DD4BF] focus:ring-offset-[#161728]"}`}
          >
            קראו את הפרטים המלאים
          </BusinessCardClickTracker>
        ) : null}

        {location.length > 0 || hoursDisplay.length > 0 || hasMeaningfulNeighborhood || serviceAreaBadge ? (
          <dl className={`space-y-1.5 rounded-xl border p-3 text-sm ${isHomepagePreview ? "border-[#EEE5D8] bg-[#FBF7EF] text-[#5C6B64]" : "by-business-card__meta border-[rgba(99,108,200,0.16)] bg-[rgba(99,108,200,0.04)] text-[#9DA3C8]"}`}>
            {location.length > 0 ? (
              <div className="flex min-w-0 items-start gap-2">
                <PublicIcon name="map-pin" className={`mt-0.5 h-4 w-4 shrink-0 ${isHomepagePreview ? "text-[#0F766E]" : "text-[#8AB4F8]"}`} />
                <dt className="sr-only">כתובת / אזור</dt>
                <dd className="min-w-0 break-words">
                  <span className={isHomepagePreview ? "text-[#14231E]" : "text-[#DDE3FF]"}>{getSafeLocationLabel(location, serviceAreaBadge)}</span>
                  {shouldShowNeighborhoodDetail ? (
                    <span className="text-[#7C8499]">{" — "}{neighborhood}</span>
                  ) : null}
                  {serviceAreaBadge ? (
                    <span className="text-[#7C8499]">{" — "}{serviceAreaBadge}</span>
                  ) : null}
                </dd>
              </div>
            ) : hasMeaningfulNeighborhood || serviceAreaBadge ? (
              <div className="flex min-w-0 items-start gap-2">
                <PublicIcon name="map-pin" className={`mt-0.5 h-4 w-4 shrink-0 ${isHomepagePreview ? "text-[#0F766E]" : "text-[#8AB4F8]"}`} />
                <dt className="sr-only">אזור</dt>
                <dd className={`min-w-0 break-words ${isHomepagePreview ? "text-[#14231E]" : "text-[#DDE3FF]"}`}>
                  {shouldShowNeighborhoodDetail ? neighborhood : null}
                  {shouldShowNeighborhoodDetail && serviceAreaBadge ? (
                    <span className="text-[#7C8499]">{" — "}</span>
                  ) : null}
                  {serviceAreaBadge ? (
                    <span className={shouldShowNeighborhoodDetail ? "text-[#7C8499]" : ""}>
                      {serviceAreaBadge}
                    </span>
                  ) : null}
                </dd>
              </div>
            ) : null}
            {hoursDisplay.length > 0 ? (
              <div className="flex min-w-0 items-start gap-2">
                <PublicIcon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-[#C28718]" />
                <dt className="sr-only">שעות</dt>
                <dd className="min-w-0 whitespace-pre-line break-words leading-5">
                  {hoursDisplay}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {serviceModeText ? (
          <p className={`inline-flex items-start gap-1.5 text-xs leading-5 ${isHomepagePreview ? "text-[#5C6B64]" : "text-[#7C8499]"}`}>
            <PublicIcon name="users" className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${isHomepagePreview ? "text-[#0F766E]" : "text-[#A78BFA]"}`} />
            שירות לתושבים: {serviceModeText}
          </p>
        ) : null}
        {availabilityDisclaimer ? (
          <p className={`text-xs leading-5 ${isHomepagePreview ? "text-[#6A766F]" : "text-[#5B6080]"}`}>
            {availabilityDisclaimer}
          </p>
        ) : null}
        {shouldShowAvailabilityNote ? (
          <p className={`text-xs leading-5 ${isHomepagePreview ? "text-[#5C6B64]" : "text-[#9DA3C8]"}`}>
            {availabilityNote}
          </p>
        ) : null}

        {benefit.length > 0 ? (
          <p className={`inline-flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-6 ${isHomepagePreview ? "border-[#E8D6A8] bg-[#FFF8E8] text-[#9A6504]" : "border-[rgba(251,191,36,0.22)] bg-[rgba(251,191,36,0.06)] text-[#FBBF24]"}`}>
            <PublicIcon name="gift" className="mt-1 h-3.5 w-3.5 shrink-0" />
            הטבת השקה: {benefit}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {orderingUrl ? (
            <TrackedLink
              href={orderingUrl}
              eventName="website_click"
              businessId={business.id}
              businessSlug={business.slug}
              businessName={business.name}
              category={business.category}
              source={source}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:flex-none ${orderLinkTheme.buttonClassName}`}
            >
              <PublicIcon name="shopping-bag" className="h-4 w-4" />
              <span>{orderLinkMeta.label}</span>
            </TrackedLink>
          ) : null}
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
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1EA75A] px-3 py-2 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(30,167,90,0.18)] transition hover:bg-[#22B863] focus:outline-none focus:ring-2 focus:ring-[#22B863] focus:ring-offset-2 ${isHomepagePreview ? "focus:ring-offset-[#FFFEFA]" : "focus:ring-offset-[#161728]"} sm:flex-none`}
            >
              <PublicIcon name="whatsapp" className="h-4 w-4" />
              <span>WhatsApp</span>
            </TrackedLink>
          ) : null}
          <BusinessCardClickTracker
            href={detailPath}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
            source={source}
            className={`inline-flex flex-1 items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-2 sm:flex-none ${isHomepagePreview ? "border-[#D9CDBB] bg-[#FFFEFA] text-[#1F342E] hover:border-[#0F8F83] hover:text-[#0F766E] focus:ring-[#0F8F83] focus:ring-offset-[#FFFEFA]" : "border-[rgba(99,108,200,0.32)] bg-transparent text-[#DDE3FF] hover:border-[#4F6FE8] hover:text-white focus:ring-[#2DD4BF] focus:ring-offset-[#161728]"}`}
          >
            צפייה בכרטיס
          </BusinessCardClickTracker>
        </div>

        {phone.length > 0 ||
          wazeUrl !== null ||
          googleMapsUrl !== null ||
          website.length > 0 ||
          social.length > 0 ? (
          <div className={`${compact ? "hidden " : ""}flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs ${isHomepagePreview ? "text-[#5C6B64]" : "text-[#9DA3C8]"}`}>
            {phone.length > 0 ? (
              <TrackedLink
                href={`tel:${phone}`}
                eventName="phone_click"
                businessId={business.id}
                businessSlug={business.slug}
                businessName={business.name}
                category={business.category}
                source={source}
                className={inlineActionClass}
              >
                <PublicIcon name="phone" className="h-3.5 w-3.5 text-[#7CC59A]" />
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
                className={inlineActionClass}
              >
                <PublicIcon name="navigation" className="h-3.5 w-3.5 text-[#7BC7D9]" />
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
                className={inlineActionClass}
              >
                <PublicIcon name="map-pin" className="h-3.5 w-3.5 text-[#7BC7D9]" />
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
                className={inlineActionClass}
              >
                <PublicIcon name={externalLinkMeta.icon} className="h-3.5 w-3.5 text-[#9AA9FF]" />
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
                className={inlineActionClass}
              >
                <PublicIcon name="external-link" className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>
                  {socialLinkMeta.kind === "social"
                    ? socialLinkMeta.label
                    : "רשת חברתית"}
                </span>
              </TrackedLink>
            ) : null}
          </div>
        ) : null}
        {(wazeUrl !== null || googleMapsUrl !== null) && locationPrecision === "neighborhood" ? (
          <p className="text-[11px] text-[#5B6080]">פתיחה במפה לפי אזור</p>
        ) : null}
      </div>

      <div className={`${compact ? "hidden " : ""}border-t pt-3 text-[11px] ${isHomepagePreview ? "border-[#EEE5D8] text-[#6A766F]" : "border-[rgba(99,108,200,0.16)] text-[#5B6080]"}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {trustBadge.tone === "curated" ? (
            <span
              className={`inline-flex items-center gap-1 ${isHomepagePreview ? "text-[#0F766E]" : "text-[#8FEFE4]"}`}
              title={trustBadge.title}
            >
              <PublicIcon name="shield-check" className="h-3.5 w-3.5" />
              נבדק ידנית
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <PublicIcon name="clock" className="h-3 w-3" />
            {lastUpdatedLabel}
          </span>
          <WhatsAppShareButton
            businessName={business.name}
            slug={business.slug}
            businessId={business.id}
            category={business.category}
            source={source}
            label="שתפו"
            className={`ms-auto inline-flex items-center gap-1 ${footerLinkClass}`}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <ReportMistakeForm
            businessId={business.id}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
          />
          <TrackedLink
            href={updateDetailsPath}
            eventName="update_business_click"
            businessId={business.id}
            businessSlug={business.slug}
            category={business.category}
            className={`inline-flex ${isHomepagePreview ? "font-medium text-[#6A766F] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]" : "font-medium text-[#6F7898] underline decoration-[rgba(111,120,152,0.28)] underline-offset-4 transition hover:text-[#C8D0F2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"}`}
          >
            עדכון פרטי העסק
          </TrackedLink>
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

function buildWhatsappLink(rawWhatsapp: string, businessName: string): string {
  return buildBusinessWhatsappContactUrl(rawWhatsapp, businessName);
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
    return `עודכן ${formatted}`;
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

function getAvailabilityChipClass(
  tone: "open" | "closed" | "neutral" | "warning",
  light = false
): string {
  if (light) {
    if (tone === "open") {
      return "border-[#DDE9DF] bg-[#F5FBF7] text-[#0F766E]";
    }
    if (tone === "closed") {
      return "border-[#E8D6A8] bg-[#FFF8E8] text-[#9A6504]";
    }
    if (tone === "warning") {
      return "border-[#F2C7C7] bg-[#FFF1F1] text-[#A64242]";
    }
    return "border-[#E8DDD0] bg-[#FBF7EF] text-[#5C6B64]";
  }
  if (tone === "open") {
    return "border-[rgba(45,212,191,0.32)] text-[#2DD4BF]";
  }
  if (tone === "closed") {
    return "border-[rgba(251,191,36,0.32)] text-[#FBBF24]";
  }
  if (tone === "warning") {
    return "border-[rgba(239,68,68,0.32)] text-[#FCA5A5]";
  }
  return "border-[rgba(99,108,200,0.28)] text-[#9DA3C8]";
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
