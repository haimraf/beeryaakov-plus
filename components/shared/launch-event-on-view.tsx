"use client";

import { useEffect, useRef } from "react";

import {
  trackLaunchEvent,
  type LaunchEventName,
} from "@/lib/launch-events";
import {
  trackFunnelEvent,
  type FunnelEventSource,
} from "@/lib/funnel-events";

type LaunchEventOnViewProps = {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  businessName?: string | null;
  category?: string | null;
  source?: FunnelEventSource | null;
};

export default function LaunchEventOnView({
  eventName,
  businessId,
  businessSlug,
  businessName,
  category,
  source,
}: LaunchEventOnViewProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) {
      return;
    }
    sentRef.current = true;
    trackLaunchEvent({
      eventName,
      businessId,
      businessSlug,
      category,
    });
    if (eventName === "business_detail_view") {
      trackFunnelEvent("business_detail_view", {
        business_slug: businessSlug,
        business_name: businessName,
        category,
        source,
      });
    }
  }, [businessId, businessName, businessSlug, category, eventName, source]);

  return null;
}
