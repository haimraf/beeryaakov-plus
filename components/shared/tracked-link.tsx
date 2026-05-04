"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

import {
  trackLaunchEvent,
  type LaunchEventName,
} from "@/lib/launch-events";

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  category?: string | null;
  children: ReactNode;
};

export default function TrackedLink({
  eventName,
  businessId,
  businessSlug,
  category,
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
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
