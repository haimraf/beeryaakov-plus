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
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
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
  buildGoogleMapsUrl,
  buildWazeUrl,
  getNavigationLabel,
  getNavigationSubtitle,
} from "@/lib/navigation-links";
import {
  buildBusinessReportIntentPath,
  buildBusinessUpdateIntentPath,
  buildBusinessUrl,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import { resolveBusinessSlugRedirect } from "@/lib/business-slug-redirects";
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
import { getCategoryByName } from "@/lib/categories";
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
  normalizeServiceMode,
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
          alternates: { canonical: buildBusinessUrl(targetBusiness.slug) },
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
  const title = isServiceAreaBusiness
    ? `${business.name} לתושבי באר יעקב | ${category} | BY+`
    : `${business.name} בבאר יעקב | ${category} | BY+`;
  const description = isServiceAreaBusiness
    ? `${business.name} נותן שירות לתושבי באר יעקב. פרטי קשר, ניווט וזמינות ב־BY+ באר יעקב פלוס.`
    : `${business.name} בקטגוריית ${category}. פרטי קשר, ניווט, וואטסאפ וזמינות ב־BY+ באר יעקב פלוס.`;
  const ogImage = "/og.jpg";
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
  const externalLinkMeta = getBusinessExternalLinkMeta(website);
  const externalLinkTheme = getBusinessExternalLinkTheme(
    website,
    externalLinkMeta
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
  const neighborhood = business.neighborhood?.trim() ?? "";
  const showNeighborhoodBadge =
    neighborhood.length > 0 && neighborhood !== "אחר / לא בטוח";
  const trustBadge = getBusinessTrustBadge(business);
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
  const shouldShowNavigationAction = shouldShowBusinessNavigationAction(business);
  const hasExactAddress = hasExactBusinessAddress(business);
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
  const wazeUrl = shouldShowNavigationAction ? buildWazeUrl(business) : null;
  const googleMapsUrl = shouldShowNavigationAction ? buildGoogleMapsUrl(business) : null;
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
    (shouldShowHours ? hours : "זמינות תתעדכן לאחר בדיקה נוספת");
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
    <div className="min-h-screen bg-[#070A14] text-right text-[#F7F8FF]">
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

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_22%_18%,rgba(139,92,246,0.2),transparent_18rem),radial-gradient(circle_at_84%_4%,rgba(45,212,191,0.14),transparent_20rem)]" />

        <article className="by-fade-up overflow-hidden rounded-[2rem] border border-[rgba(126,139,230,0.22)] bg-[linear-gradient(145deg,rgba(20,24,43,0.94),rgba(9,12,25,0.98)_62%,rgba(15,18,36,0.96))] shadow-[0_28px_90px_rgba(0,0,0,0.42)] backdrop-blur-xl">
          <section className="relative overflow-hidden px-5 pb-6 pt-5 sm:px-8 sm:pb-8 lg:px-10 lg:pt-8">
            <div aria-hidden="true" className="absolute left-[-8rem] top-[-9rem] h-72 w-72 rounded-full bg-[rgba(139,92,246,0.24)] blur-3xl" />
            <div aria-hidden="true" className="absolute bottom-[-10rem] right-[-8rem] h-72 w-72 rounded-full bg-[rgba(45,212,191,0.12)] blur-3xl" />

            <div className="relative z-10 flex flex-col gap-7 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
              <div className="min-w-0">
                <nav aria-label="פירורי לחם" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9EA8D3]">
                  <Link
                    href="/"
                    className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    BY+
                  </Link>
                  <span aria-hidden="true" className="text-[#626B96]">/</span>
                  <span className="rounded-full border border-[rgba(126,139,230,0.18)] bg-white/[0.035] px-3 py-1.5">
                    {business.category}
                  </span>
                </nav>

                <div className="mb-5 flex flex-wrap gap-2">
                  {trustBadge.tone === "founder" ? (
                    <span
                      className="inline-flex items-center gap-2 rounded-full border border-[rgba(251,191,36,0.38)] bg-[rgba(251,191,36,0.11)] px-3 py-1.5 text-xs font-bold text-[#F8C95A] shadow-[0_0_22px_rgba(251,191,36,0.12)]"
                      title={trustBadge.title}
                    >
                      <IconMark name="spark" />
                      {trustBadge.label}
                    </span>
                  ) : null}
                  <span
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(45,212,191,0.34)] bg-[rgba(45,212,191,0.09)] px-3 py-1.5 text-xs font-bold text-[#5EEAD4]"
                    title={
                      verifiedAtLabel
                        ? `אומת ידנית על ידי צוות BY+ ב־${verifiedAtLabel}`
                        : "אומת ידנית על ידי צוות BY+"
                    }
                  >
                    <IconMark name="seal" />
                    {trustBadge.tone === "curated" ? trustBadge.label : "נבדק ידנית"}
                  </span>
                  {showNeighborhoodBadge ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(139,92,246,0.36)] bg-[rgba(139,92,246,0.1)] px-3 py-1.5 text-xs font-bold text-[#C4B5FD]">
                      <IconMark name="pin" />
                      {neighborhood}
                    </span>
                  ) : null}
                  {serviceAreaBadge ? (
                    <span className="inline-flex items-center rounded-full border border-[rgba(126,139,230,0.3)] bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-[#AFC0FF]">
                      {serviceAreaBadge}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#516CF0] via-[#8B5CF6] to-[#2DD4BF] text-3xl font-black text-white shadow-[0_18px_34px_rgba(79,111,232,0.28)] sm:h-20 sm:w-20 sm:text-4xl">
                    {getBusinessInitial(business.name)}
                  </div>
                  <div className="min-w-0">
                    <h1 className="break-words text-3xl font-black leading-[1.1] text-white sm:text-5xl lg:text-6xl">
                      {business.name}
                    </h1>
                    <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-8 text-[#C8D0F2] sm:text-lg">
                      {description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <div className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-[rgba(126,139,230,0.2)] bg-[#0B1020]/70 px-3.5 py-2.5 text-sm font-bold text-[#DDE3FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:items-center">
                    {availabilityBadge?.tone === "open" ? (
                      <span aria-hidden="true" className="by-livedot" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#F8C95A]"
                      />
                    )}
                    <span className="min-w-0 whitespace-normal break-words leading-5">
                      {statusLabel}
                    </span>
                  </div>
                  {recentViewCount >= 5 ? (
                    <div
                      className="inline-flex items-center gap-2 rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-3 py-2 text-xs font-semibold text-[#A5F0E1] sm:text-sm"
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

              <div className="rounded-3xl border border-[rgba(251,191,36,0.22)] bg-[linear-gradient(155deg,rgba(251,191,36,0.12),rgba(255,255,255,0.035)_42%,rgba(139,92,246,0.09))] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.22)]">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F8C95A]">
                  {trustBadge.tone === "founder" ? "BY+ Founder" : "BY+ Curated"}
                </p>
                <p className="mt-3 text-2xl font-black leading-tight text-white">
                  {trustBadge.tone === "founder"
                    ? "כרטיס עסק מייסד ב־BY+"
                    : "כרטיס עסק שנבדק ידנית ב־BY+"}
                </p>
                <p className="mt-3 text-sm leading-7 text-[#C8D0F2]">
                  {trustBadge.tone === "founder"
                    ? "העסק הצטרף לנבחרת המייסדים ועבר בדיקה ידנית לפני פרסום."
                    : "כל הפרטים במקום אחד, נבדק ידנית כדי להציג מידע ברור ונגיש עבור תושבי באר יעקב והסביבה."}
                </p>
                <p className="mt-4 text-xs font-semibold text-[#9EA8D3]">
                  {getPublicBusinessTrustSubline(business)}
                </p>
              </div>
            </div>
          </section>

          {whatsapp || phone || navigateUrl || website ? (
            <section className="grid gap-3 border-y border-[rgba(126,139,230,0.18)] bg-[#080C18]/72 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
              {whatsapp ? (
                <TrackedLink
                  href={buildBusinessWhatsappContactUrl(whatsapp, business.name)}
                  eventName="whatsapp_click"
                  businessId={business.id}
                  businessSlug={business.slug}
                  category={business.category}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[linear-gradient(135deg,rgba(45,212,191,0.18),rgba(45,212,191,0.07))] px-3 py-3 text-right text-white shadow-[0_12px_26px_rgba(45,212,191,0.1)] transition hover:-translate-y-0.5 hover:border-[rgba(94,234,212,0.72)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2DD4BF] text-[#071018]">
                    <IconMark name="whatsapp" />
                  </span>
                  <span>
                    <span className="block text-lg font-black">WhatsApp</span>
                    <span className="block text-sm font-semibold text-[#D7FFF8]">שליחת הודעה מהירה</span>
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
                  className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[rgba(126,139,230,0.3)] bg-white/[0.045] px-3 py-3 text-right text-white transition hover:-translate-y-0.5 hover:border-[rgba(175,192,255,0.66)] hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#0A1021]">
                    <IconMark name="phone" />
                  </span>
                  <span>
                    <span className="block text-lg font-black">חיוג</span>
                    <span className="block text-sm font-semibold text-[#C8D0F2]">שיחה ישירה לעסק</span>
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
                  className="group flex min-h-20 items-center gap-2.5 rounded-2xl border border-[rgba(139,92,246,0.34)] bg-[linear-gradient(135deg,rgba(139,92,246,0.17),rgba(79,111,232,0.07))] px-3 py-3 text-right text-white transition hover:-translate-y-0.5 hover:border-[rgba(196,181,253,0.68)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6] text-white">
                    <IconMark name="navigate" />
                  </span>
                  <span>
                    <span className="block text-lg font-black">{navigationLabel ?? "ניווט"}</span>
                    <span className="block text-sm font-semibold text-[#DED7FF]">{navigationSubtitle ?? "פתיחה במפה"}</span>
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
                  className={`group flex min-h-20 items-center gap-2.5 rounded-2xl border px-3 py-3 text-right transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${externalLinkTheme.prominentButtonClassName}`}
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

          <section className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <PremiumInfoTile icon="pin" label={locationLabel} value={location} />
                <PremiumInfoTile icon="phone" label="טלפון" value={phoneInfo} />
                <PremiumInfoTile icon="clock" label="עודכן לאחרונה" value={lastUpdated} />
                <PremiumInfoTile icon="service" label="אופן שירות" value={serviceMethod} />
              </div>

              <section
                id="business-full-details"
                className="rounded-3xl border border-[rgba(126,139,230,0.18)] bg-white/[0.035] p-5"
                aria-labelledby="business-full-details-title"
              >
                <h2 id="business-full-details-title" className="text-xl font-black text-white">
                  פרטים מלאים
                </h2>
                <div className="mt-4 grid gap-4">
                  {isServiceAreaBusiness ? (
                    <div className="rounded-2xl border border-[rgba(79,111,232,0.24)] bg-[rgba(79,111,232,0.08)] px-4 py-3">
                      <h3 className="text-sm font-bold text-white">שירות לתושבי באר יעקב</h3>
                      <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">
                        העסק נמצא מחוץ לבאר יעקב או לא בהכרח פועל מתוך העיר, אבל נותן שירות לתושבי באר יעקב.
                      </p>
                      {shouldShowServiceAreaNote ? (
                        <p className="mt-2 text-sm leading-7 text-[#AEB7DA]">
                          {serviceAreaNote}
                        </p>
                      ) : serviceAreaNote.length === 0 ? (
                        <p className="mt-2 text-sm leading-7 text-[#AEB7DA]">
                          שירות לתושבי באר יעקב. מומלץ לוודא זמינות, משלוח, איסוף או הגעה לפני פנייה.
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {shouldShowLocalServiceAreaNote ? (
                    <div className="rounded-2xl border border-[rgba(79,111,232,0.24)] bg-[rgba(79,111,232,0.08)] px-4 py-3">
                      <h3 className="text-sm font-bold text-white">אזור שירות</h3>
                      <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">
                        {serviceAreaNote}
                      </p>
                    </div>
                  ) : null}

                  {hasStructuredHours && structuredHoursValue ? (
                    <section
                      className="rounded-2xl border border-[rgba(126,139,230,0.16)] bg-[#0B1020]/68 p-4"
                      aria-labelledby="weekly-hours-title"
                    >
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <h3 id="weekly-hours-title" className="text-sm font-bold text-white">
                          שעות שבועיות
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#7F89B5]">
                          תצוגה ויזואלית
                        </p>
                      </div>
                      <HoursHeatmap
                        hours={structuredHoursValue}
                        todayIndex={todayIndex}
                      />
                    </section>
                  ) : null}

                  {shouldShowHoursInDetails ? (
                    <p className="rounded-2xl border border-[rgba(126,139,230,0.16)] bg-[#0B1020]/68 px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
                      {hours}
                    </p>
                  ) : null}

                  {shouldShowAvailabilityNote ? (
                    <p className="rounded-2xl border border-[rgba(126,139,230,0.16)] bg-[#0B1020]/68 px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
                      {availabilityNote}
                    </p>
                  ) : null}

                  {availabilityDisclaimer ? (
                    <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#F8C95A]">
                      {availabilityDisclaimer}
                    </p>
                  ) : null}

                  {benefit ? (
                    <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#F8C95A]">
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
              <section className="rounded-3xl border border-[rgba(45,212,191,0.28)] bg-[linear-gradient(155deg,rgba(45,212,191,0.13),rgba(255,255,255,0.04)_48%,rgba(79,111,232,0.1))] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.22)]">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(126,139,230,0.22)] bg-[#10172A]/80 text-[#A5F0E1] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                >
                  <IconMark name="share" />
                </div>
                <h2 className="mt-4 text-2xl font-black leading-tight text-white">
                  ממליצים על העסק?
                </h2>
                <p className="mt-2 text-sm leading-7 text-[#D7FFF8]">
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

              <section className="rounded-3xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7F89B5]">
                  לבעלי העסק
                </p>
                <h2 className="mt-2 text-base font-black leading-tight text-white sm:text-lg">
                  בעל העסק? קבלו ערכת פרסום מוכנה
                </h2>
                <p className="mt-1.5 text-sm leading-7 text-[#C8D0F2]">
                  הכנו לכם טקסטים, קישורים ונכסי שיתוף כדי לפרסם את הכרטיס בקלות
                  ללקוחות ולקבוצות.
                </p>
                <Link
                  href={`/business/${business.slug}/promo`}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(126,139,230,0.24)] bg-white/[0.04] px-3.5 py-2 text-sm font-bold text-[#DDE3FF] transition hover:border-[rgba(175,192,255,0.55)] hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
                >
                  פתיחת ערכת הפרסום
                </Link>
              </section>

              <section className="rounded-3xl border border-[rgba(126,139,230,0.16)] bg-white/[0.035] p-4">
                <h2 className="px-1 text-xs font-black uppercase tracking-[0.18em] text-[#7F89B5]">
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
                    className="rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 px-4 py-3 text-sm font-bold text-[#C8D0F2] transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  >
                    עדכון פרטי העסק
                  </TrackedLink>
                  <Link
                    href="#business-full-details"
                    className="rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 px-4 py-3 text-sm font-bold text-[#C8D0F2] transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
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
            className="by-fade-up mt-6 overflow-hidden rounded-[1.75rem] border border-[rgba(126,139,230,0.2)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 sm:p-7"
          >
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7F89B5]">
                  שאלות נפוצות
                </p>
                <h2 id="business-faq-title" className="text-2xl font-black text-white">
                  מה כדאי לדעת על {getBusinessShortName(business.name)}
                </h2>
              </div>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                התשובות מבוססות על המידע בכרטיס המאומת.
              </p>
            </header>
            <div className="grid gap-2">
              {faqEntries.map((entry) => (
                <details
                  key={entry.question}
                  className="group rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 transition hover:border-[rgba(45,212,191,0.45)]"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#EEF0FF] transition group-open:rounded-b-none group-open:border-b group-open:border-[rgba(126,139,230,0.18)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
                    <span>{entry.question}</span>
                    <span
                      aria-hidden="true"
                      className="text-xs text-[#7F89B5] transition-transform group-open:rotate-90"
                    >
                      ◂
                    </span>
                  </summary>
                  <p className="px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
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
            className="by-fade-up mt-6 overflow-hidden rounded-[1.75rem] border border-[rgba(126,139,230,0.2)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 sm:p-7"
          >
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7F89B5]">
                  עוד באותה קטגוריה
                </p>
                <h2
                  id="related-businesses-title"
                  className="text-2xl font-black text-white"
                >
                  {showNeighborhoodBadge
                    ? `עסקים נוספים ב${business.category} ובאזור`
                    : `עוד עסקים ב${business.category}`}
                </h2>
              </div>
              <Link
                href={knownCategory ? `/category/${knownCategory.slug}` : "/businesses"}
                className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-[#9EA8D3] transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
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
    <div className="min-h-28 rounded-2xl border border-[rgba(126,139,230,0.16)] bg-[#0B1020]/68 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex items-center gap-2 text-xs font-black text-[#7F89B5]">
        <span className="text-[#5EEAD4]">
          <IconMark name={icon} />
        </span>
        <p>{label}</p>
      </div>
      <p className="mt-3 whitespace-pre-line text-base font-bold leading-7 text-[#F7F8FF]">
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


function hasExactBusinessAddress(business: BusinessRow): boolean {
  return buildBusinessLocationQuery(business)?.precision === "address";
}

function shouldShowBusinessNavigationAction(business: BusinessRow): boolean {
  const locationQuery = buildBusinessLocationQuery(business);

  if (!locationQuery) {
    return false;
  }

  if (locationQuery.precision === "address") {
    return true;
  }

  // External providers without an exact address have their location tile
  // overridden to "אזור שירות: באר יעקב" (we don't disclose their out-of-town
  // neighborhood). Offering a "ניווט לאזור" button that would actually
  // navigate to that undisclosed neighborhood would contradict the tile, so
  // suppress navigation in this case.
  if (shouldShowServiceAreaBadge(business)) {
    return false;
  }

  const mode = normalizeServiceMode(business.service_mode);

  if (mode === "online" || mode === "home_visit" || mode === "delivery") {
    return false;
  }

  if (mode === "by_appointment" && !hasExactBusinessAddress(business)) {
    return false;
  }

  return true;
}

function getBusinessLocationDetailLabel(business: BusinessRow): string {
  if (hasExactBusinessAddress(business)) {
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
  const neighborhood = business.neighborhood?.trim() ?? "";
  return (
    <Link
      href={`/business/${business.slug}`}
      className="group flex items-center gap-3 rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 p-3 text-right text-white transition hover:-translate-y-0.5 hover:border-[rgba(45,212,191,0.45)] hover:shadow-[0_18px_38px_rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#516CF0,#8B5CF6,#2DD4BF)] text-xl font-black text-white shadow-[0_10px_22px_rgba(79,111,232,0.28)]"
      >
        {initial}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold leading-tight text-white transition group-hover:text-[#5EEAD4]">
          {business.name}
        </span>
        <span className="mt-0.5 block truncate text-xs text-[#9DA3C8]">
          {business.category}
          {neighborhood && neighborhood !== "אחר / לא בטוח"
            ? ` · ${neighborhood}`
            : ""}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="text-xs text-[#7F89B5] transition-transform group-hover:-translate-x-1"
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
