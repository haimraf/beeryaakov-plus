"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { trackFunnelEvent } from "@/lib/funnel-events";
import { trackLaunchEvent } from "@/lib/launch-events";

type LinkProps = Omit<ComponentProps<typeof Link>, "onClick"> & {
  children: ReactNode;
};

type AnchorProps = Omit<ComponentProps<"a">, "onClick"> & {
  children: ReactNode;
};

export function HomeSubmitBusinessLink({ children, ...props }: LinkProps) {
  return (
    <Link
      {...props}
      onClick={() =>
        trackFunnelEvent("submit_business_click", {
          source: "homepage",
        })
      }
    >
      {children}
    </Link>
  );
}

export function HomeBusinessOwnerInviteLink({
  children,
  ...props
}: AnchorProps) {
  return (
    <a
      {...props}
      onClick={() => {
        trackLaunchEvent({ eventName: "invite_business_click" });
        trackLaunchEvent({ eventName: "send_to_business_owner_click" });
      }}
    >
      {children}
    </a>
  );
}
