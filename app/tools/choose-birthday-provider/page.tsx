import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";

const PAGE_PATH = "/tools/choose-birthday-provider";
const PAGE_TITLE = "איך לבדוק מפעיל יום הולדת בבאר יעקב | BY+";
const PAGE_DESCRIPTION =
  "צ׳קליסט קצר לתושבי באר יעקב והסביבה: מה לבדוק לפני שסוגרים מפעיל יום הולדת, פעילות או שירות לילדים.";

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
        alt: "BY+ באר יעקב פלוס - איך לבדוק מפעיל יום הולדת",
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

const beforeContactItems = [
  "בדקו מה סוג הפעילות ומה מתאים לגיל הילדים",
  "בדקו אזור שירות והאם מגיעים לבאר יעקב",
  "בדקו זמינות לתאריך הרצוי",
  "בדקו אם יש טלפון, וואטסאפ או קישור מסודר",
  "שמרו את הפרטים כדי להשוות בין אפשרויות",
];

const beforeClosingItems = [
  "שאלו מה בדיוק כלול בפעילות",
  "שאלו כמה זמן הפעילות נמשכת",
  "בדקו מה צריך להכין מראש",
  "בקשו טווח מחיר או הצעת מחיר בסיסית",
  "אם יש תנאים מיוחדים - בקשו אותם בכתב",
];

const decisionCheckItems = [
  "מה הפרטים שכבר בדקתי?",
  "מה אני עדיין מניח/ה ולא יודע/ת בוודאות?",
  "איזו שאלה אחת כדאי לשאול לפני שסוגרים?",
  "מה הצעד הבא - הודעה, שיחה, בקשת מחיר או שמירת הכרטיס?",
];

export default function ChooseBirthdayProviderPage() {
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
            <Link
              href="/tools/family-kids"
              className="underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
            >
              צ׳קליסטים לשירותי ילדים ומשפחה
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-[#EEF0FF]">איך לבדוק מפעיל יום הולדת</span>
          </nav>

          <header className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.32)] sm:p-8">
            <p className="text-sm font-semibold text-[#2DD4BF]">
              BY+ | צ׳קליסט לתושב
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              איך לבדוק מפעיל יום הולדת בלי כאב ראש?
            </h1>

            <p className="mt-4 text-base leading-8 text-[#9DA3C8] sm:text-lg">
              מחפשים מפעיל, פעילות או שירות ליום הולדת לילדים בבאר יעקב והסביבה?
              הנה{" "}
              <TextHighlight>צ׳קליסט קצר</TextHighlight> שיעזור להבין מה כדאי
              לבדוק לפני שסוגרים.
            </p>
          </header>

          <section
            aria-labelledby="before-contact"
            className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">שלב 1</p>
              <h2
                id="before-contact"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                לפני שפונים
              </h2>
            </div>
            <ul className="space-y-3">
              {beforeContactItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 text-sm leading-7 text-[#E8EBFF]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[rgba(45,212,191,0.16)] text-[#2DD4BF]">
                    <PublicIcon name="check" className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="before-closing"
            className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">שלב 2</p>
              <h2
                id="before-closing"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                לפני שסוגרים
              </h2>
            </div>
            <ul className="space-y-3">
              {beforeClosingItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 text-sm leading-7 text-[#E8EBFF]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[rgba(45,212,191,0.16)] text-[#2DD4BF]">
                    <PublicIcon name="check" className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="decision-check"
            className="space-y-3 rounded-2xl border border-[rgba(79,111,232,0.28)] bg-[linear-gradient(140deg,rgba(79,111,232,0.10),rgba(22,23,40,0.85))] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#9AA9FF]">
                עצירה קצרה
              </p>
              <h2
                id="decision-check"
                className="text-xl font-semibold leading-tight text-[#EEF0FF]"
              >
                רגע לפני שסוגרים
              </h2>
              <p className="text-sm leading-7 text-[#C8D0F2]">
                לפני שמחליטים, כדאי לעצור רגע ולבדוק מה יודעים בוודאות, מה
                עדיין מניחים, ומה חסר כדי לקבל החלטה רגועה ומסודרת.
              </p>
            </div>
            <ul className="space-y-2">
              {decisionCheckItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-7 text-[#E8EBFF]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#2DD4BF]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="how-byplus-helps"
            className="space-y-3 rounded-2xl border border-[rgba(45,212,191,0.28)] bg-[linear-gradient(140deg,rgba(45,212,191,0.10),rgba(22,23,40,0.85))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.28)] sm:p-6"
          >
            <p className="text-sm font-semibold text-[#2DD4BF]">
              איך BY+ עוזר?
            </p>
            <h2
              id="how-byplus-helps"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              כרטיס מסודר במקום חיפוש בקבוצות
            </h2>
            <p className="text-sm leading-7 text-[#E8EBFF]">
              במקום לחפש כל פעם מחדש בקבוצות, אפשר לשמור ולשתף כרטיס עסק עם
              פרטי קשר, אזור שירות, תיאור קצר וקישור מסודר.
            </p>
          </section>

          <section
            aria-labelledby="checklist-actions"
            className="grid gap-4 rounded-3xl border border-[rgba(79,111,232,0.28)] bg-[linear-gradient(140deg,rgba(79,111,232,0.12),rgba(45,212,191,0.08))] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                מה אפשר לעשות עכשיו?
              </p>
              <h2
                id="checklist-actions"
                className="text-2xl font-black leading-tight text-[#EEF0FF]"
              >
                המשך מסודר
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="search" className="h-4 w-4" />
                חיפוש שירותים למשפחות ב־BY+
              </Link>

              <Link
                href="/join?source=choose-birthday-provider"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                המלצה על מפעיל או שירות
              </Link>
            </div>
          </section>

          <p className="border-t border-[rgba(99,108,200,0.18)] pt-6 text-center text-sm font-medium text-[#9DA3C8]">
            BY+ |{" "}
            <strong className="font-semibold text-[#EEF0FF]">
              פרטים מסודרים לפני שסוגרים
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
