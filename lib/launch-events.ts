import { getBrowserSupabaseClient } from "@/lib/supabase-browser";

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
  | "share_native_click"
  | "share_cta_click"
  | "copy_business_link_click"
  | "copy_business_text_click"
  | "update_business_click"
  | "report_mistake_click"
  | "send_to_business_owner_click"
  | "invite_business_click"
  | "zero_search_invite_click";

export type LaunchEventInput = {
  eventName: LaunchEventName;
  businessId?: string | null;
  businessSlug?: string | null;
  category?: string | null;
  metadata?: Record<string, string | number | boolean | null>;
};

export function trackLaunchEvent(input: LaunchEventInput): void {
  const supabase = getBrowserSupabaseClient();
  if (!supabase) {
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
