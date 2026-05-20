import Link from "next/link";

import PublicIcon from "@/components/shared/public-icon";
import {
  getBusinessInitial,
  getCategoryAccent,
  type BusinessRow,
} from "@/lib/businesses";
import {
  getPublicServiceAreaBadgeText,
} from "@/lib/service-area";
import { buildBusinessPath } from "@/lib/share-links";

type Props = {
  business: BusinessRow;
  trustLabel: string;
};

/**
 * Lightweight, link-only preview of a real published business shown on
 * /for-businesses. We intentionally don't render the full action grid
 * (WhatsApp/phone/Waze) so visitors stay focused on the product proof
 * narrative — clicking the card opens the full business page where every
 * action is wired up with proper tracking.
 */
export default function BusinessExamplePreview({ business, trustLabel }: Props) {
  const accent = getCategoryAccent(business.category);
  const initial = getBusinessInitial(business.name);
  const detailPath = buildBusinessPath(business.slug);
  const serviceAreaBadge = getPublicServiceAreaBadgeText(business);
  const description = getCompactDescription(business.description);

  return (
    <Link
      href={detailPath}
      className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-[1.5rem] border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_16px_38px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
    >
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] opacity-70 ${accent.gradientStripe}`}
      />

      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${accent.avatarBg} ${accent.avatarText}`}
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-medium text-[#0F766E]">
              <PublicIcon name="tags" className="h-3 w-3" />
              {business.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-semibold text-[#0F766E]">
              <PublicIcon name="shield-check" className="h-3 w-3" />
              {trustLabel}
            </span>
          </div>
          <p className="break-words text-lg font-black leading-tight text-[#14231E] transition group-hover:text-[#0F766E]">
            {business.name}
          </p>
        </div>
      </div>

      {description.length > 0 ? (
        <p className="text-sm leading-6 text-[#5C6B64]">{description}</p>
      ) : null}

      {serviceAreaBadge ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
          <PublicIcon name="map-pin" className="h-3.5 w-3.5" />
          {serviceAreaBadge}
        </p>
      ) : null}

      <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#0F766E] transition group-hover:text-[#0B4F49]">
        צפייה בכרטיס המלא
        <PublicIcon name="external-link" className="h-3 w-3" />
      </span>
    </Link>
  );
}

function getCompactDescription(description: string): string {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= 140) {
    return normalized;
  }
  const slice = normalized.slice(0, 140);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}…`;
}
