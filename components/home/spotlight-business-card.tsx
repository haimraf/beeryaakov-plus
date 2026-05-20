import Link from "next/link";

import BusinessCardClickTracker from "@/components/shared/business-card-click-tracker";
import LaunchEventOnView from "@/components/shared/launch-event-on-view";
import PublicIcon from "@/components/shared/public-icon";
import TrackedLink from "@/components/shared/tracked-link";
import { getAvailabilityBadge } from "@/lib/availability";
import {
  getBusinessInitial,
  getBusinessTrustBadge,
  getCategoryAccent,
  type BusinessRow,
} from "@/lib/businesses";
import {
  buildBusinessPath,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";
import { getPublicServiceAreaBadgeText } from "@/lib/service-area";

type Props = {
  business: BusinessRow;
};

/**
 * Compact editorial card used by the homepage Spotlight slot. Reads like a
 * local pick (“בחירת BY+”) rather than a SaaS product highlight: subtle
 * surface, a single category-colored top accent, and only the essential
 * actions. Full action surface still lives on the business detail page.
 */
export default function SpotlightBusinessCard({ business }: Props) {
  const accent = getCategoryAccent(business.category);
  const initial = getBusinessInitial(business.name);
  const trustBadge = getBusinessTrustBadge(business);
  const detailPath = buildBusinessPath(business.slug);
  const description = sanitizeDescription(business.description);
  const whatsapp = business.public_whatsapp?.trim() ?? "";
  const whatsappHref =
    whatsapp.length > 0
      ? buildBusinessWhatsappContactUrl(whatsapp, business.name)
      : null;
  const availabilityBadge = getAvailabilityBadge(business);
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);

  return (
    <article
      className="by-fade-up relative overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_18px_42px_rgba(90,64,28,0.09)] sm:p-6"
    >
      <LaunchEventOnView
        eventName="business_card_view"
        businessId={business.id}
        businessSlug={business.slug}
        category={business.category}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.10),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] opacity-80 ${accent.gradientStripe}`}
      />

      <div className="relative space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A6504]">
            <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
            בחירת BY+
          </p>
          <p className="text-[11px] text-[#6A766F]">כרטיס שנבדק ידנית</p>
        </div>

        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(154,169,255,0.22)] px-2 py-0.5 font-medium text-[#9AA9FF]">
                <PublicIcon name="tags" className="h-3 w-3" />
                {business.category}
              </span>
              {trustBadge.tone === "founder" ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full border border-[rgba(251,191,36,0.32)] px-2 py-0.5 font-semibold text-[#FBBF24]"
                  title={trustBadge.title}
                >
                  <PublicIcon name="award" className="h-3 w-3" />
                  {trustBadge.label}
                </span>
              ) : null}
              {serviceAreaBadge ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] px-2 py-0.5 font-semibold text-[#0F766E]">
                  <PublicIcon name="map-pin" className="h-3 w-3" />
                  {serviceAreaBadge}
                </span>
              ) : null}
              {availabilityBadge ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-semibold ${getAvailabilityChipClass(
                    availabilityBadge.tone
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
              source="homepage"
              className="block break-words text-xl font-black leading-tight text-[#14231E] transition hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:text-2xl"
            >
              {business.name}
            </BusinessCardClickTracker>
          </div>
        </div>

        {description.length > 0 ? (
          <p className="line-clamp-3 text-sm leading-6 text-[#5C6B64] sm:text-[15px]">
            {description}
          </p>
        ) : null}

        <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-semibold text-[#0F766E]">
          <PublicIcon name="shield-check" className="h-3.5 w-3.5" />
          נבדק ידנית · כרטיס מוכן לשיתוף
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {whatsappHref ? (
            <TrackedLink
              href={whatsappHref}
              eventName="whatsapp_click"
              businessId={business.id}
              businessSlug={business.slug}
              businessName={business.name}
              category={business.category}
              source="homepage"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1EA75A] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(30,167,90,0.22)] transition hover:bg-[#22B863] focus:outline-none focus:ring-2 focus:ring-[#22B863] focus:ring-offset-2 focus:ring-offset-[#161728]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp</span>
            </TrackedLink>
          ) : null}
          <BusinessCardClickTracker
            href={detailPath}
            businessSlug={business.slug}
            businessName={business.name}
            category={business.category}
            source="homepage"
            className="inline-flex items-center justify-center rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-2 text-sm font-bold text-[#1F342E] transition hover:border-[#0F8F83] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
          >
            צפייה בכרטיס
          </BusinessCardClickTracker>
          <Link
            href="/businesses"
            className="inline-flex py-1 text-xs font-medium text-[#5C6B64] underline decoration-[#D9CDBB] underline-offset-4 transition hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:ms-auto"
          >
            לכל העסקים
          </Link>
        </div>
      </div>
    </article>
  );
}

function sanitizeDescription(value: string): string {
  return value
    .replace(/�/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .replace(/\n+/g, " ");
}

function getAvailabilityChipClass(
  tone: "open" | "closed" | "neutral" | "warning"
): string {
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

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
    >
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="fill-current opacity-20"
      />
      <path
        d="M8.9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.4.5c-.1.2-.2.3 0 .5.4.8 1.1 1.5 2 2 .2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.3.4.6 0 .6-.4 1.6-1.1 1.9-.7.4-2.1.3-3.8-.6-2.3-1.2-4.1-3.1-5.1-5.1-.6-1.2-.4-2.1-.1-2.7Z"
        className="fill-current"
      />
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
