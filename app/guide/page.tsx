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
    body: "פותחים את BY+, מקלידים מה שמחפשים (שם עסק, תחום או בעל מקצוע) ומקבלים תשובה מסודרת. אפשר גם לעבור דרך הקטגוריות בעמוד הבית, או להיכנס ישירות לעמוד כל העסקים ולסנן משם.",
  },
  {
    icon: "badge-check" as const,
    title: "פותחים כרטיס מסודר",
    body: "כל כרטיס במאגר כולל פרטי קשר, וואטסאפ, טלפון, ניווט, קישור חיצוני ומידע מעודכן. הכרטיס בנוי כדי שיהיה אפשר להגיע לעסק או לנותן השירות במהירות, בלי לחפש שוב פרטים בקבוצות.",
  },
  {
    icon: "send" as const,
    title: "שולחים כרטיס כשמישהו שואל",
    body: "במקום לכתוב שוב את אותם פרטים בקבוצה, שולחים כרטיס BY+ מסודר. כפתור השיתוף בכל כרטיס מוכן לוואטסאפ, ואפשר לשלוח אותו לחבר, לשכן או לקבוצה.",
  },
  {
    icon: "plus-circle" as const,
    title: "לא מצאתם?",
    body: "זה בדיוק מה שאנחנו בונים. שלחו לנו עסק, נותן שירות או בעל מקצוע שחסר במאגר ונבדוק ידנית. ההופעה הבסיסית בחינם, וכל פנייה נקראת לפני פרסום.",
  },
  {
    icon: "shield-check" as const,
    title: "למה זה שונה מפוסט בקבוצה?",
    body: "פוסט טוב לשיחה של הרגע. BY+ נבנה כדי שהמידע יהיה מסודר, נגיש, ניתן לשיתוף וחוזר גם מחר. הכרטיס לא נעלם בגלילה, ואפשר לחזור אליו בכל פעם שמחפשים תשובה.",
  },
];

export default function GuidePage() {
  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />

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
                BY+ · מדריך לתושב
              </span>

              <h1 className="text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
                איך מוצאים תשובה ב־10 שניות?
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                מחפשים עסק, נותן שירות או בעל מקצוע בבאר יעקב? BY+ נבנה כדי לתת{" "}
                <TextHighlight>תשובה מסודרת ומהירה</TextHighlight>, בלי לחפש מחדש
                כל פעם.
              </p>

              <p className="max-w-2xl text-sm leading-7 text-[#5C6B64]">
                BY+ התחיל כמדריך עסקים מקומי, ומתרחב בהדרגה גם לכלים קצרים
                ושימושיים לתושבים ולעסקים.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <Link
                  href="/businesses"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="search" className="h-4 w-4" />
                  צפייה בכל העסקים
                </Link>

                <Link
                  href="/join?source=resident-guide-missing"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="plus-circle" className="h-4 w-4 text-[#0F8F83]" />
                  המלצה על עסק חסר
                </Link>
              </div>
            </div>
          </header>

          <section aria-labelledby="how-to-use" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                מה אפשר לעשות ב־BY+?
              </p>
              <h2
                id="how-to-use"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                המדריך הקצר לתושב
              </h2>
            </div>

            <ol className="grid gap-3 md:grid-cols-2">
              {sections.map((section, index) => (
                <li
                  key={section.title}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0F8F83] text-white">
                      <PublicIcon name={section.icon} className="h-4 w-4" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-[#0F766E]">
                        שלב {index + 1}
                      </p>
                      <h3 className="text-lg font-black text-[#14231E]">
                        {section.title}
                      </h3>
                      <p className="text-sm leading-7 text-[#4F5F58]">
                        {section.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-xs leading-6 text-[#5C6B64]">
              עסקים ונותני שירותים שמופיעים ב־BY+ מקבלים גם ערכת פרסום מוכנה עם
              טקסטים ותמונות שיתוף, כדי שיהיה קל לשלוח את הכרטיס ללקוחות
              ולקבוצות.
            </p>
          </section>

          <section
            aria-labelledby="guide-callout"
            className="space-y-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 sm:p-6"
          >
            <h2
              id="guide-callout"
              className="text-xl font-black leading-tight text-[#0F766E]"
            >
              בקבוצה שואלים. ב־BY+ מוצאים.
            </h2>
            <p className="text-sm leading-7 text-[#43534C]">
              במקום לאסוף המלצות ידנית בכל פעם מחדש, BY+ מרכז עסקים, בעלי מקצוע
              ונותני שירותים מקומיים שנבדקו ידנית: מסודר, מהיר, ונשאר זמין גם
              מחר.
            </p>
            <p className="text-xs leading-6 text-[#5C6B64]">
              רוצים גם צ׳קליסט לפני שפונים לבעל מקצוע?{" "}
              <Link
                href="/tools"
                className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                כלים לתושבים ולעסקים
              </Link>
              . מחפשים חוג, מפעיל יום הולדת או שירות משפחתי?{" "}
              <Link
                href="/tools/family-kids"
                className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                צ׳קליסטים לשירותי ילדים ומשפחה
              </Link>
              .
            </p>
          </section>

          <section
            aria-labelledby="guide-actions"
            className="by-card--raised grid gap-4 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFF7EA] p-6 shadow-[0_18px_44px_rgba(90,64,28,0.08)] sm:p-8"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#9A6504]">
                מה אפשר לעשות עכשיו?
              </p>
              <h2
                id="guide-actions"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלוש פעולות מהירות
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/businesses"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="search" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-base font-black text-[#14231E]">
                  חיפוש עסקים
                </p>
                <p className="mt-1 text-sm leading-6 text-[#4F5F58]">
                  לכל העסקים שאושרו ידנית למאגר.
                </p>
              </Link>

              <Link
                href="/join?source=resident-guide-missing"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="plus-circle" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-base font-black text-[#14231E]">
                  המלצה על עסק חסר
                </p>
                <p className="mt-1 text-sm leading-6 text-[#4F5F58]">
                  שלחו לנו עסק שראוי להופיע במאגר.
                </p>
              </Link>

              <Link
                href="/tools"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="layout-grid" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-base font-black text-[#14231E]">
                  כלים שימושיים
                </p>
                <p className="mt-1 text-sm leading-6 text-[#4F5F58]">
                  צ׳קליסטים ומדריכים קצרים לבחירת בעל מקצוע.
                </p>
              </Link>
            </div>
          </section>

          <p className="border-t border-[#E8DDD0] pt-6 text-center text-sm font-medium text-[#5C6B64]">
            BY+ |{" "}
            <strong className="font-semibold text-[#14231E]">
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
