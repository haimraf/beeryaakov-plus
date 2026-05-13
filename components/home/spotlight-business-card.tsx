import Link from "next/link";

import BusinessCardClickTracker from "@/components/shared/business-card-click-tracker";
import LaunchEventOnView from "@/components/shared/launch-event-on-view";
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

type Props = {
  business: BusinessRow;
};

/**
 * Compact premium card used only by the homepage Spotlight slot. Strips the
 * heavier action grid and footer-link patterns from PublishedBusinessCard so
 * the homepage feature area stays curated and quiet — full action surface
 * still lives on the public business detail page.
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

  return (
    <article
      className="by-fade-up relative overflow-hidden rounded-3xl border border-[rgba(99,102,241,0.32)] bg-[linear-gradient(155deg,rgba(13,22,43,0.92),rgba(18,30,58,0.84),rgba(7,11,26,0.96))] p-5 shadow-[0_22px_60px_rgba(2,6,20,0.45)] backdrop-blur-xl sm:p-6"
    >
      <LaunchEventOnView
        eventName="business_card_view"
        businessId={business.id}
        businessSlug={business.slug}
        category={business.category}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px] ${accent.gradientStripe}`}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#C7D2FE]">
            SPOTLIGHT מקומי
          </p>
          <p className="text-[11px] text-[#7C8499]">עסק שכדאי להכיר עכשיו</p>
        </div>

        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-bold shadow-sm ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[rgba(79,111,232,0.14)] px-2.5 py-0.5 text-xs font-medium text-[#9AA9FF]">
                {business.category}
              </span>
              {trustBadge.tone === "founder" ? (
                <span
                  className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-2.5 py-0.5 text-xs font-semibold text-[#FBBF24]"
                  title={trustBadge.title}
                >
                  {trustBadge.label}
                </span>
              ) : (
                <span
                  className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-2.5 py-0.5 text-xs font-semibold text-[#2DD4BF]"
                  title={trustBadge.title}
                >
                  {trustBadge.label}
                </span>
              )}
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
            </div>
            <BusinessCardClickTracker
              href={detailPath}
              businessSlug={business.slug}
              businessName={business.name}
              category={business.category}
              source="homepage"
              className="block break-words text-xl font-semibold text-[#EEF0FF] transition hover:text-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:text-2xl"
            >
              {business.name}
            </BusinessCardClickTracker>
          </div>
        </div>

        {description.length > 0 ? (
          <p className="line-clamp-3 text-sm leading-6 text-[#9DA3C8] sm:text-[15px]">
            {description}
          </p>
        ) : null}

        <p className="text-xs text-[#94A3B8]">
          נבדק ידנית · כרטיס מוכן לשיתוף
        </p>

        <div className="space-y-2 pt-1">
          <div className="grid gap-2 sm:flex sm:flex-wrap sm:items-center">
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
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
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
              className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2 text-sm font-medium text-[#DDE3FF] shadow-sm transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
            >
              צפייה בכרטיס
            </BusinessCardClickTracker>
            <Link
              href="/businesses"
              className="inline-flex py-1 text-xs font-medium text-[#94A3B8] underline decoration-[rgba(148,163,184,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:ms-auto"
            >
              לכל העסקים
            </Link>
          </div>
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
function getAvailabilityBadgeClass(
  tone: "open" | "closed" | "neutral" | "warning"
): string {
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
