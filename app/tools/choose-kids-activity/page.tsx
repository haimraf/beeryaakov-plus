import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

const PAGE_PATH = "/tools/choose-kids-activity";
const PAGE_TITLE = "איך לבדוק חוג לילדים בבאר יעקב | BY+";
const PAGE_DESCRIPTION =
  "צ׳קליסט קצר לתושבי באר יעקב: מה לבדוק לפני שפונים לחוג או פעילות לילדים, אילו שאלות לשאול ואיך לשמור מידע מסודר.";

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
        alt: "BY+ באר יעקב פלוס - איך לבדוק חוג לילדים",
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
  "בדקו מה סוג הפעילות ולמי היא מיועדת",
  "בדקו גילאים, מיקום וזמני פעילות",
  "בדקו אם יש דרך קשר ברורה",
  "בדקו אם יש מידע על עלות, ניסיון או מפגש היכרות",
  "שמרו קישור או פרטי קשר כדי להשוות בצורה מסודרת",
];

const questionsToAsk = [
  "מה כולל החוג או הפעילות?",
  "מה גודל הקבוצה?",
  "איפה ומתי הפעילות מתקיימת?",
  "האם אפשר להגיע לשיעור ניסיון או לשיחת היכרות?",
  "מה מדיניות ביטול או שינוי?",
];

const decisionCheckItems = [
  "מה הפרטים שכבר בדקתי?",
  "מה אני עדיין מניח/ה ולא יודע/ת בוודאות?",
  "איזו שאלה אחת כדאי לשאול לפני שסוגרים?",
  "מה הצעד הבא - הודעה, שיחה, בקשת מחיר או שמירת הכרטיס?",
];

export default function ChooseKidsActivityPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כלים לתושבים ולעסקים", url: "/tools" },
    { name: "צ׳קליסטים לשירותי ילדים ומשפחה", url: "/tools/family-kids" },
    { name: "איך לבדוק חוג לילדים", url: PAGE_PATH },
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
            <Link
              href="/tools/family-kids"
              className="underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#14231E]"
            >
              צ׳קליסטים לשירותי ילדים ומשפחה
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-[#14231E]">איך לבדוק חוג לילדים</span>
          </nav>

          <header className="overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
            <p className="text-sm font-semibold text-[#0F8F83]">
              BY+ | צ׳קליסט לתושב
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
              איך לבדוק חוג או פעילות לילדים?
            </h1>

            <p className="mt-4 text-base leading-8 text-[#5C6B64] sm:text-lg">
              מחפשים חוג לילדים בבאר יעקב או פעילות שמתאימה למשפחה? הצ׳קליסט
              הזה לא מחליף שיקול דעת אישי, אבל הוא יכול לעזור{" "}
              <TextHighlight>לבדוק פרטים חשובים</TextHighlight> לפני שפונים.
            </p>
          </header>

          <section
            aria-labelledby="before-contact"
            className="space-y-4 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">שלב 1</p>
              <h2
                id="before-contact"
                className="text-2xl font-semibold leading-tight text-[#14231E]"
              >
                לפני שפונים
              </h2>
            </div>
            <ul className="space-y-3">
              {beforeContactItems.map((item) => (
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
            aria-labelledby="questions-to-ask"
            className="space-y-4 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">שלב 2</p>
              <h2
                id="questions-to-ask"
                className="text-2xl font-semibold leading-tight text-[#14231E]"
              >
                שאלות שכדאי לשאול
              </h2>
            </div>
            <ul className="space-y-3">
              {questionsToAsk.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4 text-sm leading-7 text-[#43534C]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                    <PublicIcon name="help-circle" className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="decision-check"
            className="space-y-3 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#9AA9FF]">
                עצירה קצרה
              </p>
              <h2
                id="decision-check"
                className="text-xl font-semibold leading-tight text-[#14231E]"
              >
                רגע לפני שסוגרים
              </h2>
              <p className="text-sm leading-7 text-[#43534C]">
                לפני שמחליטים, כדאי לעצור רגע ולבדוק מה יודעים בוודאות, מה
                עדיין מניחים, ומה חסר כדי לקבל החלטה רגועה ומסודרת.
              </p>
            </div>
            <ul className="space-y-2">
              {decisionCheckItems.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-7 text-[#43534C]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F8F83]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="how-byplus-helps"
            className="space-y-3 rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] p-5 shadow-[0_18px_44px_rgba(15,143,131,0.10)] sm:p-6"
          >
            <p className="text-sm font-semibold text-[#0F8F83]">
              איך BY+ עוזר?
            </p>
            <h2
              id="how-byplus-helps"
              className="text-2xl font-semibold leading-tight text-[#14231E]"
            >
              כל המידע במקום אחד מסודר
            </h2>
            <p className="text-sm leading-7 text-[#43534C]">
              כרטיס BY+ יכול לרכז פרטי קשר, אזור שירות, קישור, שעות או זמינות
              ואפשרויות שיתוף - כדי שיהיה קל לחזור למידע בלי לחפש מחדש בקבוצות.
            </p>
          </section>

          <section
            aria-labelledby="checklist-actions"
            className="grid gap-4 rounded-3xl border border-[#E8D6A8] bg-[#FFF7EA] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F8F83]">
                מה אפשר לעשות עכשיו?
              </p>
              <h2
                id="checklist-actions"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                המשך מסודר
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <PublicIcon name="search" className="h-4 w-4" />
                חיפוש שירותים ב־BY+
              </Link>

              <Link
                href="/join?source=choose-kids-activity"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <PublicIcon name="plus-circle" className="h-4 w-4" />
                מכירים חוג או פעילות? המליצו לנו
              </Link>
            </div>
          </section>

          <p className="border-t border-[#E8DDD0] pt-6 text-center text-sm font-medium text-[#5C6B64]">
            BY+ |{" "}
            <strong className="font-semibold text-[#14231E]">
              שירותים מקומיים בצורה מסודרת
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
