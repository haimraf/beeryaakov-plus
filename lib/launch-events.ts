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

type LaunchEventPayload = {
  event_name: LaunchEventName;
  business_id: string | null;
  business_slug: string | null;
  category: string | null;
  source: "public_site";
  ref: string | null;
  metadata: Record<string, string | number | boolean | null>;
};

export function trackLaunchEvent(input: LaunchEventInput): void {
  const ref =
    typeof window === "undefined"
      ? null
      : new URLSearchParams(window.location.search).get("ref");

  const payload: LaunchEventPayload = {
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
    if (await sendLaunchEventWithKeepalive(payload)) {
      return;
    }

    const supabase = getBrowserSupabaseClient();
    if (!supabase) {
      return;
    }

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

function cleanSupabaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/);
  const candidate = match?.[0] ?? raw.trim();
  return candidate.length > 0 ? candidate : null;
}

async function sendLaunchEventWithKeepalive(
  payload: LaunchEventPayload
): Promise<boolean> {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return false;
  }

  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return false;
  }

  try {
    const response = await fetch(`${url}/rest/v1/launch_events`, {
      method: "POST",
      keepalive: true,
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok && process.env.NODE_ENV === "development") {
      console.warn("Launch event keepalive insert was not saved:", response.status);
    }
    return response.ok;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("Launch event keepalive insert failed:", error);
    }
    return false;
  }
}
