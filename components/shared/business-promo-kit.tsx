"use client";

import { useEffect, useRef, useState } from "react";

import {
  buildBusinessOgImagePath,
  buildBusinessSocialAssetPath,
  buildBusinessSocialAssetUrl,
  buildBusinessUrl,
  buildWhatsappShareUrl,
  SITE_URL,
} from "@/lib/share-links";
import { trackLaunchEvent } from "@/lib/launch-events";

type BusinessPromoKitProps = {
  businessName: string;
  slug: string;
  category: string;
  businessId?: string | null;
  serviceAreaLabel?: string | null;
  badge?: string | null;
};

type PromoVariant =
  | "customer_message"
  | "group_post"
  | "whatsapp_status"
  | "square_post"
  | "story_status"
  | "image"
  | "image_link";

type Feedback = {
  variant: PromoVariant;
  kind: "text" | "link" | "shared";
};

const CUSTOMER_MESSAGE_TEMPLATE = (businessUrl: string) =>
  `לקוחות יקרים 💙  הכרטיס שלנו עלה ל־BY+ באר יעקב פלוס.
אפשר למצוא שם את כל הפרטים, דרכי יצירת קשר, ניווט ועדכונים:  ${businessUrl}
נשמח שתשמרו ותשתפו למי שמחפש אותנו 🙏`;

const GROUP_POST_TEMPLATE = (businessName: string, businessUrl: string) =>
  `מחפשים את ${businessName} בבאר יעקב?  הכרטיס שלנו מופיע עכשיו ב־BY+ — עם פרטי קשר, ניווט ועדכונים במקום אחד:
${businessUrl}
BY+ | תשובה מקומית ב־10 שניות`;

const STATUS_TEMPLATE = (businessUrl: string) =>
  `התחדשנו בכרטיס BY+ 💙  כל הפרטים שלנו במקום אחד:  ${businessUrl}`;

