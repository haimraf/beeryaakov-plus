import { trackGAEvent, trackMetaEvent } from "@/lib/analytics";

export type FunnelEventName =
  | "quick_search_click"
  | "business_card_click"
  | "business_detail_view"
  | "whatsapp_click"
  | "phone_click"
  | "waze_click"
  | "share_whatsapp_click"
  | "copy_business_link"
  | "copy_group_text"
  | "submit_business_click"
  | "zero_search_invite_click";

export type FunnelEventSource =
  | "homepage"
  | "businesses_index"
  | "category_page"
  | "business_detail"
  | "zero_search";

export type FunnelEventParams = {
  business_slug?: string | null;
  business_name?: string | null;
  category?: string | null;
  source?: FunnelEventSource | null;
  query?: string | null;
};

const META_STANDARD_EVENT: Partial<Record<FunnelEventName, string>> = {
  whatsapp_click: "Contact",
  phone_click: "Contact",
  business_detail_view: "ViewContent",
  business_card_click: "ViewContent",
  quick_search_click: "Search",
};

export function trackFunnelEvent(
  eventName: FunnelEventName,
  params: FunnelEventParams = {}
): void {
  const cleanedParams = stripEmpty(params);
  trackGAEvent(eventName, cleanedParams);

  const metaStandardName = META_STANDARD_EVENT[eventName];
  if (metaStandardName) {
    trackMetaEvent(metaStandardName, buildMetaParams(eventName, cleanedParams));
  }
}

function stripEmpty(params: FunnelEventParams): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value.trim().length > 0) {
      out[key] = value;
    }
  }
  return out;
}

function buildMetaParams(
  eventName: FunnelEventName,
  params: Record<string, string>
): Record<string, string> {
  const out: Record<string, string> = {};
  if (params.category) out.content_category = params.category;
  if (params.business_name) out.content_name = params.business_name;
  if (params.business_slug) out.content_ids = params.business_slug;
  if (eventName === "quick_search_click" && params.query) {
    out.search_string = params.query;
  }
  return out;
}
