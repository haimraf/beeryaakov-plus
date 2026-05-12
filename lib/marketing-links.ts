export type MarketingUtmParams = Readonly<{
  utm_source: "facebook" | "whatsapp";
  utm_medium:
    | "paid"
    | "organic"
    | "personal"
    | "owner_invite"
    | "business_share"
    | "direct_outreach";
  utm_campaign: string;
  utm_content?: string;
}>;

function createMarketingUtmParams(
  utm_source: MarketingUtmParams["utm_source"],
  utm_medium: MarketingUtmParams["utm_medium"],
  utm_campaign: string,
  utm_content?: string
): MarketingUtmParams {
  return utm_content
    ? { utm_source, utm_medium, utm_campaign, utm_content }
    : { utm_source, utm_medium, utm_campaign };
}

export const MARKETING_LINK_PRESETS = {
  facebookPaid: (utm_campaign: string, utm_content?: string) =>
    createMarketingUtmParams("facebook", "paid", utm_campaign, utm_content),
  facebookOrganic: (utm_campaign = "page_post", utm_content?: string) =>
    createMarketingUtmParams(
      "facebook",
      "organic",
      utm_campaign,
      utm_content
    ),
  haimPersonalProfile: (
    utm_campaign = "haim_profile",
    utm_content?: string
  ) =>
    createMarketingUtmParams(
      "facebook",
      "personal",
      utm_campaign,
      utm_content
    ),
  whatsappOwnerInvite: (utm_content?: string) =>
    createMarketingUtmParams(
      "whatsapp",
      "owner_invite",
      "free_listing",
      utm_content
    ),
  whatsappBusinessCardShare: (utm_content?: string) =>
    createMarketingUtmParams(
      "whatsapp",
      "business_share",
      "business_card",
      utm_content
    ),
  directOwnerOutreach: (utm_content?: string) =>
    createMarketingUtmParams(
      "whatsapp",
      "direct_outreach",
      "owner_recruitment",
      utm_content
    ),
} as const;

export function appendMarketingUtmParams(
  targetUrl: string | URL,
  utmParams: MarketingUtmParams
): string {
  const url =
    targetUrl instanceof URL
      ? new URL(targetUrl.toString())
      : new URL(targetUrl);

  url.searchParams.set("utm_source", utmParams.utm_source);
  url.searchParams.set("utm_medium", utmParams.utm_medium);
  url.searchParams.set("utm_campaign", utmParams.utm_campaign);

  if (utmParams.utm_content) {
    url.searchParams.set("utm_content", utmParams.utm_content);
  }

  return url.toString();
}
