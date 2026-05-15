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

  return (
    <article
      className="by-fade-up relative overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.26)] bg-[#171A2D] p-5 shadow-[0_10px_28px_rgba(2,6,20,0.32)] sm:p-6"
    >
      <LaunchEventOnView
        eventName="business_card_view"
        businessId={business.id}
        businessSlug={business.slug}
        category={business.category}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] opacity-70 ${accent.gradientStripe}`}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#C7D2FE]">
            <PublicIcon name="sparkles" className="h-3.5 w-3.5 text-[#FBBF24]" />
            בחירת BY+
          </p>
          <p className="text-[11px] text-[#7C8499]">עסק שכדאי להכיר</p>
        </div>

        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-medium text-[#9AA9FF]">
                {business.category}
              </span>
              {trustBadge.tone === "founder" ? (
                <>
                  <span aria-hidden="true" className="text-[#3F4566]">·</span>
                  <span
                    className="inline-flex items-center gap-1 font-semibold text-[#FBBF24]"
                    title={trustBadge.title}
                  >
                    <PublicIcon name="award" className="h-3 w-3" />
                    {trustBadge.label}
                  </span>
                </>
              ) : null}
              {availabilityBadge ? (
                <>
                  <span aria-hidden="true" className="text-[#3F4566]">·</span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${getAvailabilityTextClass(
                      availabilityBadge.tone
                    )}`}
                  >
                    {availabilityBadge.tone === "open" ? (
                      <span aria-hidden="true" className="by-livedot" />
                    ) : null}
                    {availabilityBadge.label}
                  </span>
                </>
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

        <p className="text-xs text-[#7C8499]">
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
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2DD4BF] px-3.5 py-2 text-sm font-semibold text-[#0B1428] transition hover:bg-[#5EEAD4] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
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
            className="inline-flex items-center justify-center rounded-xl border border-[rgba(99,108,200,0.32)] bg-transparent px-3.5 py-2 text-sm font-medium text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            צפייה בכרטיס
          </BusinessCardClickTracker>
          <Link
            href="/businesses"
            className="inline-flex py-1 text-xs font-medium text-[#94A3B8] underline decoration-[rgba(148,163,184,0.28)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] sm:ms-auto"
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

function getAvailabilityTextClass(
  tone: "open" | "closed" | "neutral" | "warning"
): string {
  if (tone === "open") {
    return "text-[#2DD4BF]";
  }
  if (tone === "closed") {
    return "text-[#FBBF24]";
  }
  if (tone === "warning") {
    return "text-[#FCA5A5]";
  }
  return "text-[#9DA3C8]";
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
