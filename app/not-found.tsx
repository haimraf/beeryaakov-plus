import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "אופס, הקישור הזה יצא מהקווים | BY+ באר יעקב פלוס",
  description:
    "העמוד שחיפשת לא נמצא ב־BY+, אבל אפשר לחזור למדריך, לחפש עסקים בבאר יעקב או לשלוח המלצה לעסק שחסר.",
  robots: {
    index: false,
    follow: true,
  },
};

const quickLinks = [
  {
    href: "/",
    title: "חזרה למדריך",
    text: "חפשו עסק, שירות או בעל מקצוע בבאר יעקב — מהר, נקי ומסודר.",
    accent: "from-[#4F6FE8] to-[#8B5CF6]",
  },
  {
    href: "/businesses",
    title: "כל העסקים",
    text: "עברו לרשימת העסקים שכבר עלו ל־BY+ ונבדקו ידנית לפני פרסום.",
    accent: "from-[#2DD4BF] to-[#4F6FE8]",
  },
  {
    href: "/join?source=not-found",
    title: "עסק חסר?",
    text: "חיפשתם עסק והוא לא כאן? שלחו המלצה או הגישו עסק לבדיקה.",
    accent: "from-[#FBBF24] to-[#F97316]",
  },
];

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="relative mx-auto w-full max-w-4xl px-4 py-12 sm:px-8 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -right-[10%] top-[5%] h-72 w-72 rounded-full bg-[#4F6FE8] opacity-20 mix-blend-screen blur-[120px] [animation:pulse_5s_ease-in-out_infinite]" />
          <div
            className="absolute -bottom-[10%] -left-[10%] h-80 w-80 rounded-full bg-[#2DD4BF] opacity-15 mix-blend-screen blur-[120px] [animation:pulse_6s_ease-in-out_infinite]"
            style={{ animationDelay: "1.5s" }}
          />
        </div>

        <article className="space-y-8">
          <header className="space-y-5 overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.18)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] px-5 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)] sm:px-8 sm:py-10">
            <p className="by-fade-up text-sm font-semibold tracking-wide text-[#4F6FE8]">
              קוד 404 // הקישור לא נמצא
            </p>

            <h1 className="by-fade-up-2 max-w-3xl text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              נראה שהגעתם לעמוד שעדיין לא קיים.
            </h1>

            <p className="by-fade-up-3 max-w-2xl text-base leading-8 text-[#9DA3C8] sm:text-lg">
              יכול להיות שהקישור השתנה, נמחק או שעסק עדיין לא עלה למאגר. אפשר
              לחזור למדריך, לעבור לכל העסקים, או לשלוח לנו עסק שחסר לבדיקה.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link
                href="/"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                חזרה לעמוד הבית
              </Link>

              <Link
                href="/join?source=not-found-hero"
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק / המלצה
              </Link>
            </div>
          </header>

          <ul className="grid gap-3 md:grid-cols-3">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group relative block h-full overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-5 transition hover:-translate-y-0.5 hover:border-[rgba(99,108,200,0.4)] hover:shadow-[0_18px_45px_rgba(0,0,0,0.28)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-l ${link.accent}`}
                  />
                  <h2 className="text-lg font-semibold leading-7 text-[#EEF0FF] transition group-hover:text-white">
                    {link.title}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                    {link.text}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <section
            aria-labelledby="not-found-help"
            className="rounded-2xl border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.06)] px-5 py-4 sm:px-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2
                  id="not-found-help"
                  className="text-lg font-semibold text-[#EEF0FF]"
                >
                  הקישור שבור או חסר עסק?
                </h2>
                <p className="text-sm leading-7 text-[#9DA3C8]">
                  אם הגעתם לכאן מקישור ישן, אפשר לדווח לנו. אם חיפשתם עסק
                  שלא מופיע — שלחו אותו לבדיקה דרך עמוד ההצטרפות.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Link
                  href="/join?source=not-found-help"
                  className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.2)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                >
                  שליחת עסק לבדיקה
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex justify-center rounded-xl border border-[rgba(99,108,200,0.36)] bg-[#1C1E33] px-4 py-2.5 text-sm font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                >
                  דיווח על קישור שבור
                </Link>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="not-found-partnerships"
            className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-4 sm:px-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2
                  id="not-found-partnerships"
                  className="text-lg font-semibold text-[#EEF0FF]"
                >
                  מייצגים רשות, מועצה או קהילה חכמה?
                </h2>
                <p className="text-sm leading-7 text-[#9DA3C8]">
                  אפשר להקים גרסה מותאמת של BY+ לעיר או קהילה אחרת, דרך מסלול
                  שיתופי פעולה נפרד.
                </p>
              </div>
              <Link
                href="/partnerships"
                className="inline-flex shrink-0 justify-center rounded-xl border border-[rgba(99,108,200,0.36)] bg-[#1C1E33] px-4 py-2.5 text-sm font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                לדף שיתופי הפעולה
              </Link>
            </div>
          </section>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
