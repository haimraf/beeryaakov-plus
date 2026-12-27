"use client";

import { useSyncExternalStore, useState } from "react";
import { quoteBusinessName } from "@/lib/business-name";
import { subscribeToConsent, hasConsentDecision } from "@/lib/consent";
import { trackLaunchEvent } from "@/lib/launch-events";
import { getBusinessExternalLinkMeta } from "@/lib/business-external-link";
import { getBusinessExternalLinkTheme } from "@/lib/business-external-link-theme";
import TrackedLink from "./tracked-link";

type StickyMobileActionBarProps = {
  businessId: string;
  businessSlug: string;
  businessName: string;
  category: string;
  whatsapp?: string;
  phone?: string;
  navigateUrl?: string | null;
  navigateEventName: "waze_click" | "google_maps_click";
  whatsappUrl?: string;
  orderingUrl?: string;
};

function getSnapshot(): boolean {
  return hasConsentDecision();
}

function getServerSnapshot(): boolean {
  return false;
}

export default function StickyMobileActionBar({
  businessId,
  businessSlug,
  businessName,
  category,
  whatsapp,
  phone,
  navigateUrl,
  navigateEventName,
  whatsappUrl,
  orderingUrl,
}: StickyMobileActionBarProps) {
  const isConsentDecided = useSyncExternalStore(
    subscribeToConsent,
    getSnapshot,
    getServerSnapshot
  );

  const [copied, setCopied] = useState(false);
  const orderLinkMeta = getBusinessExternalLinkMeta(orderingUrl ?? "");
  const orderLinkTheme = getBusinessExternalLinkTheme(orderingUrl ?? "", orderLinkMeta);

  if (!isConsentDecided) {
    return null;
  }

  const handleShare = async () => {
    trackLaunchEvent({
      eventName: "share_cta_click",
      businessId,
      businessSlug,
      category,
    });
    trackLaunchEvent({
      eventName: "share_business_click",
      businessId,
      businessSlug,
      category,
    });

    if (navigator.share) {
      try {
        await navigator.share({
          title: businessName,
          text: `${quoteBusinessName(businessName)} | כרטיס העסק ב־BY+`,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback if rejected/failed
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard copy failed
    }
  };

  const showWhatsapp = !!whatsapp && !!whatsappUrl && !orderingUrl;
  const showLargePhone = !showWhatsapp && !orderingUrl && !!phone;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-[#E8DDD0] bg-[#FFFEFA]/95 p-4 shadow-[0_-8px_30px_rgba(20,35,30,0.06)] backdrop-blur-lg pb-safe md:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-2">
        {phone && !showLargePhone && (
          <TrackedLink
            href={`tel:${phone}`}
            eventName="phone_click"
            businessId={businessId}
            businessSlug={businessSlug}
            category={category}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8DDD0] bg-[#FFFBF2] text-[#4F5F58] hover:bg-[#FFFBF2]/80 hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
            title="חיוג לעסק"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M22 16.9v2.2a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.3 19.3 0 0 1-6-6A19.8 19.8 0 0 1 2.1 3.4 2 2 0 0 1 4.1 1.2h2.2a2 2 0 0 1 2 1.7l.4 2.7a2 2 0 0 1-.6 1.8L7.2 8.3a16 16 0 0 0 6.5 6.5l.9-.9a2 2 0 0 1 1.8-.6l2.7.4a2 2 0 0 1 1.7 2Z" />
            </svg>
          </TrackedLink>
        )}

        {navigateUrl && (
          <TrackedLink
            href={navigateUrl}
            eventName={navigateEventName}
            businessId={businessId}
            businessSlug={businessSlug}
            category={category}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8DDD0] bg-[#FFFBF2] text-[#4F5F58] hover:bg-[#FFFBF2]/80 hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
            title="ניווט לעסק"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="m3 11 18-8-8 18-2-8-8-2Z" />
              <path d="m13 11 8-8" />
            </svg>
          </TrackedLink>
        )}

        <button
          type="button"
          onClick={handleShare}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8DDD0] bg-[#FFFBF2] text-[#4F5F58] hover:bg-[#FFFBF2]/80 hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          title="שיתוף"
        >
          {copied ? (
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 rounded bg-[#14231E] px-2 py-1 text-xs text-white shadow-sm whitespace-nowrap">
              הועתק!
            </span>
          ) : null}
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.6 10.5 6.8-4" />
            <path d="m8.6 13.5 6.8 4" />
          </svg>
        </button>

        {orderingUrl && (
          <TrackedLink
            href={orderingUrl}
            eventName="website_click"
            businessId={businessId}
            businessSlug={businessSlug}
            category={category}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl font-bold transition focus:outline-none focus:ring-2 focus:ring-[#0F8F83] ${orderLinkTheme.primaryButtonClassName}`}
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M6 8.5h12l-1 11H7L6 8.5Z" />
              <path d="M9 8.5a3 3 0 0 1 6 0" />
            </svg>
            <span>{orderLinkMeta.label}</span>
          </TrackedLink>
        )}
        {showWhatsapp && (
          <TrackedLink
            href={whatsappUrl}
            eventName="whatsapp_click"
            businessId={businessId}
            businessSlug={businessSlug}
            category={category}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 h-11 items-center justify-center gap-2 rounded-xl bg-[#0F8F83] text-white font-bold hover:bg-[#0D7A70] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] shadow-[0_4px_12px_rgba(15,143,131,0.15)] transition"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M6.8 19.2 3.8 20l.8-2.9a8 8 0 1 1 2.2 2.1Z" />
              <path d="M8.8 8.6c.2-.5.4-.6.7-.6h.6c.2 0 .4.1.5.4l.7 1.7c.1.3.1.5-.1.7l-.4.5c.7 1.2 1.6 2.1 2.9 2.7l.5-.5c.2-.2.5-.3.8-.1l1.6.7c.3.1.4.3.4.6v.6c0 .4-.2.6-.6.8-.7.3-2 .4-3.7-.4-2-.9-3.6-2.5-4.5-4.5-.7-1.6-.5-2.8-.2-3.6Z" />
            </svg>
            <span>שלחו הודעה (וואטסאפ)</span>
          </TrackedLink>
        )}

        {showLargePhone && (
          <TrackedLink
            href={`tel:${phone}`}
            eventName="phone_click"
            businessId={businessId}
            businessSlug={businessSlug}
            category={category}
            className="flex flex-1 h-11 items-center justify-center gap-2 rounded-xl bg-[#0F8F83] text-white font-bold hover:bg-[#0D7A70] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] shadow-[0_4px_12px_rgba(15,143,131,0.15)] transition"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M22 16.9v2.2a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.3 19.3 0 0 1-6-6A19.8 19.8 0 0 1 2.1 3.4 2 2 0 0 1 4.1 1.2h2.2a2 2 0 0 1 2 1.7l.4 2.7a2 2 0 0 1-.6 1.8L7.2 8.3a16 16 0 0 0 6.5 6.5l.9-.9a2 2 0 0 1 1.8-.6l2.7.4a2 2 0 0 1 1.7 2Z" />
            </svg>
            <span>התקשרו לעסק</span>
          </TrackedLink>
        )}
      </div>
    </div>
  );
}
