"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import {
  trackFunnelEvent,
  type FunnelEventSource,
} from "@/lib/funnel-events";

type LinkProps = ComponentProps<typeof Link>;

type BusinessCardClickTrackerProps = LinkProps & {
  businessSlug: string;
  businessName: string;
  category?: string | null;
  source?: FunnelEventSource | null;
  children: ReactNode;
};

export default function BusinessCardClickTracker({
  businessSlug,
  businessName,
  category,
  source,
  onClick,
  children,
  ...linkProps
}: BusinessCardClickTrackerProps) {
  return (
    <Link
      {...linkProps}
      onClick={(event) => {
        trackFunnelEvent("business_card_click", {
          business_slug: businessSlug,
          business_name: businessName,
          category,
          source,
        });
        onClick?.(event);
      }}
    >
      {children}
    </Link>
  );
}
