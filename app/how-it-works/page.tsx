import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { SITE_URL } from "@/lib/share-links";

const PAGE_PATH = "/how-it-works";
const PAGE_TITLE = "איך BY+ עובד? | באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "הסבר קצר וברור על הופעה חינמית ב־BY+, בדיקה ידנית של עסקים מקומיים, ומה מקבלים בכרטיס עסק בסיסי.";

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
        alt: "BY+ באר יעקב פלוס - איך זה עובד",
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

const joinSteps = [
  {
    title: "מגישים פרטים",
    text: "בעל עסק או תושב ממליץ ממלא טופס קצר עם פרטי העסק — שם, תחום, אזור פעילות ודרכי יצירת קשר.",
  },
  {
    title: "אנחנו בודקים ידנית",
    text: "כל בקשה עוברת בדיקה אישית. מוודאים שהעסק מקומי, שהמידע מדויק ושיש לו ערך אמיתי לתושבי באר יעקב והסביבה.",
  },
  {
    title: "העסק עולה לאוויר",
    text: "אם העסק מתאים למאגר, מקימים לו כרטיס בסיסי עם פרטי קשר, וואטסאפ, ניווט וקישור לשיתוף — והוא מצטרף לנבחרת BY+.",
  },
];

const includedInFreeListing = [
  "שם העסק, תחום פעילות ותיאור קצר",
  "פרטי קשר וכפתור וואטסאפ ישיר",
  "ניווט מהיר בווייז או בגוגל מפות",
  "קישור לשיתוף הכרטיס בקבוצות וואטסאפ",
  "עמוד ציבורי שיכול להופיע בחיפושים מקומיים בגוגל.",
];

const tenSecondHighlights = [
  "הופעה בסיסית בחינם",
  "בדיקה ידנית לפני פרסום",
  "כרטיס עם וואטסאפ, ניווט ושיתוף",
  "BY+ הוא מיזם עצמאי, לא אתר עירייה רשמי",
];

