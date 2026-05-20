import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

const PAGE_PATH = "/tools/business-promo-kit";
const PAGE_TITLE = "ערכת פרסום לעסקים | BY+ באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "ערכת פרסום לעסקים בבאר יעקב: כרטיס עסק דיגיטלי, טקסטים מוכנים, קישורים ונכסי שיתוף לעסקים שמופיעים ב־BY+.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}${PAGE_PATH}`,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}${PAGE_PATH}`,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "BY+ באר יעקב פלוס - ערכת פרסום לעסקים",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og.jpg"],
  },
};

const kitItems: { icon: PublicIconName; label: string }[] = [
  { icon: "message-circle", label: "הודעה ללקוחות" },
  { icon: "send", label: "פוסט קצר לקבוצות / פייסבוק / וואטסאפ" },
  { icon: "sparkles", label: "טקסט לסטטוס" },
  { icon: "layout-grid", label: "תמונת כרטיס לשיתוף" },
  { icon: "tags", label: "נכסי פרסום ויזואליים" },
];

const audienceItems = [
  "עסקים מקומיים בבאר יעקב",
  "נותני שירותים בבאר יעקב והסביבה",
  "בעלי מקצוע",
  "עסקים שנותנים שירות לתושבי באר יעקב",
];

export default function BusinessPromoKitPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כלים לתושבים ולעסקים", url: "/tools" },
    { name: "ערכת פרסום לעסק", url: PAGE_PATH },
  ]);

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />


      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <nav
            aria-label="פירורי לחם"
            className="text-xs font-medium text-[#5C6B64]"
          >
            <Link
              href="/tools"
              className="underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#14231E]"
            >
              כלים לתושבים ולעסקים
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-[#14231E]">ערכת פרסום לעסק</span>
          </nav>

          <header className="overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
            <p className="text-sm font-semibold text-[#0F8F83]">
              BY+ | כלי לעסק
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
              ערכת פרסום לעסקים שמופיעים ב־BY+
            </h1>

            <p className="mt-4 text-base leading-8 text-[#5C6B64] sm:text-lg">
              כרטיס עסק ב־BY+ הוא לא רק לינק. אחרי שהכרטיס עולה, בעל העסק מקבל{" "}
              <TextHighlight>כלים מוכנים לשיתוף</TextHighlight> - טקסטים, קישורים
              ונכסי שיתוף.
            </p>

            <p className="mt-3 text-sm leading-7 text-[#5C6B64]">
              עסק מקומי בבאר יעקב או נותן שירות לתושבי העיר יכול להשתמש בכרטיס
              BY+ ככלי שיווקי קטן: קישור מסודר, טקסטים מוכנים, נכסי שיתוף ועמוד
              עסק שקל לשלוח ללקוחות.
            </p>
          </header>

          <section
            aria-labelledby="kit-contents"
            className="space-y-4 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                מה כוללת הערכה?
              </p>
              <h2
                id="kit-contents"
                className="text-2xl font-semibold leading-tight text-[#14231E]"
              >
                כרטיס עסק דיגיטלי וכלי שיתוף מוכנים
              </h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {kitItems.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4 text-sm leading-7 text-[#43534C]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                    <PublicIcon name={item.icon} className="h-4 w-4" />
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="kit-audience"
            className="space-y-4 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                למי זה מתאים?
              </p>
              <h2
                id="kit-audience"
                className="text-2xl font-semibold leading-tight text-[#14231E]"
              >
                שיווק לעסקים קטנים בבאר יעקב
              </h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {audienceItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4 text-sm leading-7 text-[#43534C]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                    <PublicIcon name="check" className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="kit-how"
            className="space-y-3 rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] p-5 shadow-[0_18px_44px_rgba(15,143,131,0.10)] sm:p-6"
          >
            <p className="text-sm font-semibold text-[#0F8F83]">
              איך מקבלים את זה?
            </p>
            <h2
              id="kit-how"
              className="text-2xl font-semibold leading-tight text-[#14231E]"
            >
              הגשת עסק לבדיקה
            </h2>
            <p className="text-sm leading-7 text-[#43534C]">
              מגישים עסק לבדיקה. אם העסק מתאים ועולה לאתר, ערכת הפרסום זמינה
              מתוך כרטיס העסק.
            </p>
          </section>

          <section
            aria-labelledby="kit-actions"
            className="grid gap-4 rounded-3xl border border-[#E8D6A8] bg-[#FFF7EA] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F8F83]">
                המשך מסודר
              </p>
              <h2
                id="kit-actions"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלוש פעולות מהירות
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/join?submitter=business&source=tools-promo-kit"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                הגשת עסק לבדיקה
              </Link>

              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <PublicIcon name="layout-grid" className="h-4 w-4" />
                כל העסקים
              </Link>

              <Link
                href="/how-it-works"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] px-5 py-2.5 text-sm font-bold text-[#9A6504] shadow-[0_10px_22px_rgba(154,101,4,0.08)] transition hover:-translate-y-0.5 hover:border-[#9A6504] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <PublicIcon name="help-circle" className="h-4 w-4" />
                איך BY+ עובד?
              </Link>
            </div>
          </section>

          <p className="border-t border-[#E8DDD0] pt-6 text-center text-sm font-medium text-[#5C6B64]">
            BY+ |{" "}
            <strong className="font-semibold text-[#14231E]">
              מידע שנשאר גם מחר
            </strong>
            .
          </p>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
