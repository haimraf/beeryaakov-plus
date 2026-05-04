import { createClient } from "@supabase/supabase-js";

export type LaunchEventName =
  | "business_card_view"
  | "business_detail_view"
  | "whatsapp_click"
  | "phone_click"
  | "waze_click"
  | "google_maps_click"
  | "website_click"
  | "social_click"
  | "share_business_click"
  | "update_business_click"
  | "report_mistake_click"
  | "send_to_business_owner_click";

export type LaunchEventInput = {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  category?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
};

export function trackLaunchEvent(input: LaunchEventInput): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return;
  }

  const ref =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("ref");

  const payload = {
    event_name: input.eventName,
    business_id: input.businessId ?? null,
    business_slug: input.businessSlug ?? null,
    category: input.category ?? null,
    source: "public_site",
    ref,
    metadata: {
      event_version: "v1",
      ...(input.metadata ?? {}),
    },
  };

  const send = async () => {
    try {
      const supabase = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.from("launch_events").insert([payload]);
      if (error && process.env.NODE_ENV === "development") {
        console.warn("Launch event was not saved:", error.message);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Launch event failed:", error);
      }
    }
  };

  void send();
}
