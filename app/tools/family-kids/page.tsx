import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";

const PAGE_PATH = "/tools/family-kids";
const PAGE_TITLE = "צ׳קליסטים לשירותי ילדים ומשפחה | BY+ באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "צ׳קליסטים קצרים לתושבי באר יעקב: איך לבדוק חוג לילדים, מפעיל יום הולדת או שירות משפחתי לפני שפונים או סוגרים.";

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
        alt: "BY+ באר יעקב פלוס - צ׳קליסטים לשירותי ילדים ומשפחה",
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

type FamilyKidsCard = {
  title: string;
  body: string;
  icon: PublicIconName;
  cta: string;
  href: string;
};

const familyKidsCards: FamilyKidsCard[] = [
  {
    title: "איך לבדוק חוג או פעילות לילדים?",
    body: "צ׳קליסט קצר לפני שפונים לחוג או פעילות - גילאים, מיקום, זמינות, עלות ופרטים שכדאי לברר מראש.",
    icon: "shield-check",
    cta: "לצ׳קליסט",
    href: "/tools/choose-kids-activity",
  },
  {
    title: "איך לבדוק מפעיל יום הולדת?",
    body: "שאלות קצרות לפני שסוגרים מפעיל, פעילות או שירות ליום הולדת לילדים בבאר יעקב והסביבה.",
    icon: "gift",
    cta: "לצ׳קליסט",
    href: "/tools/choose-birthday-provider",
  },
  {
    title: "חיפוש שירותים למשפחות ב־BY+",
    body: "חפשו עסקים, נותני שירותים ופעילויות שמתאימים לתושבי באר יעקב והסביבה.",
    icon: "search",
    cta: "חיפוש עסקים",
    href: "/businesses",
  },
  {
    title: "מכירים עסק או פעילות שמתאימים?",
    body: "אפשר להמליץ לנו על חוג, מפעיל או שירות משפחתי, ואנחנו נבדוק ידנית אם מתאים להוסיף למאגר.",
    icon: "plus-circle",
    cta: "המלצה על עסק",
    href: "/join?source=family-kids-tools",
  },
];

export default function FamilyKidsToolsPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <nav
            aria-label="פירורי לחם"
            className="text-xs font-medium text-[#9DA3C8]"
          >
            <Link
              href="/tools"
              className="underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
            >
              כלים לתושבים ולעסקים
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-[#EEF0FF]">צ׳קליסטים לשירותי ילדים ומשפחה</span>
          </nav>

          <header className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.32)] sm:p-8">
            <p className="text-sm font-semibold text-[#2DD4BF]">
              BY+ | כלים להורים
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              צ׳קליסטים לשירותי ילדים ומשפחה בבאר יעקב
            </h1>

            <p className="mt-4 text-base leading-8 text-[#9DA3C8] sm:text-lg">
              מחפשים חוג, מפעיל יום הולדת או שירות שמתאים למשפחות בבאר יעקב
              והסביבה? כאן תמצאו{" "}
              <TextHighlight>צ׳קליסטים קצרים</TextHighlight> שיעזרו לשאול את
              השאלות הנכונות לפני שפונים.
            </p>

            <p className="mt-3 text-sm leading-7 text-[#9DA3C8]">
              זה לא ייעוץ ולא המלצה על עסק מסוים - רק דרך מסודרת לבדוק פרטים,
              לשמור מידע ולהשוות בין אפשרויות.
            </p>
          </header>

          <section aria-labelledby="family-kids-grid-title" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                צ׳קליסטים לשירותים מקומיים
              </p>
              <h2
                id="family-kids-grid-title"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                מה לבדוק לפני שפונים
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                כלים קצרים לתושבי באר יעקב והסביבה - לשמור פרטים, לארגן שאלות
                ולהשוות בין אפשרויות.
              </p>
            </div>

            <ul className="grid gap-3 md:grid-cols-2">
              {familyKidsCards.map((card) => (
                <li key={card.title}>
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
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="family-kids-safety-note"
            className="space-y-2 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] sm:p-6"
          >
            <h2
              id="family-kids-safety-note"
              className="text-base font-semibold leading-tight text-[#EEF0FF]"
            >
              לפני שמשתמשים בצ׳קליסטים
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              הצ׳קליסטים לא מחליפים שיחה עם בעל העסק, בדיקה אישית או שיקול דעת
              הורי. הם נועדו לעזור לארגן את השאלות לפני שפונים.
            </p>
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
