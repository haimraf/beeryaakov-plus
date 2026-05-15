"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  buildBusinessShareUrl,
  buildBusinessUrl,
} from "@/lib/share-links";
import { trackLaunchEvent } from "@/lib/launch-events";
import {
  trackFunnelEvent,
  type FunnelEventName,
  type FunnelEventSource,
} from "@/lib/funnel-events";

type BusinessShareKitProps = {
  businessName: string;
  slug: string;
  businessId?: string | null;
  category?: string | null;
  source?: FunnelEventSource | null;
};

type Feedback = "shared" | "link" | "text";

type ShareKitEvent =
  | "share_native_click"
  | "copy_business_link_click"
  | "copy_business_text_click";

const SHARE_KIT_FUNNEL_EVENT: Partial<
  Record<ShareKitEvent | "share_business_click", FunnelEventName>
> = {
  share_business_click: "share_whatsapp_click",
  copy_business_link_click: "copy_business_link",
  copy_business_text_click: "copy_group_text",
};

export default function BusinessShareKit({
  businessName,
  slug,
  businessId,
  category,
  source,
}: BusinessShareKitProps) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const businessUrl = buildBusinessUrl(slug);
  const whatsappShareUrl = buildBusinessShareUrl(businessName, slug);
  const shareTitle = `${businessName} | BY+ באר יעקב פלוס`;
  const shareText = `כרטיס BY+ של ${businessName} — פרטי קשר, ניווט ושיתוף במקום אחד.`;
  const groupText = `מחפשים את ${businessName} בבאר יעקב?\nמצאתי כרטיס מסודר ב־BY+ עם פרטי קשר, ניווט ושיתוף:\n${businessUrl}`;

  const flash = useCallback((next: Feedback) => {
    setFeedback(next);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setFeedback(null), 2200);
  }, []);

  const track = useCallback(
    (eventName: ShareKitEvent | "share_business_click") => {
      trackLaunchEvent({
        eventName: "share_cta_click",
        businessId,
        businessSlug: slug,
        category,
      });
      trackLaunchEvent({
        eventName,
        businessId,
        businessSlug: slug,
        category,
      });

      const funnelEventName = SHARE_KIT_FUNNEL_EVENT[eventName];
      if (funnelEventName) {
        trackFunnelEvent(funnelEventName, {
          business_slug: slug,
          business_name: businessName,
          category,
          source,
        });
      }
    },
    [businessId, businessName, category, slug, source]
  );

  const trackShareRollup = useCallback(
    (fromEventName: ShareKitEvent) => {
      trackLaunchEvent({
        eventName: "share_business_click",
        businessId,
        businessSlug: slug,
        category,
        metadata: {
          rollup_from: fromEventName,
        },
      });
    },
    [businessId, category, slug]
  );

  const writeToClipboard = useCallback(
    async (value: string): Promise<boolean> => {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        try {
          await navigator.clipboard.writeText(value);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    },
    []
  );

  const handleNativeShare = useCallback(async () => {
    track("share_native_click");
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: businessUrl,
        });
        trackShareRollup("share_native_click");

        flash("shared");
        return;
      } catch (error) {
        const isAbort =
          error instanceof DOMException && error.name === "AbortError";
        if (isAbort) {
          return;
        }
      }
    }
    const ok = await writeToClipboard(businessUrl);
    if (ok) {
      trackShareRollup("share_native_click");
      flash("link");
    }
  }, [
    businessUrl,
    flash,
    shareText,
    shareTitle,
    track,
    trackShareRollup,
    writeToClipboard,
  ]);

  const handleCopyLink = useCallback(async () => {
    track("copy_business_link_click");
    const ok = await writeToClipboard(businessUrl);
    if (ok) {
      trackShareRollup("copy_business_link_click");
      flash("link");
    }
  }, [businessUrl, flash, track, trackShareRollup, writeToClipboard]);

  const handleCopyText = useCallback(async () => {
    track("copy_business_text_click");
    const ok = await writeToClipboard(groupText);
    if (ok) {
      trackShareRollup("copy_business_text_click");
      flash("text");
    }
  }, [flash, groupText, track, trackShareRollup, writeToClipboard]);

  const handleWhatsApp = useCallback(() => {
    track("share_business_click");
  }, [track]);

  const liveMessage =
    feedback === "shared"
      ? "הכרטיס נשלח"
      : feedback === "link"
        ? "הקישור הועתק"
        : feedback === "text"
          ? "הטקסט הועתק"
          : "";

  return (
    <div className="mt-5 rounded-2xl border border-[rgba(126,139,230,0.22)] bg-[#080C18]/72 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="text-base font-black leading-tight text-white">
        שתפו את הכרטיס בקבוצת וואטסאפ
      </h3>
      <p className="mt-1.5 text-sm leading-7 text-[#C8D0F2]">
        שלחו את הכרטיס למי שמחפש את העסק הזה — קישור, טקסט מוכן לקבוצה או שיתוף מהטלפון.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] px-3.5 py-2.5 text-sm font-black text-[#A5F0E1] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-[rgba(45,212,191,0.7)] hover:bg-[rgba(45,212,191,0.2)] hover:text-[#D7FFF8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
        >
          <ShareKitIcon name="native" />
          <span>{feedback === "link" ? "הקישור הועתק" : "שיתוף מהיר"}</span>
        </button>

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsApp}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(37,211,102,0.38)] bg-[rgba(37,211,102,0.12)] px-3.5 py-2.5 text-sm font-black text-[#7CFFB2] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:border-[rgba(37,211,102,0.66)] hover:bg-[rgba(37,211,102,0.2)] hover:text-[#B9FFD4] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
        >
          <ShareKitIcon name="whatsapp" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(175,192,255,0.28)] bg-[#151A32] px-3.5 py-2.5 text-sm font-bold text-[#EEF0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition hover:border-[rgba(175,192,255,0.52)] hover:bg-[#1C2442] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
        >
          <ShareKitIcon name="link" />
          <span>{feedback === "link" ? "הקישור הועתק" : "העתקת קישור"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyText}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(175,192,255,0.28)] bg-[#151A32] px-3.5 py-2.5 text-sm font-bold text-[#EEF0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition hover:border-[rgba(175,192,255,0.52)] hover:bg-[#1C2442] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18]"
        >
          <ShareKitIcon name="text" />
          <span>{feedback === "text" ? "הטקסט הועתק" : "העתקת טקסט לקבוצה"}</span>
        </button>
      </div>

      <p
        aria-live="polite"
        className="sr-only"
      >
        {liveMessage}
      </p>
    </div>
  );
}

