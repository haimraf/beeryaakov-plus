import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import BusinessShareKit from "@/components/shared/business-share-kit";
import HoursHeatmap from "@/components/shared/hours-heatmap";
import WhatsAppShareButton from "@/components/shared/whatsapp-share-button";
import LaunchEventOnView from "@/components/shared/launch-event-on-view";
import ReportMistakeForm from "@/components/shared/report-mistake-form";
import SocialLinkButton from "@/components/shared/social-link-button";
import TrackedLink from "@/components/shared/tracked-link";
import StickyMobileActionBar from "@/components/shared/sticky-mobile-action-bar";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { quoteBusinessName } from "@/lib/business-name";
import {
  fetchBusinessRecentViewCount,
  fetchPublishedBusinessBySlug,
  fetchRelatedBusinesses,
  getBusinessInitial,
  getBusinessShortName,
  getBusinessTrustBadge,
  getPublicBusinessTrustSubline,
  type BusinessRow,
} from "@/lib/businesses";
import {
  buildBusinessLocationQuery,
  buildPublicBusinessGoogleMapsUrl,
  buildPublicBusinessWazeUrl,
  getNavigationLabel,
  getNavigationSubtitle,
  hasExactPublicBusinessAddress,
  shouldShowPublicBusinessNavigationAction,
} from "@/lib/navigation-links";
import {
  buildBusinessCanonicalUrl,
  buildBusinessShareImageUrl,
  buildBusinessReportIntentPath,
  buildBusinessUpdateIntentPath,
  buildBusinessUrl,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import { resolveBusinessSlugRedirect } from "@/lib/business-slug-redirects";
import {
  isSiteOperatorBusiness,
  SITE_OPERATOR_DISCLOSURE_LABEL,
  SITE_OPERATOR_DISCLOSURE_TEXT,
} from "@/lib/site-operator-business";
import {
  getBusinessExternalLinkMeta,
  type BusinessExternalLinkIcon,
} from "@/lib/business-external-link";
import { getBusinessExternalLinkTheme } from "@/lib/business-external-link-theme";
import {
  formatStructuredHoursRows,
  getAvailabilityDisclaimer,
  getAvailabilityBadge,
  hasAnyStructuredHours,
  isSameAvailabilityText,
  isUsefulHoursContext,
  normalizeStructuredHours,
  shouldShowPublicAvailabilityNote,
} from "@/lib/availability";
import { computeCardCompleteness } from "@/lib/card-completeness";
import { getCategoryByName } from "@/lib/categories";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import {
  BUSINESS_METADATA_OVERRIDES,
  buildBusinessTitles,
} from "@/lib/seo/business-title";
import {
  buildBreadcrumbJsonLd,
  buildBusinessFaqEntries,
  buildBusinessFaqJsonLd,
  buildBusinessJsonLd,
  safeJsonLd,
} from "@/lib/seo/json-ld";
import {
  getCustomerLocationServiceAreaTileValue,
  getPublicServiceAreaBadgeText,
  getPublicServiceModeText,
  isCustomerLocationServiceMode,
  shouldShowPublicServiceAreaNote,
  shouldShowServiceAreaBadge,
} from "@/lib/service-area";

type BusinessPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { slug } = await params;
  const requestedSlug = decodeURIComponent(slug);
  const business = await fetchPublishedBusinessBySlug(requestedSlug);

  if (!business) {
    // If this is a known old slug for a still-published business, the page
    // itself will issue a 308 to the canonical URL. Return minimal,
    // non-indexable metadata pointing at the new slug so any HEAD/preview
    // that does see it can't compete with the real card in search results.
    const redirectTarget = await resolveBusinessSlugRedirect(requestedSlug);
    if (redirectTarget && redirectTarget !== requestedSlug) {
      const targetBusiness =
        await fetchPublishedBusinessBySlug(redirectTarget);
      if (targetBusiness) {
        return {
          title: `${targetBusiness.name} | BY+`,
          alternates: { canonical: buildBusinessCanonicalUrl(targetBusiness.slug) },
          robots: { index: false, follow: true },
        };
      }
    }

    return {
      title: "עסק לא נמצא · באר יעקב פלוס",
    };
  }

  const category = business.category.trim();
  const isServiceAreaBusiness =
    business.service_area_type === "serves_beer_yaakov";
  const metadataOverride = BUSINESS_METADATA_OVERRIDES[business.slug];
  const { pageTitle, socialTitle } = buildBusinessTitles(business);
  const fallbackDescription = isServiceAreaBusiness
    ? `${quoteBusinessName(business.name)} נותן שירות לתושבי באר יעקב. פרטי קשר, ניווט וזמינות ב־BY+ באר יעקב פלוס.`
      : `${quoteBusinessName(business.name)} בקטגוריית ${category}. פרטי קשר, ניווט, וואטסאפ וזמינות ב־BY+ באר יעקב פלוס.`;
  const description =
    metadataOverride?.description ??
    (business.description.trim() || fallbackDescription);
  const ogImage =
    buildBusinessShareImageUrl("og", {
      slug: business.slug,
      name: business.name,
      category,
      serviceAreaLabel: getPublicServiceAreaBadgeText(business),
      badge: getBusinessTrustBadge(business).label,
    }) ?? "/og.jpg";
  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: buildBusinessCanonicalUrl(business.slug),
    },
    openGraph: {
      title: socialTitle,
      description,
      url: buildBusinessCanonicalUrl(business.slug),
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
      title: socialTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { slug } = await params;
  const requestedSlug = decodeURIComponent(slug);
  const business = await fetchPublishedBusinessBySlug(requestedSlug);

  if (!business) {
    const redirectTarget = await resolveBusinessSlugRedirect(requestedSlug);
    if (redirectTarget && redirectTarget !== requestedSlug) {
      // Verify the target actually resolves to a published business — we
      // never want to redirect a real visitor onto a broken page.
      const targetBusiness =
        await fetchPublishedBusinessBySlug(redirectTarget);
      if (targetBusiness) {
        permanentRedirect(`/business/${targetBusiness.slug}`);
      }
    }
    notFound();
  }

  const phone = business.public_phone?.trim() ?? "";
  const whatsapp = business.public_whatsapp?.trim() ?? "";
  const website = business.website_url?.trim() ?? "";
  const orderingUrl = business.ordering_url?.trim() ?? "";
  const externalLinkMeta = getBusinessExternalLinkMeta(website);
  const externalLinkTheme = getBusinessExternalLinkTheme(
    website,
    externalLinkMeta
  );
  const orderLinkMeta = getBusinessExternalLinkMeta(orderingUrl);
  const orderLinkTheme = getBusinessExternalLinkTheme(
    orderingUrl,
    orderLinkMeta
  );
  const social = business.social_url?.trim() ?? "";
  const socialLinkMeta = getBusinessExternalLinkMeta(social);
  const socialLinkTheme = getBusinessExternalLinkTheme(social, socialLinkMeta);
  const hours = business.opening_hours_text?.trim() ?? "";
  const availabilityNote = business.availability_note?.trim() ?? "";
  const availabilityBadge = getAvailabilityBadge(business);
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const isServiceAreaBusiness = shouldShowServiceAreaBadge(business);
  const serviceModeText = getPublicServiceModeText(business);
  const serviceAreaNote = business.service_area_note?.trim() ?? "";
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood) ?? "";
  const showNeighborhoodBadge = neighborhood.length > 0;
  const trustBadge = getBusinessTrustBadge(business);
  const isOperatorBusiness = isSiteOperatorBusiness(business);
  const verifiedAtLabel = formatVerifiedDate(business.verified_at);
  const structuredHoursValue = normalizeStructuredHours(
    business.opening_hours_structured
  );
  const structuredHoursRows =
    hasAnyStructuredHours(business.opening_hours_structured)
      ? formatStructuredHoursRows(business.opening_hours_structured)
      : [];
  const hasStructuredHours = structuredHoursRows.length > 0;

  // Server-side parallel fetches: related businesses (cross-discovery)
  // and a privacy-respecting view counter for the past 7 days. Both fail
  // open — empty array / zero — so the page never breaks if Supabase is
  // momentarily unavailable.
  const [relatedBusinesses, recentViewCount] = await Promise.all([
    fetchRelatedBusinesses({
      excludeId: business.id,
      category: business.category,
      neighborhood: business.neighborhood,
      limit: 4,
    }),
    fetchBusinessRecentViewCount(business.id, 7),
  ]);
  const faqEntries = buildBusinessFaqEntries(business);
  const faqJsonLd = buildBusinessFaqJsonLd(business);
  const todayIndex = new Date().getDay();
  const shouldShowHours =
    hours.length > 0 &&
    !isSameAvailabilityText(hours, availabilityBadge?.label) &&
    (!hasStructuredHours || isUsefulHoursContext(hours, availabilityBadge?.label));
  const benefit = business.launch_benefit_text?.trim() ?? "";
  const locationQuery = buildBusinessLocationQuery(business);
  const shouldShowNavigationAction =
    shouldShowPublicBusinessNavigationAction(business);
  const hasExactAddress = hasExactPublicBusinessAddress(business);
  // External providers without an exact street address: prefer showing the
  // service area (BY) rather than their out-of-town base. The base is not the
  // useful info here — coverage of BY is — and the dedicated service-area
  // section already explains the nuance.
  const shouldShowServiceAreaInsteadOfBase =
    isServiceAreaBusiness && !hasExactAddress;
  // Local customer-location providers (plumber visiting homes, mobile barber,
  // delivery-only kitchen, etc.) don't have a useful "address tile" value —
  // the neighborhood is just where they happen to live. Show the service-area
  // intent instead so the tile reads "אזור שירות: <coverage>" rather than the
  // generic city fallback that misleads visitors about coverage.
  const isLocalCustomerLocationProvider =
    !isServiceAreaBusiness &&
    !hasExactAddress &&
    isCustomerLocationServiceMode(business);
  const location = shouldShowServiceAreaInsteadOfBase
    ? "באר יעקב"
    : isLocalCustomerLocationProvider
      ? getCustomerLocationServiceAreaTileValue(business)
      : getSafeLocationLabel(locationQuery?.query ?? "", isServiceAreaBusiness);
  const locationLabel = getBusinessLocationDetailLabel(business);
  const wazeUrl = shouldShowNavigationAction
    ? buildPublicBusinessWazeUrl(business)
    : null;
  const googleMapsUrl = shouldShowNavigationAction
    ? buildPublicBusinessGoogleMapsUrl(business)
    : null;
  const navigationLabel = getNavigationLabel(business);
  const navigationSubtitle = getNavigationSubtitle(business);
  const availabilityDisclaimer = getAvailabilityDisclaimer(business);
  const lastUpdated = formatLastReviewedDate(
    business.last_reviewed_at ?? business.updated_at
  );
  const localBusinessJsonLd = buildBusinessJsonLd(business);
  const knownCategory = getCategoryByName(business.category);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כל העסקים", url: "/businesses" },
    ...(knownCategory
      ? [
        {
          name: knownCategory.name,
          url: `/category/${knownCategory.slug}`,
        },
      ]
      : []),
    // Neighborhood enriches the breadcrumb hierarchy for local SEO. We
    // don't have neighborhood index pages yet, so the URL points at the
    // homepage — Schema.org accepts a soft target. Once a neighborhood
    // page exists we can swap this in without changing the structure.
    ...(showNeighborhoodBadge
      ? [{ name: neighborhood, url: "/" }]
      : []),
    { name: business.name, url: buildBusinessUrl(business.slug) },
  ]);
  const businessPageJsonLd = [
    localBusinessJsonLd,
    breadcrumbJsonLd,
    ...(faqJsonLd ? [faqJsonLd] : []),
  ];
  const description =
    sanitizeDisplayText(business.description) ||
    "פרטים נוספים יעודכנו לאחר בדיקה נוספת.";
  const navigateUrl = wazeUrl ?? googleMapsUrl;
  const navigateEventName = wazeUrl ? "waze_click" : "google_maps_click";
  const statusLabel =
    availabilityBadge?.label ??
    (shouldShowHours
      ? hours
      : computeCardCompleteness(business).hours === "missing"
        ? "זמינות תתעדכן לאחר בדיקה נוספת"
        : "זמינות בתיאום מול העסק");
  const isStatusLabelUsingHours =
    !availabilityBadge &&
    shouldShowHours &&
    isSameAvailabilityText(statusLabel, hours);
  const shouldShowHoursInDetails = shouldShowHours && !isStatusLabelUsingHours;
  const shouldShowAvailabilityNote = shouldShowPublicAvailabilityNote(
    availabilityNote,
    [hours, statusLabel, availabilityDisclaimer]
  );
  const serviceMethod =
    serviceModeText ||
    (isServiceAreaBusiness ? "שירות לתושבי באר יעקב" : "שירות מקומי");
  const shouldShowServiceAreaNote = shouldShowPublicServiceAreaNote(
    serviceAreaNote,
    [serviceModeText, serviceMethod, serviceAreaBadge, location]
  );
  // For locally-based service providers (renovation, plumbers, lessons at the
  // customer's home, etc.), we want to show a separate "אזור שירות" line when
  // the admin has provided a meaningful note — so visitors don't read the
  // neighborhood tile as a service-coverage area.
  const shouldShowLocalServiceAreaNote =
    !isServiceAreaBusiness &&
    isCustomerLocationServiceMode(business) &&
    shouldShowServiceAreaNote;
  const phoneInfo = phone || (whatsapp ? "זמין בוואטסאפ" : "לא פורסם");
  const showLegacyDetailLayout = false;

  return (
    <div className="by-card-page min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <main id="main-content" className="relative mx-auto w-full max-w-6xl overflow-hidden px-4 py-7 sm:px-8 lg:py-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(businessPageJsonLd) }}
        />
        <LaunchEventOnView
          eventName="business_detail_view"
          businessId={business.id}
          businessSlug={business.slug}
          businessName={business.name}
          category={business.category}
          source="business_detail"
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_22%_18%,rgba(15,143,131,0.07),transparent_20rem),radial-gradient(circle_at_84%_4%,rgba(245,158,11,0.09),transparent_22rem)]" />

        <article className="by-fade-up overflow-hidden rounded-[2rem] border border-[#E8DDD0] bg-[#FFFEFA] shadow-[0_18px_48px_rgba(90,64,28,0.08),0_0_0_1px_rgba(232,221,208,0.4)]">
          <section className="relative overflow-hidden px-5 pb-6 pt-5 sm:px-8 sm:pb-8 lg:px-10 lg:pt-8">
            <div aria-hidden="true" className="absolute left-[-8rem] top-[-9rem] h-72 w-72 rounded-full bg-[rgba(15,143,131,0.06)] blur-3xl" />
            <div aria-hidden="true" className="absolute bottom-[-10rem] right-[-8rem] h-72 w-72 rounded-full bg-[rgba(245,158,11,0.05)] blur-3xl" />

            {/* Below lg the parts are laid out one by one, so the contact
                actions come before the description. The order of the HTML
                stays as on desktop. */}
            <div className="relative z-10 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-7">
              <div className="min-w-0 max-lg:contents">
                <nav aria-label="פירורי לחם" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#7C8B82] max-lg:col-span-2">
                  <Link
                    href="/"
                    className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 transition hover:border-[#A7D7C5] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                  >
                    BY+
                  </Link>
                  <span aria-hidden="true" className="text-[#B2C0B7]">/</span>
                  <span className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#4F5F58]">
                    {business.category}
                  </span>
                </nav>

                <div className="mb-5 flex flex-wrap gap-2 max-lg:col-span-2">
                  {trustBadge.tone === "founder" ? (
                    <span
                      className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/30 bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#B45309]"
                      title={trustBadge.title}
                    >
                      <IconMark name="spark" />
                      {trustBadge.label}
                    </span>
                  ) : null}
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-[#A7D7C5] bg-[#EAF6EE] px-3 py-1.5 text-xs font-bold text-[#0F766E]"
                    title={
                      verifiedAtLabel
                        ? `אומת ידנית על ידי צוות BY+ ב־${verifiedAtLabel}`
                        : "אומת ידנית על ידי צוות BY+"
                    }
                  >
                    <IconMark name="seal" />
                    {trustBadge.tone === "curated" ? trustBadge.label : "נבדק ידנית"}
                  </span>
                  {isOperatorBusiness ? (
                    <span
                      className="inline-flex items-center gap-2 rounded-full border border-[#D6CEEA] bg-[#F6F3FC] px-3 py-1.5 text-xs font-bold text-[#584A82]"
                      title={SITE_OPERATOR_DISCLOSURE_TEXT}
                    >
                      <IconMark name="info" />
                      {SITE_OPERATOR_DISCLOSURE_LABEL}
                    </span>
                  ) : null}
                  {showNeighborhoodBadge ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-xs font-bold text-[#4F5F58]">
                      <IconMark name="pin" />
                      {neighborhood}
                    </span>
                  ) : null}
                  {serviceAreaBadge ? (
                    <span className="inline-flex items-center rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-xs font-bold text-[#4F5F58]">
                      {serviceAreaBadge}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-start gap-4 max-lg:contents">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E8DDD0] bg-gradient-to-br from-[#0F8F83] via-[#2DD4BF] to-[#F59E0B] text-3xl font-black text-white shadow-sm sm:h-20 sm:w-20 sm:text-4xl">
                    {getBusinessInitial(business.name)}
                  </div>
                  <div className="min-w-0 max-lg:contents">
                    <h1 className="break-words text-3xl font-black leading-[1.1] text-[#14231E] sm:text-5xl lg:text-6xl">
                      {business.name}
                    </h1>
                    <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-8 text-[#4F5F58] max-lg:order-3 max-lg:col-span-2 max-lg:mt-6 sm:text-lg">
                      {description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2 max-lg:order-1 max-lg:col-span-2">
                  <div className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] px-3.5 py-2.5 text-sm font-bold text-[#4F5F58] shadow-sm sm:items-center">
                    {availabilityBadge?.tone === "open" ? (
                      <span aria-hidden="true" className="by-livedot" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#F59E0B]"
                      />
                    )}
                    <span className="min-w-0 whitespace-normal break-words leading-5">
                      {statusLabel}
                    </span>
                  </div>
                  {recentViewCount >= 5 ? (
                    <div
                      className="inline-flex items-center gap-2 rounded-2xl border border-[#A7D7C5] bg-[#EAF6EE] px-3 py-2 text-xs font-semibold text-[#0F766E] sm:text-sm"
                      title="ספירה אנונימית של צפיות בכרטיס בשבוע האחרון"
                    >
                      <span aria-hidden="true">👀</span>
                      <span>
                        {recentViewCount.toLocaleString("he-IL")} בדקו את הכרטיס השבוע
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className={`rounded-3xl border p-5 shadow-sm max-lg:order-4 max-lg:col-span-2 max-lg:mt-7 ${
                trustBadge.tone === "founder"
                  ? "border-[#FCD34D] bg-[#FFFBEB] text-[#78350F]"
                  : "border-[#A7D7C5] bg-[#EAF6EE] text-[#0F766E]"
              }`}>
                <p className={`text-xs font-bold uppercase tracking-[0.18em] ${
                  trustBadge.tone === "founder" ? "text-[#B45309]" : "text-[#0F766E]"
                }`}>
                  {trustBadge.tone === "founder" ? "BY+ Founder" : "BY+ Curated"}
                </p>
                <p className={`mt-3 text-2xl font-black leading-tight ${
                  trustBadge.tone === "founder" ? "text-[#78350F]" : "text-[#0D5C4A]"
                }`}>
                  {trustBadge.tone === "founder"
                    ? "כרטיס עסק מייסד ב־BY+"
                    : "כרטיס עסק שנבדק ידנית ב־BY+"}
                </p>
                <p className={`mt-3 text-sm leading-7 ${
                  trustBadge.tone === "founder" ? "text-[#92400E]" : "text-[#1C4E40]"
                }`}>
                  {trustBadge.tone === "founder"
                    ? "העסק הצטרף לנבחרת המייסדים ועבר בדיקה ידנית לפני פרסום."
                    : "כל הפרטים במקום אחד, נבדק ידנית כדי להציג מידע ברור ונגיש עבור תושבי באר יעקב והסביבה."}
                </p>
                <p className={`mt-4 text-xs font-semibold ${
                  trustBadge.tone === "founder" ? "text-[#B45309]/80" : "text-[#0F766E]/80"
                }`}>
                  {getPublicBusinessTrustSubline(business)}
                </p>
                {isOperatorBusiness ? (
                  <p className="mt-4 rounded-2xl border border-[#D6CEEA] bg-[#F6F3FC] p-3 text-xs font-semibold leading-6 text-[#584A82]">
                    {SITE_OPERATOR_DISCLOSURE_TEXT}
                  </p>
                ) : null}
              </div>

              {whatsapp || phone || navigateUrl || orderingUrl || website ? (
                <section className="by-contact-actions col-span-2 -mx-5 grid gap-3 border-y border-[#E8DDD0] bg-[#FFFBF2] p-4 shadow-[inset_0_2px_8px_rgba(90,64,28,0.04)] max-lg:order-2 max-lg:mt-5 sm:-mx-8 sm:grid-cols-2 sm:p-5 lg:-mx-10 lg:-mb-8 lg:mt-1 lg:grid-cols-4 xl:grid-cols-5">
                  {orderingUrl ? (
                    <TrackedLink
                      href={orderingUrl}
                      eventName="website_click"
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group flex min-h-20 items-center gap-2.5 rounded-2xl border px-3 py-3 text-right transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#0F8F83] ${orderLinkTheme.prominentButtonClassName}`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${orderLinkTheme.iconWrapperClassName}`}
                      >
                        <IconMark name={getExternalLinkIconName(orderLinkMeta.icon)} />
                      </span>
                      <span>
                        <span className="block text-lg font-black">{orderLinkMeta.label}</span>
                        <span className={`block text-sm font-semibold ${orderLinkTheme.subtitleClassName}`}>
                          {orderLinkMeta.subtitle}
                        </span>
                      </span>
                    </TrackedLink>
                  ) : null}
                  {whatsapp ? (
                    <TrackedLink
                      href={buildBusinessWhatsappContactUrl(whatsapp, business.name)}
                      eventName="whatsapp_click"
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[#B2ECD4] bg-[#EAFBF0] px-3 py-3 text-right text-[#0A5C36] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#D2F7E8] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F8F83] text-white">
                        <IconMark name="whatsapp" />
                      </span>
                      <span>
                        <span className="block text-lg font-black text-[#0A5C36]">WhatsApp</span>
                        <span className="block text-sm font-semibold text-[#0F766E]">שליחת הודעה מהירה</span>
                      </span>
                    </TrackedLink>
                  ) : null}

                  {phone ? (
                    <TrackedLink
                      href={`tel:${phone}`}
                      eventName="phone_click"
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-3 text-right text-[#14231E] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFFBF2] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFBF2] border border-[#E8DDD0] text-[#4F5F58]">
                        <IconMark name="phone" />
                      </span>
                      <span>
                        <span className="block text-lg font-black">חיוג</span>
                        <span className="block text-sm font-semibold text-[#4F5F58]">שיחה ישירה לעסק</span>
                      </span>
                    </TrackedLink>
                  ) : null}

                  {navigateUrl ? (
                    <TrackedLink
                      href={navigateUrl}
                      eventName={navigateEventName}
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[#C2E0F5] bg-[#F0F7FD] px-3 py-3 text-right text-[#0F4C81] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#E1EFFB] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F4C81] text-white">
                        <IconMark name="navigate" />
                      </span>
                      <span>
                        <span className="block text-lg font-black">{navigationLabel ?? "ניווט"}</span>
                        <span className="block text-sm font-semibold text-[#1D639F]">{navigationSubtitle ?? "פתיחה במפה"}</span>
                      </span>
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
                      className={`group flex min-h-20 items-center gap-2.5 rounded-2xl border px-3 py-3 text-right transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#0F8F83] ${externalLinkTheme.prominentButtonClassName}`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${externalLinkTheme.iconWrapperClassName}`}
                      >
                        <IconMark name={getExternalLinkIconName(externalLinkMeta.icon)} />
                      </span>
                      <span>
                        <span className="block text-lg font-black">{externalLinkMeta.label}</span>
                        <span className={`block text-sm font-semibold ${externalLinkTheme.subtitleClassName}`}>
                          {externalLinkMeta.subtitle}
                        </span>
                      </span>
                    </TrackedLink>
                  ) : null}
                </section>
              ) : null}
            </div>
          </section>

          <section className="grid gap-5 bg-[#F9F4EC] p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <PremiumInfoTile icon="pin" label={locationLabel} value={location} />
                <PremiumInfoTile icon="phone" label="טלפון" value={phoneInfo} />
                <PremiumInfoTile icon="clock" label="עודכן לאחרונה" value={lastUpdated} />
                <PremiumInfoTile icon="service" label="אופן שירות" value={serviceMethod} />
              </div>

              <section
                id="business-full-details"
                className="rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_8px_24px_rgba(90,64,28,0.06)]"
                aria-labelledby="business-full-details-title"
              >
                <h2 id="business-full-details-title" className="text-xl font-black text-[#14231E]">
                  פרטים מלאים
                </h2>
                <div className="mt-4 grid gap-4">
                  {isServiceAreaBusiness ? (
                    <div className="rounded-2xl border border-[#A7D7C5] bg-[#EAF6EE]/50 px-4 py-3">
                      <h3 className="text-sm font-bold text-[#0F766E]">שירות לתושבי באר יעקב</h3>
                      <p className="mt-1 text-sm leading-7 text-[#1C4E40]">
                        העסק נמצא מחוץ לבאר יעקב או לא בהכרח פועל מתוך העיר, אבל נותן שירות לתושבי באר יעקב.
                      </p>
                      {shouldShowServiceAreaNote ? (
                        <p className="mt-2 text-sm leading-7 text-[#134E5E]">
                          {serviceAreaNote}
                        </p>
                      ) : serviceAreaNote.length === 0 ? (
                        <p className="mt-2 text-sm leading-7 text-[#134E5E]">
                          שירות לתושבי באר יעקב. מומלץ לוודא זמינות, משלוח, איסוף או הגעה לפני פנייה.
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {shouldShowLocalServiceAreaNote ? (
                    <div className="rounded-2xl border border-[#A7D7C5] bg-[#EAF6EE]/50 px-4 py-3">
                      <h3 className="text-sm font-bold text-[#0F766E]">אזור שירות</h3>
                      <p className="mt-1 text-sm leading-7 text-[#1C4E40]">
                        {serviceAreaNote}
                      </p>
                    </div>
                  ) : null}

                  {hasStructuredHours && structuredHoursValue ? (
                    <section
                      className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4"
                      aria-labelledby="weekly-hours-title"
                    >
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <h3 id="weekly-hours-title" className="text-sm font-bold text-[#14231E]">
                          שעות שבועיות
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#7C8B82]">
                          תצוגה ויזואלית
                        </p>
                      </div>
                      <HoursHeatmap
                        hours={structuredHoursValue}
                        todayIndex={todayIndex}
                        light={true}
                      />
                    </section>
                  ) : null}

                  {shouldShowHoursInDetails ? (
                    <p className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] px-4 py-3 text-sm leading-7 text-[#4F5F58]">
                      {hours}
                    </p>
                  ) : null}

                  {shouldShowAvailabilityNote ? (
                    <p className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] px-4 py-3 text-sm leading-7 text-[#4F5F58]">
                      {availabilityNote}
                    </p>
                  ) : null}

                  {availabilityDisclaimer ? (
                    <p className="rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-sm leading-7 text-[#78350F]">
                      {availabilityDisclaimer}
                    </p>
                  ) : null}

                  {benefit ? (
                    <p className="rounded-2xl border border-[#B2ECD4] bg-[#EAFBF0] px-4 py-3 text-sm leading-7 text-[#0A5C36] font-bold">
                      הטבת השקה: {benefit}
                    </p>
                  ) : null}

                  {social ? (
                    <div className="flex flex-wrap gap-2.5">
                      <SocialLinkButton
                        url={social}
                        businessId={business.id}
                        businessSlug={business.slug}
                        category={business.category}
                      />
                    </div>
                  ) : null}
                </div>
              </section>
            </div>

            <aside className="space-y-4">
              <section className="rounded-3xl border border-[#A7D7C5] bg-[#EAF6EE] p-5 shadow-sm">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#A7D7C5] bg-[#FFFBF2] text-[#0F766E] shadow-sm"
                >
                  <IconMark name="share" />
                </div>
                <h2 className="mt-4 text-2xl font-black leading-tight text-[#0D5C4A]">
                  ממליצים על העסק?
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#1C4E40]">
                  שלחו את הכרטיס בוואטסאפ, העלו לסטטוס, או שתפו בקבוצות המקומיות בלחיצת כפתור.
                </p>
                <BusinessShareKit
                  businessName={business.name}
                  slug={business.slug}
                  businessId={business.id}
                  category={business.category}
                  source="business_detail"
                />
              </section>

              <section className="rounded-3xl border border-[#E8DDD0] bg-[#FFFBF2] p-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C8B82]">
                  לבעלי העסק
                </p>
                <h2 className="mt-2 text-base font-black leading-tight text-[#14231E] sm:text-lg">
                  בעל העסק? קבלו ערכת פרסום מוכנה
                </h2>
                <p className="mt-1.5 text-sm leading-7 text-[#4F5F58]">
                  הכנו לכם טקסטים, קישורים ונכסי שיתוף כדי לפרסם את הכרטיס בקלות
                  ללקוחות ולקבוצות.
                </p>
                <Link
                  href={`/business/${business.slug}/promo`}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E8DDD0] bg-[#FFFEFA] px-3.5 py-2 text-sm font-bold text-[#4F5F58] shadow-sm transition hover:bg-[#FFFBF2] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                >
                  פתיחת ערכת הפרסום
                </Link>
              </section>

              <section className="rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-sm">
                <h2 className="px-1 text-xs font-black uppercase tracking-[0.18em] text-[#7C8B82]">
                  אפשרויות נוספות
                </h2>
                <div className="mt-3 grid gap-2">
                  <ReportMistakeForm
                    businessId={business.id}
                    businessSlug={business.slug}
                    businessName={business.name}
                    category={business.category}
                  />
                  <TrackedLink
                    href={buildBusinessUpdateIntentPath(business.slug)}
                    eventName="update_business_click"
                    businessId={business.id}
                    businessSlug={business.slug}
                    category={business.category}
                    className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-4 py-3 text-sm font-bold text-[#4F5F58] shadow-sm transition hover:border-[#A7D7C5] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                  >
                    עדכון פרטי העסק
                  </TrackedLink>
                  <Link
                    href="#business-full-details"
                    className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-4 py-3 text-sm font-bold text-[#4F5F58] shadow-sm transition hover:border-[#A7D7C5] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                  >
                    הצגת פרטים מלאים
                  </Link>
                </div>
              </section>
            </aside>
          </section>
        </article>

        {faqEntries.length > 0 ? (
          <section
            aria-labelledby="business-faq-title"
            className="by-card by-card--raised by-fade-up mt-6 overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 sm:p-7 shadow-[0_12px_32px_rgba(90,64,28,0.07)]"
          >
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C8B82]">
                  שאלות נפוצות
                </p>
                <h2 id="business-faq-title" className="text-2xl font-black text-[#14231E]">
                  מה כדאי לדעת על {quoteBusinessName(getBusinessShortName(business.name))}
                </h2>
              </div>
              <p className="text-xs leading-6 text-[#7C8B82]">
                התשובות מבוססות על המידע בכרטיס המאומת.
              </p>
            </header>
            <div className="grid gap-2">
              {faqEntries.map((entry) => (
                <details
                  key={entry.question}
                  className="group rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2]/50 transition hover:border-[#A7D7C5]"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#14231E] transition group-open:rounded-b-none group-open:border-b group-open:border-[#E8DDD0] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]">
                    <span>{entry.question}</span>
                    <span
                      aria-hidden="true"
                      className="text-xs text-[#7C8B82] transition-transform group-open:rotate-90"
                    >
                      ◂
                    </span>
                  </summary>
                  <p className="px-4 py-3 text-sm leading-7 text-[#4F5F58]">
                    {entry.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {relatedBusinesses.length > 0 ? (
          <section
            aria-labelledby="related-businesses-title"
            className="by-card by-card--raised by-fade-up mt-6 overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 sm:p-7 shadow-[0_12px_32px_rgba(90,64,28,0.07)]"
          >
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C8B82]">
                  עוד באותה קטגוריה
                </p>
                <h2
                  id="related-businesses-title"
                  className="text-2xl font-black text-[#14231E]"
                >
                  {showNeighborhoodBadge
                    ? `עסקים נוספים ב${business.category} ובאזור`
                    : `עסקים נוספים ב${business.category}`}
                </h2>
              </div>
              <Link
                href={knownCategory ? `/category/${knownCategory.slug}` : "/businesses"}
                className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-xs font-bold text-[#4F5F58] transition hover:border-[#A7D7C5] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
              >
                כל הקטגוריה
              </Link>
            </header>
            <div className="grid gap-3 sm:grid-cols-2">
              {relatedBusinesses.map((related) => (
                <RelatedBusinessTile key={related.id} business={related} />
              ))}
            </div>
          </section>
        ) : null}

        {showLegacyDetailLayout ? (
          <>
            <div className="hidden">
              <Link
                href="/"
                className="inline-flex rounded-full border border-[rgba(99,108,200,0.25)] bg-[#161728] px-3 py-1.5 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                חזרה למדריך
              </Link>
            </div>

            <article className="hidden overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.2)] bg-[#161728] shadow-[0_24px_70px_rgba(0,0,0,0.32)]">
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
                      {trustBadge.tone === "founder" ? (
                        <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
                          {trustBadge.label}
                        </span>
                      ) : null}
                      <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                        {trustBadge.tone === "curated" ? trustBadge.label : "נבדק ידנית"}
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
                    {shouldShowHoursInDetails ? (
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
                        העסק נמצא מחוץ לבאר יעקב או לא בהכרח פועל מתוך העיר, אבל נותן שירות לתושבי באר יעקב.
                      </p>
                      <dl className="mt-3 grid gap-2 text-sm text-[#9DA3C8]">
                        {location ? (
                          <InlineInfoRow label="מיקום העסק" value={location} />
                        ) : null}
                        <InlineInfoRow label="שירות לתושבי באר יעקב" value="כן" />
                        {serviceModeText ? (
                          <InlineInfoRow label="אופן שירות" value={serviceModeText} />
                        ) : null}
                        {shouldShowServiceAreaNote ? (
                          <InlineInfoRow
                            label="הערת שירות"
                            value={serviceAreaNote}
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
                            <dd dir="ltr">{row.text}</dd>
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

                  {availabilityDisclaimer ? (
                    <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                      {availabilityDisclaimer}
                    </p>
                  ) : null}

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
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2.5 text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      >
                        <IconMark name="whatsapp" />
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
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2.5 text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      >
                        <IconMark name="phone" />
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
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.34)] bg-[rgba(45,212,191,0.07)] px-3.5 py-2.5 text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      >
                        <IconMark name="navigate" />
                        {navigationLabel ?? "ניווט"}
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
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2.5 text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      >
                        <IconMark name="pin" />
                        {navigationLabel ?? "ניווט"}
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
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${externalLinkTheme.buttonClassName}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${externalLinkTheme.iconWrapperClassName}`}
                        >
                          <IconMark name={getExternalLinkIconName(externalLinkMeta.icon)} />
                        </span>
                        {externalLinkMeta.label}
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
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${socialLinkTheme.buttonClassName}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${socialLinkTheme.iconWrapperClassName}`}
                        >
                          <IconMark name={getExternalLinkIconName(socialLinkMeta.icon)} />
                        </span>
                        {socialLinkMeta.kind === "social"
                          ? socialLinkMeta.label
                          : "רשת חברתית"}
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
                      source="business_detail"
                      className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.07)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.13)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                    <TrackedLink
                      href={buildBusinessReportIntentPath(business.slug)}
                      eventName="report_mistake_click"
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(99,108,200,0.22)] px-3.5 py-2.5 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    >
                      דווחו על טעות
                    </TrackedLink>
                    <TrackedLink
                      href={buildBusinessUpdateIntentPath(business.slug)}
                      eventName="update_business_click"
                      businessId={business.id}
                      businessSlug={business.slug}
                      category={business.category}
                      className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(99,108,200,0.22)] px-3.5 py-2.5 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    >
                      עדכון פרטים
                    </TrackedLink>
                  </div>
                </aside>
              </div>
            </article>
          </>
        ) : null}
      </main>
      <SiteFooter />
      <PrivacyBanner />
      <StickyMobileActionBar
        businessId={business.id}
        businessSlug={business.slug}
        businessName={business.name}
        category={business.category}
        whatsapp={whatsapp}
        phone={phone}
        navigateUrl={navigateUrl}
        navigateEventName={navigateEventName}
        orderingUrl={orderingUrl || undefined}
        whatsappUrl={whatsapp ? buildBusinessWhatsappContactUrl(whatsapp, business.name) : undefined}
      />
    </div>
  );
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

type IconName =
  | "clock"
  | "external"
  | "globe"
  | "info"
  | "navigate"
  | "phone"
  | "pin"
  | "seal"
  | "service"
  | "share"
  | "shopping-bag"
  | "spark"
  | "whatsapp";

function getExternalLinkIconName(icon: BusinessExternalLinkIcon): IconName {
  if (icon === "shopping-bag") {
    return "shopping-bag";
  }

  if (icon === "map-pin") {
    return "pin";
  }

  if (icon === "globe") {
    return "globe";
  }

  return "external";
}

function PremiumInfoTile({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <div className="min-h-28 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-[0_6px_18px_rgba(90,64,28,0.06)]">
      <div className="flex items-center gap-2 text-xs font-black text-[#7C8B82]">
        <span className="text-[#0F8F83]">
          <IconMark name={icon} />
        </span>
        <p>{label}</p>
      </div>
      <p className="mt-3 whitespace-pre-line text-base font-bold leading-7 text-[#14231E]">
        {value}
      </p>
    </div>
  );
}

function IconMark({ name }: { name: IconName }) {
  const sharedProps = {
    "aria-hidden": true,
    className: "h-5 w-5",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
    viewBox: "0 0 24 24",
  };

  if (name === "whatsapp") {
    return (
      <svg {...sharedProps}>
        <path d="M6.8 19.2 3.8 20l.8-2.9a8 8 0 1 1 2.2 2.1Z" />
        <path d="M8.8 8.6c.2-.5.4-.6.7-.6h.6c.2 0 .4.1.5.4l.7 1.7c.1.3.1.5-.1.7l-.4.5c.7 1.2 1.6 2.1 2.9 2.7l.5-.5c.2-.2.5-.3.8-.1l1.6.7c.3.1.4.3.4.6v.6c0 .4-.2.6-.6.8-.7.3-2 .4-3.7-.4-2-.9-3.6-2.5-4.5-4.5-.7-1.6-.5-2.8-.2-3.6Z" />
      </svg>
    );
  }

  if (name === "phone") {
    return (
      <svg {...sharedProps}>
        <path d="M22 16.9v2.2a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.3 19.3 0 0 1-6-6A19.8 19.8 0 0 1 2.1 3.4 2 2 0 0 1 4.1 1.2h2.2a2 2 0 0 1 2 1.7l.4 2.7a2 2 0 0 1-.6 1.8L7.2 8.3a16 16 0 0 0 6.5 6.5l.9-.9a2 2 0 0 1 1.8-.6l2.7.4a2 2 0 0 1 1.7 2Z" />
      </svg>
    );
  }

  if (name === "navigate") {
    return (
      <svg {...sharedProps}>
        <path d="m3 11 18-8-8 18-2-8-8-2Z" />
        <path d="m13 11 8-8" />
      </svg>
    );
  }

  if (name === "external") {
    return (
      <svg {...sharedProps}>
        <path d="M14 3h7v7" />
        <path d="M10 14 21 3" />
        <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
      </svg>
    );
  }

  if (name === "globe") {
    return (
      <svg {...sharedProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.2 2.4 3.4 5.4 3.4 9s-1.2 6.6-3.4 9c-2.2-2.4-3.4-5.4-3.4-9S9.8 5.4 12 3Z" />
      </svg>
    );
  }

  if (name === "pin") {
    return (
      <svg {...sharedProps}>
        <path d="M12 21s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    );
  }

  if (name === "info") {
    return (
      <svg {...sharedProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <path d="M12 8h.01" />
      </svg>
    );
  }

  if (name === "clock") {
    return (
      <svg {...sharedProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.2 2" />
      </svg>
    );
  }

  if (name === "service") {
    return (
      <svg {...sharedProps}>
        <path d="M4 12h16" />
        <path d="M6 8h12" />
        <path d="M8 16h8" />
        <path d="M12 4v16" />
      </svg>
    );
  }

  if (name === "shopping-bag") {
    return (
      <svg {...sharedProps}>
        <path d="M6 8.5h12l-1 11H7L6 8.5Z" />
        <path d="M9 8.5a3 3 0 0 1 6 0" />
      </svg>
    );
  }

  if (name === "share") {
    return (
      <svg {...sharedProps}>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 10.5 6.8-4" />
        <path d="m8.6 13.5 6.8 4" />
      </svg>
    );
  }

  if (name === "spark") {
    return (
      <svg {...sharedProps}>
        <path d="M12 2v5" />
        <path d="M12 17v5" />
        <path d="M4.2 4.2 7.8 7.8" />
        <path d="m16.2 16.2 3.6 3.6" />
        <path d="M2 12h5" />
        <path d="M17 12h5" />
        <path d="m4.2 19.8 3.6-3.6" />
        <path d="m16.2 7.8 3.6-3.6" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path d="M12 3 19 6v5c0 4.6-2.8 8.1-7 10-4.2-1.9-7-5.4-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}


function getBusinessLocationDetailLabel(business: BusinessRow): string {
  if (hasExactPublicBusinessAddress(business)) {
    return "כתובת / אזור";
  }

  // External providers (based outside BY but serving BY residents) don't have
  // a meaningful BY "base" — the relevant info is the service area, not where
  // they're physically based. "אזור / בסיס פעילות" wrongly implies BY is their
  // home turf, so we surface the service area instead.
  if (shouldShowServiceAreaBadge(business)) {
    return "אזור שירות";
  }

  // Local customer-location providers (home_visit / delivery / online /
  // by_appointment) don't have a meaningful "address tile" — any stored
  // neighborhood is their base of operation, not their service-coverage area.
  // Surfacing it under "אזור פעילות" / "כתובת" reads as if they only cover
  // that single neighborhood; "אזור שירות" matches what the value actually
  // describes (where they serve) and lines up with the admin field of the
  // same name.
  return isCustomerLocationServiceMode(business)
    ? "אזור שירות"
    : "כתובת / אזור";
}

function formatVerifiedDate(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  try {
    return new Intl.DateTimeFormat("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

function RelatedBusinessTile({ business }: { business: BusinessRow }) {
  const initial = getBusinessInitial(business.name);
  const neighborhood = getMeaningfulNeighborhood(business.neighborhood);
  return (
    <Link
      href={`/business/${business.slug}`}
      className="group flex items-center gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2]/50 p-3 text-right text-[#14231E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:shadow-[0_10px_20px_rgba(15,143,131,0.06)] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F8F83] to-[#2DD4BF] text-xl font-black text-white shadow-sm"
      >
        {initial}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold leading-tight text-[#14231E] transition group-hover:text-[#0F766E]">
          {business.name}
        </span>
        <span className="mt-0.5 block truncate text-xs text-[#7C8B82]">
          {business.category}
          {neighborhood ? ` · ${neighborhood}` : ""}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="text-xs text-[#A0ABA5] transition-transform group-hover:-translate-x-1"
      >
        ◂
      </span>
    </Link>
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

function getSafeLocationLabel(location: string, isServiceAreaBusiness: boolean): string {
  const cleaned = sanitizeDisplayText(location).replace(/^[,\-\s]+/, "");
  const withoutPunctuation = cleaned.replace(/[\s,\-]/g, "");
  const cityOnly = withoutPunctuation === "באריעקב";
  if (!cleaned || cleaned === "-" || cityOnly) {
    // "בתיאום מראש" is availability/scheduling copy and shouldn't appear under
    // the location tile. When we genuinely have no address/neighborhood, fall
    // back to the city so visitors still see *where* the business is rather
    // than a scheduling phrase that answers a different question.
    return isServiceAreaBusiness ? "שירות באזור באר יעקב" : "באר יעקב";
  }
  return cleaned;
}

function sanitizeDisplayText(value: string): string {
  return value
    .replace(/�/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
