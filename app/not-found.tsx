import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "אופס, הקישור הזה יצא מהקווים",
  description:
    "העמוד שחיפשת לא נמצא ב-BY+, אבל אל דאגה – אנחנו כאן כדי להחזיר אותך למסלול בתוך 10 שניות. חפש עסק בנבחרת או שלח לנו המלצה לעסק חדש.",
  robots: {
    index: false,
    follow: true,
  },
};

const quickLinks = [
  {
    href: "/",
    title: "חזרה למדריך",
    text: "הדרך המהירה הביתה. חפשו עסק, שירות או בעל מקצוע בבאר יעקב.",
    accent: "from-[#4F6FE8] to-[#8B5CF6]",
  },
  {
    href: "/#join-byplus",
    title: "הפוך לשגריר",
    text: "חיפשת עסק ספציפי והוא לא פה? אל תיתן לו להישאר בחוץ. שלח לנו המלצה ונדאג להכניס אותו.",
    accent: "from-[#2DD4BF] to-[#4F6FE8]",
  },
  {
    href: "/contact",
    title: "דווח על תקלה",
    text: "מצאת באג או קישור שבור? דברו איתנו ונתקן את זה לפני שתספור עד 10.",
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
          <header className="space-y-4 rounded-3xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.28)] sm:px-8 sm:py-10">
            <p className="by-fade-up text-sm font-semibold tracking-wide text-[#4F6FE8]">
              קוד 404 // יצאת מהמסלול
            </p>
            <h1 className="by-fade-up-2 max-w-3xl text-4xl font-semibold leading-tight text-[#EEF0FF] sm:text-5xl">
              נראה שהגעת למקום שעדיין לא קיים במפה.
            </h1>
            <p className="by-fade-up-3 max-w-2xl text-base leading-8 text-[#9DA3C8] sm:text-lg">
              הקישור אולי שבור, אבל המטרה שלנו עדיין שלמה: למצוא לך עסק ב-10
              שניות. איך ממשיכים?
            </p>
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
            aria-labelledby="not-found-partnerships"
            className="rounded-2xl border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.06)] px-5 py-4 sm:px-6"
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
                  אנחנו יודעים להקים גרסה מותאמת של BY+ (White-Label) גם לעיר
                  שלכם. בואו נדבר טכנולוגיה.
                </p>
              </div>
              <Link
                href="/partnerships"
                className="inline-flex shrink-0 justify-center rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.2)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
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