async function writeToClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export default function BusinessPromoKit({
  businessName,
  slug,
  category,
  businessId,
  serviceAreaLabel,
  badge,
}: BusinessPromoKitProps) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [cardImageFailed, setCardImageFailed] = useState(false);
  const [squareImageFailed, setSquareImageFailed] = useState(false);
  const [storyImageFailed, setStoryImageFailed] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const businessUrl = buildBusinessUrl(slug);
  const ogPath = buildBusinessOgImagePath({
    name: businessName,
    category,
    serviceAreaLabel,
    badge,
  });
  const ogImageUrl = ogPath ? `${SITE_URL}${ogPath}` : null;
  const squareAssetArgs = {
    format: "square" as const,
    name: businessName,
    category,
    serviceAreaLabel,
    badge,
    slug,
  };
  const storyAssetArgs = {
    format: "story" as const,
    name: businessName,
    category,
    serviceAreaLabel,
    badge,
    slug,
  };
  const squareAssetPath = buildBusinessSocialAssetPath(squareAssetArgs);
  const squareAssetUrl = buildBusinessSocialAssetUrl(squareAssetArgs);
  const storyAssetPath = buildBusinessSocialAssetPath(storyAssetArgs);
  const storyAssetUrl = buildBusinessSocialAssetUrl(storyAssetArgs);

  const customerMessage = CUSTOMER_MESSAGE_TEMPLATE(businessUrl);
  const groupPost = GROUP_POST_TEMPLATE(businessName, businessUrl);
  const statusMessage = STATUS_TEMPLATE(businessUrl);

  function flash(next: Feedback) {
    setFeedback(next);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setFeedback(null), 2200);
  }

  function track(
    eventName:
      | "copy_business_text_click"
      | "copy_business_link_click"
      | "share_business_click"
      | "share_native_click"
      | "share_cta_click",
    variant: PromoVariant,
    asset?: "square_post" | "story_status"
  ) {
    trackLaunchEvent({
      eventName,
      businessId,
      businessSlug: slug,
      category,
      metadata: { surface: "promo_kit", variant, ...(asset ? { asset } : {}) },
    });
  }

  async function copyText(variant: PromoVariant, value: string) {
    track("copy_business_text_click", variant);
    const ok = await writeToClipboard(value);
    if (ok) {
      flash({ variant, kind: "text" });
    }
  }

  async function copyBusinessLink() {
    track("copy_business_link_click", "image_link");
    const ok = await writeToClipboard(businessUrl);
    if (ok) {
      flash({ variant: "image_link", kind: "link" });
    }
  }

  async function copyAssetLink(
    variant: Extract<PromoVariant, "square_post" | "story_status">,
    value: string
  ) {
    track("copy_business_link_click", variant, variant);
    const ok = await writeToClipboard(value);
    if (ok) {
      flash({ variant, kind: "link" });
    }
  }

  async function handleNativeSharePost() {
    track("share_native_click", "group_post");
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: `${businessName} | BY+ באר יעקב פלוס`,
          text: groupPost,
          url: businessUrl,
        });
        flash({ variant: "group_post", kind: "shared" });
        return;
      } catch (error) {
        const isAbort =
          error instanceof DOMException && error.name === "AbortError";
        if (isAbort) {
          return;
        }
      }
    }
    const ok = await writeToClipboard(groupPost);
    if (ok) {
      flash({ variant: "group_post", kind: "text" });
    }
  }

  const customerWhatsappUrl = buildWhatsappShareUrl(customerMessage);

  const liveMessage =
    feedback === null
      ? ""
      : feedback.kind === "shared"
        ? "ההודעה נשלחה"
        : feedback.kind === "link"
          ? "הקישור הועתק"
          : "הטקסט הועתק";

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <PromoCard
          title="הודעה ללקוחות"
          description="שלחו ללקוחות קיימים שיש לכם כרטיס מסודר ב־BY+ עם כל הפרטים החשובים."
          text={customerMessage}
        >
          <PromoActionButton
            variant="copy"
            icon="copy"
            onClick={() => {
              void copyText("customer_message", customerMessage);
            }}
          >
            {feedback?.variant === "customer_message" &&
            feedback.kind === "text"
              ? "ההודעה הועתקה"
              : "העתקת הודעה"}
          </PromoActionButton>
          <PromoLinkButton
            variant="whatsapp"
            icon="whatsapp"
            href={customerWhatsappUrl}
            onClick={() => track("share_business_click", "customer_message")}
          >
            שליחה ב־WhatsApp
          </PromoLinkButton>
        </PromoCard>

        <PromoCard
          title="פוסט קצר לקבוצה / פייסבוק"
          description="טקסט מוכן לקבוצות מקומיות, סטוריז עסקיים ופוסט בעמוד שלכם."
          text={groupPost}
        >
          <PromoActionButton
            variant="copy"
            icon="copy"
            onClick={() => {
              void copyText("group_post", groupPost);
            }}
          >
            {feedback?.variant === "group_post" && feedback.kind === "text"
              ? "הפוסט הועתק"
              : "העתקת פוסט"}
          </PromoActionButton>
          <PromoActionButton
            variant="secondary"
            icon="native"
            onClick={() => {
              void handleNativeSharePost();
            }}
          >
            {feedback?.variant === "group_post" && feedback.kind === "shared"
              ? "ההודעה נשלחה"
              : "שיתוף מהיר"}
          </PromoActionButton>
        </PromoCard>

        <PromoCard
          title="סטטוס וואטסאפ"
          description="טקסט קצר במיוחד שמתאים לסטטוס וואטסאפ עסקי או אישי."
          text={statusMessage}
        >
          <PromoActionButton
            variant="copy"
            icon="copy"
            onClick={() => {
              void copyText("whatsapp_status", statusMessage);
            }}
          >
            {feedback?.variant === "whatsapp_status" && feedback.kind === "text"
              ? "הסטטוס הועתק"
              : "העתקת סטטוס"}
          </PromoActionButton>
          <PromoLinkButton
            variant="whatsapp"
            icon="whatsapp"
            href="https://wa.me/"
            onClick={() => track("share_business_click", "whatsapp_status")}
          >
            פתיחה ב־WhatsApp
          </PromoLinkButton>
        </PromoCard>
      </div>

      <section className="space-y-3 rounded-3xl border border-[rgba(45,212,191,0.22)] bg-[linear-gradient(145deg,rgba(45,212,191,0.08),rgba(11,16,32,0.78)_42%,rgba(79,111,232,0.08))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
            נכסי שיתוף
          </p>
          <h2 className="mt-2 text-xl font-black leading-tight text-white sm:text-2xl">
            נכסי פרסום מוכנים
          </h2>
          <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">
            תמונות מוכנות לפתיחה ושמירה - לפוסט, סטטוס או שיתוף עם לקוחות.
          </p>
        </header>
        <div className="grid gap-4 lg:grid-cols-2">
          <SocialAssetCard
            title="תמונת פוסט"
            badge="לפייסבוק / קבוצה"
            description="תמונה מרובעת שמתאימה לפוסט בעמוד העסק, קבוצה מקומית או שיתוף עם לקוחות."
            assetPath={squareAssetPath}
            assetUrl={squareAssetUrl}
            previewFailed={squareImageFailed}
            onPreviewLoad={() => setSquareImageFailed(false)}
            onPreviewError={() => setSquareImageFailed(true)}
            previewClassName="aspect-square"
            imageClassName="h-full w-full object-cover"
            width={1080}
            height={1080}
            alt={`תמונת פוסט עבור ${businessName} ב־BY+`}
            fallbackTitle="תמונת הפוסט מוכנה לפתיחה בכרטיסייה חדשה."
            fallbackBody="אם התצוגה המקדימה לא מופיעה כאן, אפשר עדיין לפתוח את התמונה או להעתיק את הקישור."
            openLabel="פתיחת תמונת פוסט"
            copyLabel={
              feedback?.variant === "square_post" && feedback.kind === "link"
                ? "קישור התמונה הועתק"
                : "העתקת קישור לתמונה"
            }
            onOpen={() => track("share_cta_click", "square_post", "square_post")}
            onCopy={(url) => {
              void copyAssetLink("square_post", url);
            }}
          />

          <SocialAssetCard
            title="תמונת סטטוס"
            badge="לוואטסאפ / סטורי"
            description="תמונה אנכית שמתאימה לסטטוס וואטסאפ או סטורי. פותחים, שומרים ומשתפים מהטלפון."
            assetPath={storyAssetPath}
            assetUrl={storyAssetUrl}
            previewFailed={storyImageFailed}
            onPreviewLoad={() => setStoryImageFailed(false)}
            onPreviewError={() => setStoryImageFailed(true)}
            previewClassName="mx-auto aspect-[9/16] max-h-[24rem] w-full max-w-[13.5rem]"
            imageClassName="h-full w-full object-cover"
            width={1080}
            height={1920}
            alt={`תמונת סטטוס עבור ${businessName} ב־BY+`}
            fallbackTitle="תמונת הסטטוס מוכנה לפתיחה בכרטיסייה חדשה."
            fallbackBody="אם התצוגה המקדימה לא מופיעה כאן, אפשר עדיין לפתוח את התמונה או להעתיק את הקישור."
            openLabel="פתיחת תמונת סטטוס"
            copyLabel={
              feedback?.variant === "story_status" && feedback.kind === "link"
                ? "קישור התמונה הועתק"
                : "העתקת קישור לתמונה"
            }
            onOpen={() =>
              track("share_cta_click", "story_status", "story_status")
            }
            onCopy={(url) => {
              void copyAssetLink("story_status", url);
            }}
          />
        </div>
      </section>

      <PromoCard
        title="תמונת כרטיס לשיתוף"
        badge="תצוגת קישור"
        description="תמונה רחבה שמלווה את כרטיס העסק כשמשתפים קישור. נכסי הפוסט והסטטוס למעלה מיועדים לשמירה ושיתוף כתמונה."
      >
        {ogPath && !cardImageFailed ? (
          <div className="overflow-hidden rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64">
            {/* The OG route returns a dynamically rendered 1200x630 image
                that does not benefit from next/image optimization. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ogPath}
              alt={`תמונת שיתוף עבור ${businessName} ב־BY+`}
              loading="lazy"
              className="block h-auto w-full"
              width={1200}
              height={630}
              onLoad={() => setCardImageFailed(false)}
              onError={() => setCardImageFailed(true)}
            />
          </div>
        ) : (
          <div
            role="status"
            className="rounded-2xl border border-dashed border-[rgba(126,139,230,0.32)] bg-[#0B1020]/64 p-4 text-sm leading-7 text-[#C8D0F2]"
          >
            <p className="font-bold text-white">
              תמונת הכרטיס מוכנה לפתיחה בכרטיסייה חדשה.
            </p>
            <p className="mt-1.5 text-[#9EA8D3]">
              אם התצוגה המקדימה לא מופיעה כאן, אפשר עדיין לפתוח את התמונה או
              להעתיק את קישור הכרטיס.
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ogImageUrl ? (
            <PromoLinkButton
              variant="secondary"
              icon="image"
              href={ogImageUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("share_cta_click", "image")}
            >
              פתיחת תמונת כרטיס
            </PromoLinkButton>
          ) : null}
          <PromoActionButton
            variant="copy"
            icon="link"
            onClick={() => {
              void copyBusinessLink();
            }}
          >
            {feedback?.variant === "image_link" && feedback.kind === "link"
              ? "הקישור הועתק"
              : "העתקת קישור לכרטיס"}
          </PromoActionButton>
        </div>
      </PromoCard>

      <p aria-live="polite" className="sr-only">
        {liveMessage}
      </p>
    </div>
  );
}

function PromoCard({
  title,
  badge,
  description,
  text,
  children,
}: {
  title: string;
  badge?: string;
  description: string;
  text?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-[rgba(126,139,230,0.22)] bg-[#0B1020]/72 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
      <header>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-base font-black leading-tight text-white sm:text-lg">
            {title}
          </h3>
          {badge ? (
            <span className="rounded-full border border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)] px-2.5 py-1 text-[11px] font-bold text-[#A5F0E1]">
              {badge}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm leading-7 text-[#C8D0F2]">{description}</p>
      </header>
      {text ? (
        <pre
          dir="rtl"
          className="whitespace-pre-wrap break-words rounded-2xl border border-[rgba(126,139,230,0.16)] bg-[#080C18]/72 p-3 text-right text-sm leading-7 text-[#DDE3FF] font-sans"
        >
          {text}
        </pre>
      ) : null}
      <div className="mt-auto grid grid-cols-1 gap-2">
        {children}
      </div>
    </section>
  );
}

function SocialAssetCard({
  title,
  badge,
  description,
  assetPath,
  assetUrl,
  previewFailed,
  onPreviewLoad,
  onPreviewError,
  previewClassName,
  imageClassName,
  width,
  height,
  alt,
  fallbackTitle,
  fallbackBody,
  openLabel,
  copyLabel,
  onOpen,
  onCopy,
}: {
  title: string;
  badge: string;
  description: string;
  assetPath: string | null;
  assetUrl: string | null;
  previewFailed: boolean;
  onPreviewLoad: () => void;
  onPreviewError: () => void;
  previewClassName: string;
  imageClassName: string;
  width: number;
  height: number;
  alt: string;
  fallbackTitle: string;
  fallbackBody: string;
  openLabel: string;
  copyLabel: string;
  onOpen: () => void;
  onCopy: (url: string) => void;
}) {
  return (
    <PromoCard title={title} badge={badge} description={description}>
      {assetPath && !previewFailed ? (
        <div
          className={`overflow-hidden rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#080C18]/72 shadow-[0_18px_44px_rgba(4,8,24,0.28)] ${previewClassName}`}
        >
          {/* The social route returns dynamically rendered PNG assets. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetPath}
            alt={alt}
            loading="lazy"
            width={width}
            height={height}
            className={`block ${imageClassName}`}
            onLoad={onPreviewLoad}
            onError={onPreviewError}
          />
        </div>
      ) : (
        <div
          role="status"
          className={`flex flex-col justify-center rounded-2xl border border-dashed border-[rgba(126,139,230,0.32)] bg-[#080C18]/72 p-4 text-sm leading-7 text-[#C8D0F2] ${previewClassName}`}
        >
          <p className="font-bold text-white">{fallbackTitle}</p>
          <p className="mt-1.5 text-[#9EA8D3]">{fallbackBody}</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2">
        {assetUrl ? (
          <PromoLinkButton
            variant="primary"
            icon="image"
            href={assetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpen}
          >
            {openLabel}
          </PromoLinkButton>
        ) : null}
        {assetUrl ? (
          <PromoActionButton
            variant="copy"
            icon="link"
            onClick={() => onCopy(assetUrl)}
          >
            {copyLabel}
          </PromoActionButton>
        ) : null}
      </div>
    </PromoCard>
  );
}

type ButtonVariant = "primary" | "copy" | "secondary" | "whatsapp";
type ButtonIcon = "copy" | "native" | "whatsapp" | "link" | "image";

const BUTTON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-[rgba(94,234,212,0.48)] bg-[#2DD4BF] text-[#06121A] shadow-[0_14px_30px_rgba(45,212,191,0.26)] hover:bg-[#5EEAD4] hover:shadow-[0_18px_38px_rgba(94,234,212,0.34)]",
  copy:
    "border border-[rgba(175,192,255,0.36)] bg-[#151A32] text-[#EEF0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_22px_rgba(4,8,24,0.18)] hover:border-[rgba(175,192,255,0.62)] hover:bg-[#1C2442] hover:text-white",
  secondary:
    "border border-[rgba(175,192,255,0.28)] bg-white/[0.045] text-[#DDE3FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-[rgba(175,192,255,0.52)] hover:bg-white/[0.08] hover:text-white",
  whatsapp:
    "border border-[rgba(37,211,102,0.42)] bg-[rgba(37,211,102,0.13)] text-[#7CFFB2] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-[rgba(37,211,102,0.72)] hover:bg-[rgba(37,211,102,0.2)] hover:text-[#B9FFD4]",
};

const BASE_BUTTON_CLASSES =
  "group inline-flex min-h-[3.15rem] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-black leading-tight transition-all duration-150 ease-out hover:-translate-y-px focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#080C18] active:translate-y-0";

function PromoActionButton({
  variant,
  icon,
  onClick,
  children,
}: {
  variant: ButtonVariant;
  icon: ButtonIcon;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${BASE_BUTTON_CLASSES} ${BUTTON_VARIANT_CLASSES[variant]}`}
    >
      <PromoIcon name={icon} />
      <span className="whitespace-nowrap">{children}</span>
    </button>
  );
}

function PromoLinkButton({
  variant,
  icon,
  href,
  target,
  rel,
  onClick,
  children,
}: {
  variant: ButtonVariant;
  icon: ButtonIcon;
  href: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target={target ?? "_blank"}
      rel={rel ?? "noopener noreferrer"}
      onClick={onClick}
      className={`${BASE_BUTTON_CLASSES} ${BUTTON_VARIANT_CLASSES[variant]}`}
    >
      <PromoIcon name={icon} />
      <span className="whitespace-nowrap">{children}</span>
    </a>
  );
}

function PromoIcon({ name }: { name: ButtonIcon }) {
  const props = {
    "aria-hidden": true,
    className: "h-[1.125rem] w-[1.125rem] shrink-0",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2.2,
    viewBox: "0 0 24 24",
  };

  if (name === "copy") {
    return (
      <svg {...props}>
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15V5a2 2 0 0 1 2-2h10" />
      </svg>
    );
  }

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

  if (name === "image") {
    return (
      <svg {...props}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="m3 17 5-4 4 3 3-2 6 5" />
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
