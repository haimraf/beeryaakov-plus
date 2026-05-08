"use client";

import { buildBusinessShareUrl } from "@/lib/share-links";
import { trackLaunchEvent } from "@/lib/launch-events";
import {
  trackFunnelEvent,
  type FunnelEventSource,
} from "@/lib/funnel-events";

type WhatsAppShareButtonProps = {
  businessName: string;
  slug: string;
  businessId?: string | null;
  category?: string | null;
  source?: FunnelEventSource | null;
  className?: string;
  label?: string;
};

export default function WhatsAppShareButton({
  businessName,
  slug,
  businessId,
  category,
  source,
  className,
  label = "שתפו עסק",
}: WhatsAppShareButtonProps) {
  return (
    <a
      href={buildBusinessShareUrl(businessName, slug)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        trackLaunchEvent({
          eventName: "share_cta_click",
          businessId,
          businessSlug: slug,
          category,
        });
        trackLaunchEvent({
          eventName: "share_business_click",
          businessId,
          businessSlug: slug,
          category,
        });
        trackFunnelEvent("share_whatsapp_click", {
          business_slug: slug,
          business_name: businessName,
          category,
          source,
        });
      }}
      className={
        className ??
        "inline-flex items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
      }
    >
      {label}
    </a>
  );
}
