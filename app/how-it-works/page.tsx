import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";

const PAGE_PATH = "/how-it-works";
const PAGE_TITLE = "איך BY+ עובד? | באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "הסבר קצר וברור על הופעה חינמית ב־BY+, בדיקה ידנית של עסקים, בעלי מקצוע ונותני שירותים מקומיים, ומה מקבלים בכרטיס בסיסי.";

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
    text: "בעל עסק, נותן שירות או תושב ממליץ ממלא טופס קצר עם שם, תחום, אזור פעילות ודרכי יצירת קשר.",
  },
  {
    title: "בודקים ידנית",
    text: "כל פנייה נקראת לפני פרסום. בודקים שהמידע ברור, שימושי ורלוונטי לתושבי באר יעקב והסביבה.",
  },
  {
    title: "מפרסמים כרטיס",
    text: "אם העסק או נותן השירות מתאים למאגר, עולה כרטיס בסיסי עם פרטי קשר, וואטסאפ, ניווט וקישור לשיתוף.",
  },
];

const includedInFreeListing = [
  "שם, תחום פעילות ותיאור קצר",
  "פרטי קשר וכפתור וואטסאפ ישיר",
  "ניווט מהיר לבית העסק או לאזור הפעילות",
  "קישור לשיתוף הכרטיס בקבוצות וואטסאפ",
  "ערכת פרסום מוכנה עם טקסטים ונכסי שיתוף",
  "עמוד ציבורי עם כתובת קבועה שאפשר לשתף ולחזור אליה",
];

const tenSecondHighlights = [
  "הופעה בסיסית בחינם",
  "בדיקה ידנית לפני פרסום",
  "כרטיס עם וואטסאפ, ניווט ושיתוף",
  "מיזם עצמאי — לא שירות עירוני",
];

const notInDirectory = [
  "עסקים שלא נבדקו או שהמידע שלהם לא ברור",
  "פרסומות ממומנות שמתחזות להמלצה",
  "דירוגים, ביקורות או נתונים שלא אומתו",
  "תוכן שלא רלוונטי לתושבי באר יעקב והסביבה",
];

