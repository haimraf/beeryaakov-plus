"use client";

import { useEffect, useRef } from "react";

import {
  trackLaunchEvent,
  type LaunchEventName,
} from "@/lib/launch-events";

type LaunchEventOnViewProps = {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  category?: string | null;
};

export default function LaunchEventOnView({
  eventName,
  businessId,
  businessSlug,
  category,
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
  }, [businessId, businessSlug, category, eventName]);

  return null;
}