type IconName = "native" | "link" | "text" | "whatsapp";

function ShareKitIcon({ name }: { name: IconName }) {
  const props = {
    "aria-hidden": true,
    className: "h-4 w-4",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
    viewBox: "0 0 24 24",
  };

  if (name === "native") {
    return (
      <svg {...props}>
        <path d="M12 3v12" />
        <path d="m7 8 5-5 5 5" />
        <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
      </svg>
    );
  }

  if (name === "link") {
    return (
      <svg {...props}>
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
        <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </svg>
    );
  }

  if (name === "text") {
    return (
      <svg {...props}>
        <path d="M4 6h16" />
        <path d="M4 12h12" />
        <path d="M4 18h8" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M6.8 19.2 3.8 20l.8-2.9a8 8 0 1 1 2.2 2.1Z" />
      <path d="M8.8 8.6c.2-.5.4-.6.7-.6h.6c.2 0 .4.1.5.4l.7 1.7c.1.3.1.5-.1.7l-.4.5c.7 1.2 1.6 2.1 2.9 2.7l.5-.5c.2-.2.5-.3.8-.1l1.6.7c.3.1.4.3.4.6v.6c0 .4-.2.6-.6.8-.7.3-2 .4-3.7-.4-2-.9-3.6-2.5-4.5-4.5-.7-1.6-.5-2.8-.2-3.6Z" />
    </svg>
  );
}
