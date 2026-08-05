import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

const PAGE_PATH = "/tools";
const PAGE_TITLE = "כלים לתושבים ולעסקים | BY+ באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "מדריכים קצרים, צ׳קליסטים וכלים שימושיים לתושבי באר יעקב ולעסקים מקומיים - איך לבחור בעל מקצוע, למצוא שירותים בעיר, לשתף כרטיס עסק ולהגיש עסק לבדיקה.";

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
        alt: "BY+ באר יעקב פלוס - כלים לתושבים ולעסקים",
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

type ToolCard = {
  title: string;
  body: string;
  icon: PublicIconName;
  cta: string;
  href?: string;
  comingSoon?: boolean;
};

const toolCards: ToolCard[] = [
  {
    title: "איך לבחור בעל מקצוע?",
    body: "צ׳קליסט קצר לפני שפונים לבעל מקצוע בבאר יעקב - מה לבדוק, מה לשאול ואיך לשמור מידע מסודר.",
    icon: "shield-check",
    cta: "לצ׳קליסט",
    href: "/tools/choose-service-provider",
  },
  {
    title: "איך משתמשים ב־BY+?",
    body: "מדריך קצר לתושב - חיפוש עסקים בבאר יעקב, פתיחת כרטיס, יצירת קשר, שיתוף והמלצה על עסק חסר.",
    icon: "map-pin",
    cta: "למדריך",
    href: "/guide",
  },
  {
    title: "המלצה על עסק או נותן שירות חסר",
    body: "לא מצאתם עסק, נותן שירות או בעל מקצוע בבאר יעקב? שלחו לנו שם, תחום או קישור ונבדוק ידנית.",
    icon: "plus-circle",
    cta: "שליחה לבדיקה",
    href: "/join?source=tools-hub",
  },
  {
    title: "ערכת פרסום לעסק או נותן שירות",
    body: "עסק או נותן שירות שאושר ל־BY+ מקבל כרטיס דיגיטלי וכלי שיתוף שיעזרו להפיץ אותו ללקוחות בצורה מסודרת.",
    icon: "send",
    cta: "איך זה עובד",
    href: "/tools/business-promo-kit",
  },
  {
    title: "צ׳קליסטים לשירותי ילדים ומשפחה",
    body: "כלים קצרים להורים לפני שפונים לחוג, מפעיל יום הולדת או שירות משפחתי בבאר יעקב והסביבה.",
    icon: "users",
    cta: "לצ׳קליסטים",
    href: "/tools/family-kids",
  },
  {
    title: "שימושי בעיר",
    body: "בהמשך נוסיף אזור מסודר למקומות ושירותים שימושיים בבאר יעקב - מתחמים, שירותים חיוניים ופרטים שנבדקו ידנית.",
    icon: "layout-grid",
    cta: "בקרוב",
    comingSoon: true,
  },
];

export default function ToolsHubPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כלים לתושבים ולעסקים", url: PAGE_PATH },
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
          <header className="by-card by-card--raised relative overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -left-12 h-48 w-48 rounded-full bg-[#0F8F83]/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[#F5C451]/15 blur-3xl"
            />

            <div className="relative space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
                BY+ · כלים מקומיים
              </span>

              <h1 className="text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
                כלים לתושבים ולעסקים בבאר יעקב
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                BY+ הוא לא רק מדריך עסקים. זה מקום עם{" "}
                <TextHighlight>כלים קצרים ושימושיים</TextHighlight> שעוזרים
                לתושבים למצוא תשובה מהר ולעסקים להופיע בצורה מסודרת.
              </p>

              <p className="max-w-2xl text-sm leading-7 text-[#5C6B64]">
                מחפשים עסקים, בעלי מקצוע ונותני שירותים בבאר יעקב, או דרך
                מסודרת לשתף כרטיס מקומי? הכלים כאן נועדו לעזור למצוא, לבדוק
                ולשתף מידע בצורה ברורה יותר.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/businesses"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="search" className="h-4 w-4" />
                  חיפוש עסקים בבאר יעקב
                </Link>

                <Link
                  href="/join?source=tools-hub-hero"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="plus-circle" className="h-4 w-4 text-[#0F8F83]" />
                  המלצה על עסק חסר
                </Link>
              </div>
            </div>
          </header>

          <section aria-labelledby="tools-grid-title" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                כלים שימושיים לבאר יעקב
              </p>
              <h2
                id="tools-grid-title"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                צ׳קליסטים, מדריך קצר וערכת פרסום
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                שיחה בקבוצה עוזרת לרגע. כלי מסודר נשאר גם מחר.
              </p>
            </div>

            <ul className="grid gap-3 md:grid-cols-2">
              {toolCards.map((card) => (
                <li key={card.title}>
                  {card.href ? (
                    <Link
                      href={card.href}
                      className="group flex h-full flex-col gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                          <PublicIcon name={card.icon} className="h-4 w-4" />
                        </div>
                        <h3 className="text-lg font-black text-[#14231E]">
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-7 text-[#4F5F58]">
                        {card.body}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#0F8F83] transition group-hover:gap-2">
                        {card.cta}
                        <span aria-hidden="true">←</span>
                      </span>
                    </Link>
                  ) : (
                    <div
                      aria-disabled="true"
                      className="flex h-full flex-col gap-3 rounded-2xl border border-dashed border-[#E8DDD0] bg-[#FFFBF2] p-5 opacity-90"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF8E8] text-[#9A6504]">
                          <PublicIcon name={card.icon} className="h-4 w-4" />
                        </div>
                        <h3 className="text-lg font-black text-[#14231E]">
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-7 text-[#4F5F58]">
                        {card.body}
                      </p>
                      <span className="mt-auto inline-flex w-fit items-center rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-xs font-bold tracking-wide text-[#9A6504]">
                        {card.cta}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="tools-help-links"
            className="space-y-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 leading-7 text-[#4F5F58] sm:p-6"
          >
            <h2
              id="tools-help-links"
              className="text-xl font-black leading-tight text-[#14231E]"
            >
              לפני שפונים
            </h2>
            <p className="text-sm leading-7 text-[#43534C]">
              רוצים להבין איך BY+ עובד, איך מגישים עסק או נותן שירות לבדיקה
              ומה כולל הכרטיס המקומי? יש לנו הסבר קצר וברור.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/how-it-works"
                className="font-bold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                איך BY+ עובד
              </Link>
              <Link
                href="/guide"
                className="font-bold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                מדריך קצר לתושב
              </Link>
              <Link
                href="/businesses"
                className="font-bold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                כל העסקים שעלו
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
