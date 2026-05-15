import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";

const PAGE_PATH = "/guide";
const PAGE_TITLE = "מדריך לתושב | איך משתמשים ב־BY+";
const PAGE_DESCRIPTION =
  "מדריך קצר לתושבי באר יעקב: איך למצוא עסקים, בעלי מקצוע ונותני שירותים ב־BY+, לפתוח כרטיס, ליצור קשר, לשתף ולהמליץ על מה שחסר.";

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
        alt: "BY+ באר יעקב פלוס - מדריך לתושב",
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

const sections = [
  {
    icon: "search" as const,
    title: "מחפשים עסק, שירות או בעל מקצוע",
    body: "פותחים את BY+, מקלידים מה שמחפשים — שם עסק, תחום או בעל מקצוע — ומקבלים תשובה מסודרת. אפשר גם לעבור דרך הקטגוריות בעמוד הבית, או להיכנס ישירות לעמוד כל העסקים ולסנן משם.",
  },
  {
    icon: "badge-check" as const,
    title: "פותחים כרטיס מסודר",
    body: "כל כרטיס במאגר כולל פרטי קשר, וואטסאפ, טלפון, ניווט, קישור חיצוני ומידע מעודכן. הכרטיס בנוי כדי שיהיה אפשר להגיע לעסק או לנותן השירות במהירות, בלי לחפש שוב פרטים בקבוצות.",
  },
  {
    icon: "send" as const,
    title: "שולחים כרטיס כשמישהו שואל",
    body: "במקום לכתוב שוב את אותם פרטים בקבוצה — שולחים כרטיס BY+ מסודר. כפתור השיתוף בכל כרטיס מוכן לוואטסאפ, ואפשר לשלוח אותו לחבר, לשכן או לקבוצה.",
  },
  {
    icon: "plus-circle" as const,
    title: "לא מצאתם?",
    body: "זה בדיוק מה שאנחנו בונים. שלחו לנו עסק, נותן שירות או בעל מקצוע שחסר במאגר — ונבדוק ידנית. ההופעה הבסיסית בחינם, וכל פנייה נקראת לפני פרסום.",
  },
  {
    icon: "shield-check" as const,
    title: "למה זה שונה מפוסט בקבוצה?",
    body: "פוסט טוב לשיחה של הרגע. BY+ נבנה כדי שהמידע יהיה מסודר, נגיש, ניתן לשיתוף וחוזר גם מחר. הכרטיס לא נעלם בגלילה, ואפשר לחזור אליו בכל פעם שמחפשים תשובה.",
  },
];

export default function GuidePage() {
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
              BY+ | מדריך לתושב
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              איך מוצאים תשובה ב־10 שניות?
            </h1>

            <p className="mt-4 text-base leading-8 text-[#9DA3C8] sm:text-lg">
              מחפשים עסק, נותן שירות או בעל מקצוע בבאר יעקב? BY+ נבנה כדי לתת{" "}
              <TextHighlight>תשובה מסודרת ומהירה</TextHighlight> — בלי לחפש מחדש כל פעם.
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
                חיפוש עסקים
              </Link>

              <Link
                href="/join?source=resident-guide-missing"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                המלצה על עסק חסר
              </Link>
            </div>
          </header>

          <section
            aria-labelledby="how-to-use"
            className="space-y-4"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                מה אפשר לעשות ב־BY+?
              </p>
              <h2
                id="how-to-use"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                המדריך הקצר לתושב
              </h2>
            </div>

            <ol className="grid gap-3 md:grid-cols-2">
              {sections.map((section, index) => (
                <li
                  key={section.title}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-[#2DD4BF]">
                      <PublicIcon name={section.icon} className="h-4 w-4" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-[#5B6080]">
                        שלב {index + 1}
                      </p>
                      <h3 className="text-lg font-semibold text-[#EEF0FF]">
                        {section.title}
                      </h3>
                      <p className="text-sm leading-7 text-[#9DA3C8]">
                        {section.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-xs leading-6 text-[#9DA3C8]">
              עסקים ונותני שירותים שמופיעים ב־BY+ מקבלים גם ערכת פרסום מוכנה עם טקסטים ותמונות שיתוף, כדי שיהיה קל לשלוח את הכרטיס ללקוחות ולקבוצות.
            </p>
          </section>

          <section
            aria-labelledby="guide-callout"
            className="space-y-3 rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] p-5 sm:p-6"
          >
            <h2
              id="guide-callout"
              className="text-xl font-semibold leading-tight text-[#2DD4BF]"
            >
              בקבוצה שואלים. ב־BY+ מוצאים.
            </h2>
            <p className="text-sm leading-7 text-[#C8D0F2]">
              במקום לאסוף המלצות ידנית בכל פעם מחדש, BY+ מרכז עסקים, בעלי מקצוע
              ונותני שירותים מקומיים שנבדקו ידנית — מסודר, מהיר, ונשאר זמין גם מחר.
            </p>
            <p className="text-xs leading-6 text-[#9DA3C8]">
              רוצים גם צ׳קליסט לפני שפונים לבעל מקצוע?{" "}
              <Link
                href="/tools"
                className="font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
              >
                כלים לתושבים ולעסקים
              </Link>
              . מחפשים חוג, מפעיל יום הולדת או שירות משפחתי?{" "}
              <Link
                href="/tools/family-kids"
                className="font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
              >
                צ׳קליסטים לשירותי ילדים ומשפחה
              </Link>
              .
            </p>
          </section>

          <section
            aria-labelledby="guide-actions"
            className="grid gap-4 rounded-3xl border border-[rgba(79,111,232,0.28)] bg-[linear-gradient(140deg,rgba(79,111,232,0.12),rgba(45,212,191,0.08))] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                מה אפשר לעשות עכשיו?
              </p>
              <h2
                id="guide-actions"
                className="text-2xl font-black leading-tight text-[#EEF0FF]"
              >
                שלוש פעולות מהירות
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/businesses"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="search" className="h-5 w-5 text-[#9AA9FF]" />
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  חיפוש עסקים
                </p>
                <p className="mt-1 text-sm leading-6 text-[#9DA3C8]">
                  לכל העסקים שאושרו ידנית למאגר.
                </p>
              </Link>

              <Link
                href="/join?source=resident-guide-missing"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="plus-circle" className="h-5 w-5 text-[#2DD4BF]" />
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  המלצה על עסק חסר
                </p>
                <p className="mt-1 text-sm leading-6 text-[#9DA3C8]">
                  שלחו לנו עסק שראוי להופיע במאגר.
                </p>
              </Link>

              <Link
                href="/"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <PublicIcon name="layout-grid" className="h-5 w-5 text-[#9AA9FF]" />
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  חזרה לעמוד הבית
                </p>
                <p className="mt-1 text-sm leading-6 text-[#9DA3C8]">
                  הדופק המקומי, חיפוש מהיר וקטגוריות.
                </p>
              </Link>
            </div>
          </section>

          <p className="border-t border-[rgba(99,108,200,0.18)] pt-6 text-center text-sm font-medium text-[#9DA3C8]">
            BY+ |{" "}
            <strong className="font-semibold text-[#EEF0FF]">
              התשובה שלכם ב־10 שניות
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