const faqItems = [
  {
    question: "האם ההופעה הבסיסית באמת בחינם?",
    answer:
      "כן. כרטיס בסיסי ב־BY+ הוא בחינם לאחר בדיקה ואישור. בעתיד ייתכנו מסלולי חשיפה אופציונליים, אבל הם לא יחליפו את הכרטיס הבסיסי.",
  },
  {
    question: "תוך כמה זמן הכרטיס עולה לאתר?",
    answer:
      "אין התחייבות לזמן קבוע. המטרה היא לאשר נכון ולא מהר מדי. אם חסרים פרטים, נחזור לבעל העסק, לנותן השירות או למי שהמליץ.",
  },
  {
    question: "אפשר לעדכן פרטים אחרי שהכרטיס עלה?",
    answer:
      "כן. אם שעות, טלפון, כתובת או תיאור השתנו — אפשר לשלוח עדכון לבדיקה דרך עמוד ההצטרפות.",
  },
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
          <header className="overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.32)] sm:p-8">
            <p className="text-sm font-semibold text-[#2DD4BF]">
              BY+ | באר יעקב פלוס
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              איך BY+ עובד?
            </h1>

            <p className="mt-4 text-base leading-8 text-[#9DA3C8] sm:text-lg">
              <TextHighlight>
                הופעה בסיסית בחינם
              </TextHighlight>{" "}
              לעסקים מקומיים, נותני שירותים ובעלי מקצוע בבאר יעקב והסביבה.
              בלי דמי הצטרפות, בלי דמי מנוי, ובלי להעלות כרטיס לאתר לפני בדיקה
              ידנית.
            </p>

            <p className="mt-3 text-sm leading-7 text-[#9DA3C8]">
              BY+ התחיל כמדריך עסקים מקומי, ומתרחב בהדרגה גם לכלים קצרים ושימושיים לתושבים ולעסקים.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/join?source=how-it-works-hero"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק / המלצה
              </Link>

              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                כל העסקים שעלו
              </Link>
            </div>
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
                  <PublicIcon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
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
              BY+ הוא פורטל מקומי פרטי ועצמאי לבאר יעקב. המאגר נבנה לאט
              ובאחריות, ומציג עסקים, נותני שירותים ובעלי מקצוע שעברו בדיקה ידנית
              לפני פרסום, לצד כלים קצרים שימושיים לתושבים ולעסקים.
            </p>
            <p>
              המטרה פשוטה: לתת לתושבים תשובה ברורה ב־10 שניות — בלי לטבוע
              בפוסטים, תגובות וקבוצות.
            </p>
          </section>

          <section aria-labelledby="join-flow" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                איך מצטרפים?
              </p>
              <h2
                id="join-flow"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                שלושה שלבים פשוטים
              </h2>
              <p className="text-base leading-7 text-[#9DA3C8]">
                כל עסק או נותן שירות יכול להגיש פרטים{" "}
                <TextHighlight>
                  לבדיקה ידנית
                </TextHighlight>
                . אם מתאים למאגר, יעלה כרטיס בסיסי עם{" "}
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
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-[#2DD4BF]">
                    <PublicIcon
                      name={getJoinStepIcon(index)}
                      className="h-4 w-4"
                    />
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
                href="/join?source=how-it-works-steps"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(79,111,232,0.22)] transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק / המלצה
              </Link>
              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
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
              הכרטיס הבסיסי בנוי כדי לתת לתושב להגיע לעסק או לנותן השירות במהירות,
              ולעסק או לנותן השירות להופיע נקי ומסודר במקום אחד.
            </p>
            <ul className="space-y-3 text-sm leading-7 text-[#C9FFF7]">
              {includedInFreeListing.map((item) => (
                <li key={item} className="flex gap-2">
                  <PublicIcon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
                  <span className="text-[#E8EBFF]">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="promo-kit-tool"
            className="rounded-2xl border border-[rgba(126,139,230,0.22)] bg-[#11172B] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <p className="text-sm font-semibold text-[#2DD4BF]">
              ערכת פרסום
            </p>
            <h2
              id="promo-kit-tool"
              className="mt-2 text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              לא רק כרטיס - גם כלי שיתוף
            </h2>
            <p className="mt-2 leading-7 text-[#9DA3C8]">
              עסק או נותן שירות שאושר ל־BY+ מקבל עמוד ערכת פרסום עם הודעות מוכנות, קישורים ותמונות שיתוף שאפשר לפתוח ולשמור.
            </p>
            <p className="mt-3 text-sm leading-7 text-[#9DA3C8]">
              <Link
                href="/tools/business-promo-kit"
                className="font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
              >
                מה כוללת ערכת הפרסום?
              </Link>
            </p>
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
              כל בקשה נקראת ידנית לפני פרסום. בודקים שהעסק או נותן השירות רלוונטי
              לבאר יעקב, שהפרטים ברורים, ושהקטגוריה והתיאור משקפים את מה שניתן בפועל.
              אם משהו לא מסתדר — חוזרים לבעל העסק לפני שהכרטיס עולה לאוויר.
            </p>
          </section>

          <section
            aria-labelledby="faq"
            className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                לפני שפונים
              </p>
              <h2
                id="faq"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                שאלות שחוזרות
              </h2>
            </div>

            <div className="grid gap-3">
              {faqItems.map((item) => (
                <div
                  key={item.question}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-4"
                >
                  <h3 className="text-sm font-semibold text-[#EEF0FF]">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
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
                  </span>{" "}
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
                לא שירות עירוני של עיריית באר יעקב
              </strong>{" "}
              ואינו קשור אליה. זהו מיזם פרטי ועצמאי שנבנה עבור התושבים, עם דגש
              על איכות המידע ועל אמון מקומי.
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
              עסקים שירצו נראות מתקדמת יותר — אתר, דף נחיתה, אפליקציה,
              אוטומציה, AI או נכסי שיתוף — יוכלו לפנות ל־
              <a
                href="https://studio-haim.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold text-[#EEF0FF] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#2DD4BF]"
              >
                Studio Haim
              </a>{" "}
              לשירותים משלימים. זה מסלול נפרד, אופציונלי, ואינו תנאי להופעה
              ב־BY+.
            </p>
          </section>

          <section
            aria-labelledby="final-join"
            className="grid gap-4 rounded-3xl border border-[rgba(79,111,232,0.28)] bg-[linear-gradient(140deg,rgba(79,111,232,0.12),rgba(45,212,191,0.08))] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                מוכנים להגיש?
              </p>
              <h2
                id="final-join"
                className="text-2xl font-black leading-tight text-[#EEF0FF]"
              >
                שלחו עסק לבדיקה
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                בעל עסק, נותן שירות או תושב ממליץ — אותו טופס, אותה בדיקה ידנית.
              </p>
            </div>

            <Link
              href="/join?source=how-it-works-bottom"
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              הוספת עסק / המלצה
            </Link>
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

function getJoinStepIcon(index: number) {
  if (index === 0) {
    return "plus-circle";
  }
  if (index === 1) {
    return "shield-check";
  }
  return "badge-check";
}
