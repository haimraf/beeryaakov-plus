"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { trackFunnelEvent } from "@/lib/funnel-events";

type Props = Omit<ComponentProps<typeof Link>, "onClick"> & {
  children: ReactNode;
  ctaLocation: "hero" | "process" | "example" | "final";
};

export default function ForBusinessesCta({
  children,
  ctaLocation,
  ...props
}: Props) {
  return (
    <Link
      {...props}
      onClick={() =>
        trackFunnelEvent("submit_business_click", {
          source: "homepage",
          query: `for-businesses:${ctaLocation}`,
        })
      }
    >
      {children}
    </Link>
  );
}
