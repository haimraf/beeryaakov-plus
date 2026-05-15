import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";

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
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <header className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.32)] sm:p-8">
            <p className="text-sm font-semibold text-[#2DD4BF]">
              BY+ | כלים מקומיים
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              כלים לתושבים ולעסקים בבאר יעקב
            </h1>

            <p className="mt-4 text-base leading-8 text-[#9DA3C8] sm:text-lg">
              BY+ הוא לא רק מדריך עסקים. זה מקום עם{" "}
              <TextHighlight>כלים קצרים ושימושיים</TextHighlight> שעוזרים
              לתושבים למצוא תשובה מהר ולעסקים להופיע בצורה מסודרת.
            </p>

            <p className="mt-3 text-sm leading-7 text-[#9DA3C8]">
              מחפשים עסקים, בעלי מקצוע ונותני שירותים בבאר יעקב, או דרך מסודרת
              לשתף כרטיס מקומי? הכלים כאן נועדו לעזור למצוא, לבדוק ולשתף מידע
              בצורה ברורה יותר.
            </p>

            <p className="mt-3 text-sm leading-7 text-[#9DA3C8]">
              BY+ התחיל כמדריך עסקים מקומי, ומתרחב בהדרגה גם לכלים קצרים ושימושיים לתושבים ולעסקים.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="search" className="h-4 w-4" />
                חיפוש עסקים בבאר יעקב
              </Link>

              <Link
                href="/join?source=tools-hub-hero"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                המלצה על עסק חסר
              </Link>
            </div>
          </header>

          <section
            aria-labelledby="tools-grid-title"
            className="space-y-4"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                כלים שימושיים לבאר יעקב
              </p>
              <h2
                id="tools-grid-title"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                צ׳קליסטים, מדריך קצר וערכת פרסום
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                שיחה בקבוצה עוזרת לרגע. כלי מסודר נשאר גם מחר.
              </p>
            </div>

            <ul className="grid gap-3 md:grid-cols-2">
              {toolCards.map((card) => (
                <li key={card.title}>
                  {card.href ? (
                    <Link
                      href={card.href}
                      className="group flex h-full flex-col gap-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-[#2DD4BF]">
                          <PublicIcon name={card.icon} className="h-4 w-4" />
                        </div>
                        <h3 className="text-lg font-semibold text-[#EEF0FF]">
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-7 text-[#9DA3C8]">
                        {card.body}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#2DD4BF] transition group-hover:gap-2">
                        {card.cta}
                        <span aria-hidden="true">←</span>
                      </span>
                    </Link>
                  ) : (
                    <div
                      aria-disabled="true"
                      className="flex h-full flex-col gap-3 rounded-2xl border border-dashed border-[rgba(99,108,200,0.22)] bg-[#13142A] p-5 opacity-80"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(99,108,200,0.14)] text-[#9DA3C8]">
                          <PublicIcon name={card.icon} className="h-4 w-4" />
                        </div>
                        <h3 className="text-lg font-semibold text-[#C8D0F2]">
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-sm leading-7 text-[#9DA3C8]">
                        {card.body}
                      </p>
                      <span className="mt-auto inline-flex w-fit items-center rounded-full border border-[rgba(99,108,200,0.22)] bg-[rgba(99,108,200,0.10)] px-2.5 py-1 text-xs font-bold tracking-wide text-[#9DA3C8]">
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
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] sm:p-6"
          >
            <h2
              id="tools-help-links"
              className="text-xl font-semibold leading-tight text-[#EEF0FF]"
            >
              לפני שפונים
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              רוצים להבין איך BY+ עובד, איך מגישים עסק או נותן שירות לבדיקה
              ומה כולל הכרטיס המקומי? יש לנו הסבר קצר וברור.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/how-it-works"
                className="font-semibold text-[#EEF0FF] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#2DD4BF]"
              >
                איך BY+ עובד
              </Link>
              <Link
                href="/guide"
                className="font-semibold text-[#EEF0FF] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#2DD4BF]"
              >
                מדריך קצר לתושב
              </Link>
              <Link
                href="/businesses"
                className="font-semibold text-[#EEF0FF] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#2DD4BF]"
              >
                כל העסקים שעלו
              </Link>
            </div>
          </section>

          <p className="border-t border-[rgba(99,108,200,0.18)] pt-6 text-center text-sm font-medium text-[#9DA3C8]">
            BY+ |{" "}
            <strong className="font-semibold text-[#EEF0FF]">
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
