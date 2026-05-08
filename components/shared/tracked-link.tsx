"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

import {
  trackLaunchEvent,
  type LaunchEventName,
} from "@/lib/launch-events";
import {
  trackFunnelEvent,
  type FunnelEventName,
  type FunnelEventSource,
} from "@/lib/funnel-events";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  businessName?: string | null;
  category?: string | null;
  source?: FunnelEventSource | null;
  children: ReactNode;
};

const LAUNCH_TO_FUNNEL: Partial<Record<LaunchEventName, FunnelEventName>> = {
  whatsapp_click: "whatsapp_click",
  phone_click: "phone_click",
  waze_click: "waze_click",
  zero_search_invite_click: "zero_search_invite_click",
};

export default function TrackedLink({
  eventName,
  businessId,
  businessSlug,
  businessName,
  category,
  source,
  onClick,
  children,
  ...props
}: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackLaunchEvent({
          eventName,
          businessId,
          businessSlug,
          category,
        });
        const funnelEventName = LAUNCH_TO_FUNNEL[eventName];
        if (funnelEventName) {
          trackFunnelEvent(funnelEventName, {
            business_slug: businessSlug,
            business_name: businessName,
            category,
            source,
          });
        }
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