const notInDirectory = [
  "עסקים שלא נבדקו או לא אישרו את הפרטים שלהם",
  "פרסומות ממומנות מוסוות כתוכן",
  "דירוגים, ביקורות או דאטה שלא אומת",
  "תוכן שאינו רלוונטי לתושבי באר יעקב והסביבה",
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <header className="space-y-3">
            <p className="text-sm font-semibold text-[#2DD4BF]">
              BY+ | באר יעקב פלוס
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-[#EEF0FF] sm:text-5xl">
              איך BY+ עובד?
            </h1>
            <p className="text-base leading-7 text-[#9DA3C8] sm:text-lg">
              <strong className="font-semibold text-[#EEF0FF]">
                הופעה בסיסית בחינם
              </strong>{" "}
              ל
              <strong className="font-semibold text-[#EEF0FF]">
                עסקים מקומיים בבאר יעקב
              </strong>
              , נותני שירותים ומקומות. אין דמי הצטרפות, אין דמי מנוי, ואין
              הפתעות.
            </p>
          </header>

          <section
            aria-labelledby="ten-second-summary"
            className="rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[linear-gradient(135deg,rgba(45,212,191,0.10),rgba(22,23,40,0.85))] p-4 shadow-[0_14px_40px_rgba(0,0,0,0.22)] sm:p-5"
          >
            <h2
              id="ten-second-summary"
              className="text-sm font-semibold tracking-[0.18em] text-[#2DD4BF]"
            >
              ב־10 שניות:
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {tenSecondHighlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm leading-6 text-[#E8EBFF]"
                >
                  <span aria-hidden="true" className="mt-0.5 text-[#2DD4BF]">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="what-is-byplus"
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <h2
              id="what-is-byplus"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              מה זה BY+?
            </h2>
            <p>
              BY+ הוא מדריך מקומי פרטי ועצמאי לבאר יעקב. המאגר נבנה לאט ובאחריות,
              ומציג עסקים, שירותים ובעלי מקצוע מקומיים שעברו בדיקה ידנית לפני
              פרסום.
            </p>
            <p>
              המטרה פשוטה: לתת לתושבים תשובה ברורה ב־10 שניות, בלי לטבוע בקבוצות
              פייסבוק ווואטסאפ.
            </p>
          </section>

          <section aria-labelledby="join-flow" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                איך עסק מצטרף?
              </p>
              <h2
                id="join-flow"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                שלושה שלבים פשוטים
              </h2>
              <p className="text-base leading-7 text-[#9DA3C8]">
                כל עסק יכול להגיש פרטים ל
                <strong className="font-semibold text-[#EEF0FF]">
                  בדיקה ידנית
                </strong>
                . אם העסק מתאים למאגר, יעלה לו כרטיס בסיסי עם{" "}
                <strong className="font-semibold text-[#EEF0FF]">
                  פרטי קשר, וואטסאפ, ניווט ושיתוף
                </strong>
                .
              </p>
            </div>
            <ol className="grid gap-3 md:grid-cols-3">
              {joinSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-sm font-semibold text-[#EEF0FF]">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-[#EEF0FF]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/#join-byplus"
                className="inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(79,111,232,0.24)] transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                להגשת עסק לבדיקה
              </Link>
              <Link
                href="/businesses"
                className="inline-flex rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                לכל העסקים שעלו ל־BY+
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="free-listing"
            className="space-y-4 rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.18),transparent_38%),linear-gradient(135deg,rgba(79,111,232,0.18),rgba(22,23,40,0.88))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.28)] sm:p-7"
          >
            <p className="w-fit rounded-full border border-[rgba(45,212,191,0.34)] bg-[rgba(13,14,26,0.55)] px-3 py-1 text-xs font-semibold text-[#BFFEF4]">
              הופעה בסיסית — חינם
            </p>
            <h2
              id="free-listing"
              className="text-2xl font-semibold leading-tight text-white sm:text-3xl"
            >
              מה מקבלים בכרטיס בסיסי?
            </h2>
            <p className="leading-8 text-[#E8EBFF]">
              הכרטיס הבסיסי בנוי כדי לתת לתושב להגיע לעסק במהירות, ולעסק להופיע
              נקי ומסודר במקום אחד.
            </p>
            <ul className="space-y-3 text-sm leading-7 text-[#C9FFF7]">
              {includedInFreeListing.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="mt-0.5 text-[#2DD4BF]">
                    ✓
                  </span>
                  <span className="text-[#E8EBFF]">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="manual-review"
            className="space-y-3 rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] p-5 sm:p-6"
          >
            <h2
              id="manual-review"
              className="text-2xl font-semibold leading-tight text-[#FBBF24]"
            >
              מה נבדק ידנית?
            </h2>
            <p className="leading-7 text-[#EEF0FF]">
              כל בקשה נקראת ידנית לפני פרסום. בודקים שהעסק מקומי, שהפרטים נכונים,
              ושהקטגוריה והתיאור משקפים את מה שהעסק באמת עושה. אם משהו לא מסתדר
              — חוזרים לבעל העסק לפני שהכרטיס עולה לאוויר.
            </p>
          </section>

          <section aria-labelledby="not-in-byplus" className="space-y-4">
            <h2
              id="not-in-byplus"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              מה לא יופיע באתר?
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {notInDirectory.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 text-sm leading-7 text-[#9DA3C8]"
                >
                  <span aria-hidden="true" className="ml-2 text-[#94A3B8]">
                    ×
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="future-paid"
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <h2
              id="future-paid"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              מה יכול להיות בתשלום בעתיד?
            </h2>
            <p>
              ההופעה הבסיסית ב־BY+ נשארת חינמית. בעתיד ייתכן שיתווספו מסלולי
              חשיפה אופציונליים — למשל הבלטה של עסק או הופעה מודגשת בקטגוריה —
              והם יסומנו בשקיפות מלאה ולא יחליפו את ההופעה הבסיסית.
            </p>
          </section>

          <section
            aria-labelledby="independence"
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[rgba(255,255,255,0.04)] p-5 sm:p-6"
          >
            <h2
              id="independence"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              BY+ הוא מיזם עצמאי
            </h2>
            <p className="leading-7 text-[#9DA3C8]">
              BY+ הוא{" "}
              <strong className="font-semibold text-[#EEF0FF]">
                לא אתר רשמי של עיריית באר יעקב
              </strong>
              {" "}ואינו קשור אליה. זהו מיזם פרטי ועצמאי שנבנה על ידי תושבים,
              עבור תושבים, עם דגש על איכות המידע ועל אמון מקומי.
            </p>
          </section>

          <section
            aria-labelledby="studio-haim"
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] sm:p-6"
          >
            <h2
              id="studio-haim"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              ושירותים משלימים?
            </h2>
            <p>
              ההופעה הבסיסית ב־BY+ נשארת חינמית. עסקים שירצו נראות מתקדמת יותר —
              אתר, דף נחיתה, אפליקציה, אוטומציה, AI או נכסי שיתוף — יוכלו לפנות
              ל־
              <a
                href="https://studio-haim.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold text-[#EEF0FF] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#2DD4BF]"
              >
                Studio Haim
              </a>
              {" "}לשירותים משלימים. זה מסלול נפרד ולא תנאי להופעה ב־BY+.
            </p>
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
