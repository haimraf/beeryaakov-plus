import Link from "next/link";

import {
  getBusinessInitial,
  getCategoryAccent,
  type BusinessRow,
} from "@/lib/businesses";
import WhatsAppShareButton from "@/components/shared/whatsapp-share-button";
import {
  buildBusinessLocationQuery,
  buildGoogleMapsUrl,
  buildWazeUrl,
} from "@/lib/navigation-links";
import {
  buildBusinessPath,
  buildBusinessReportIntentPath,
  buildBusinessUpdateIntentPath,
  buildBusinessWhatsappContactUrl,
} from "@/lib/share-links";

type Props = {
  business: BusinessRow;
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
export default function PublishedBusinessCard({ business }: Props) {
  const accent = getCategoryAccent(business.category);
  const initial = getBusinessInitial(business.name);

  const location =
    business.neighborhood?.trim() || business.address?.trim() || "";
  const hours = business.opening_hours_text?.trim() ?? "";
  const phone = business.public_phone?.trim() ?? "";
  const whatsapp = business.public_whatsapp?.trim() ?? "";
  const website = business.website_url?.trim() ?? "";
  const social = business.social_url?.trim() ?? "";
  const benefit = business.launch_benefit_text?.trim() ?? "";
  const detailPath = buildBusinessPath(business.slug);
  const updateDetailsPath = buildBusinessUpdateIntentPath(business.slug);
  const reportMistakePath = buildBusinessReportIntentPath(business.slug);
  const compactDescription = getCompactDescription(business.description);
  const hasLongDescription =
    compactDescription.trim() !== business.description.trim();
  const lastUpdatedLabel = formatLastReviewedDate(
    business.last_reviewed_at ?? business.updated_at
  );

  // Step 1.15: navigation deep links built from address/neighborhood + city.
  // Both URLs return null when the business has no usable location, in which
  // case the buttons stay hidden. `precision` lets us flag area-only routing.
  const wazeUrl = buildWazeUrl(business);
  const googleMapsUrl = buildGoogleMapsUrl(business);
  const locationPrecision =
    buildBusinessLocationQuery(business)?.precision ?? null;

  return (
    <article className="by-fade-up relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_34px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(79,111,232,0.5)] hover:shadow-[0_24px_60px_rgba(79,111,232,0.18)]">
      {/* Category-colored gradient stripe across the top edge. */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px] ${accent.gradientStripe}`}
      />

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-bold shadow-sm ${accent.avatarBg} ${accent.avatarText}`}
          >
            {initial}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-[rgba(79,111,232,0.12)] px-2.5 py-0.5 text-xs font-medium text-[#4F6FE8]">
                {business.category}
              </span>
              {business.is_founder_business ? (
                <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-2.5 py-0.5 text-xs font-semibold text-[#FBBF24]">
                  מצטרף ראשון
                </span>
              ) : null}
              <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-2.5 py-0.5 text-xs font-semibold text-[#2DD4BF]">
                נבדק ידנית
              </span>
            </div>
            <Link
              href={detailPath}
              className="block break-words text-lg font-semibold text-[#EEF0FF] transition hover:text-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
            >
              {business.name}
            </Link>
          </div>
        </div>

        <p className="whitespace-pre-line text-sm leading-6 text-[#9DA3C8]">
          {compactDescription}
        </p>
        {hasLongDescription ? (
          <Link
            href={detailPath}
            className="-mt-1 inline-flex text-xs font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            קראו את הפרטים המלאים
          </Link>
        ) : null}

        {location.length > 0 || hours.length > 0 ? (
          <dl className="space-y-1.5 text-sm text-[#9DA3C8]">
            {location.length > 0 ? (
              <div className="flex items-start gap-2">
                <dt className="shrink-0 font-medium text-[#EEF0FF]">אזור:</dt>
                <dd>{location}</dd>
              </div>
            ) : null}
            {hours.length > 0 ? (
              <div className="flex items-start gap-2">
                <dt className="shrink-0 font-medium text-[#EEF0FF]">שעות:</dt>
                <dd className="whitespace-pre-line">{hours}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
        {hours.length > 0 ? (
          <p className="text-xs leading-5 text-[#5B6080]">
            יש לוודא זמינות מול העסק לפני הגעה.
          </p>
        ) : null}

        {benefit.length > 0 ? (
          <p className="rounded-xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-3 py-2 text-xs leading-6 text-[#FBBF24]">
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
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2 text-sm font-medium">
            {whatsapp.length > 0 ? (
              <a
                href={buildWhatsappLink(whatsapp, business.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3 py-2 text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>וואטסאפ</span>
              </a>
            ) : null}
            {phone.length > 0 ? (
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-3 py-2 text-[#EEF0FF] shadow-sm transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <span aria-hidden="true">📞</span>
                <span>חיוג</span>
              </a>
            ) : null}
            {wazeUrl !== null ? (
              <a
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.08)] px-3 py-2 text-[#2DD4BF] shadow-sm transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <span aria-hidden="true">🧭</span>
                <span>וויז</span>
              </a>
            ) : null}
            {googleMapsUrl !== null ? (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-3 py-2 text-[#EEF0FF] shadow-sm transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <span aria-hidden="true">🗺️</span>
                <span>גוגל מפות</span>
              </a>
            ) : null}
            {website.length > 0 ? (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-[#9DA3C8] transition hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <span aria-hidden="true">🌐</span>
                <span>אתר</span>
              </a>
            ) : null}
            {social.length > 0 ? (
              <a
                href={social}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-[#9DA3C8] transition hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
              >
                <span aria-hidden="true">◎</span>
                <span>רשת חברתית</span>
              </a>
            ) : null}
          </div>
          {locationPrecision === "neighborhood" ? (
            <p className="text-[11px] text-[#5B6080]">ניווט לפי אזור</p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(99,108,200,0.18)] pt-3 text-[11px] text-[#5B6080]">
        <span>{lastUpdatedLabel}</span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={detailPath}
            className="font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            כרטיס העסק
          </Link>
          <WhatsAppShareButton
            businessName={business.name}
            slug={business.slug}
            className="font-medium text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          />
          <Link
            href={reportMistakePath}
            className="font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            מצאתם טעות?
          </Link>
          <Link
            href={updateDetailsPath}
            className="font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            בעלי העסק? עדכנו פרטים
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Build a wa.me link from a free-text phone field. Strips everything that's
 * not a digit. Israeli local numbers (starting with 0) get the country code
 * prepended so the deep link works cross-platform.
 */
function buildWhatsappLink(rawWhatsapp: string, businessName: string): string {
  return buildBusinessWhatsappContactUrl(rawWhatsapp, businessName);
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

function getCompactDescription(description: string): string {
  const normalized = description.trim();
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
