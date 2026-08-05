import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, buildStaticFaqJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

const PAGE_PATH = "/how-it-works";
const PAGE_TITLE = "איך BY+ עובד? | באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "הסבר על תהליך ההצטרפות ל-BY+ באר יעקב פלוס - מדריך מקומי עצמאי לעסקים ונותני שירות בבאר יעקב. בדיקה ידנית, הופעה חינמית ואימות פרטים.";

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
  "מיזם עצמאי, לא שירות עירוני",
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
      "כן. אם שעות, טלפון, כתובת או תיאור השתנו, אפשר לשלוח עדכון לבדיקה דרך עמוד ההצטרפות.",
  },
];

export default function HowItWorksPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "איך זה עובד", url: "/how-it-works" },
  ]);
  const faqJsonLd = buildStaticFaqJsonLd(faqItems, "/how-it-works");

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}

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
                BY+ · באר יעקב פלוס
              </span>

              <h1 className="text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
                איך BY+ עובד?
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                <TextHighlight>הופעה בסיסית בחינם</TextHighlight> לעסקים מקומיים,
                נותני שירותים ובעלי מקצוע בבאר יעקב והסביבה. בלי דמי הצטרפות,
                בלי דמי מנוי, ובלי להעלות כרטיס לאתר לפני בדיקה ידנית.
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
                  חפשו עסק מקומי
                </Link>

                <Link
                  href="/join?source=how-it-works-hero"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="plus-circle" className="h-4 w-4 text-[#0F8F83]" />
                  הוספת עסק לבדיקה
                </Link>
              </div>

              {/* AI Answer Block / מענה מהיר */}
              <div className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 shadow-[0_10px_24px_rgba(15,143,131,0.06)] space-y-3">
                <h2 className="text-sm font-black text-[#0F766E] flex items-center gap-2">
                  <PublicIcon name="shield-check" className="h-4 w-4" />
                  מדריך מהיר (איך BY+ עובד)
                </h2>
                <p className="text-sm leading-7 text-[#43534C]">
                  עסקים ותושבים יכולים לשלוח פרטים לבדיקה דרך האתר. צוות המיזם בודק ידנית ומאמת את המידע מול בעלי העסקים, מסדר כרטיס עסק ברור ונוח לשיתוף, ורק לאחר אישור מפרסם אותו במאגר.
                </p>
              </div>
            </div>
          </header>

          <section
            aria-labelledby="ten-second-summary"
            className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.06)] sm:p-6"
          >
            <h2
              id="ten-second-summary"
              className="text-sm font-bold tracking-[0.18em] text-[#0F766E]"
            >
              ב־10 שניות:
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {tenSecondHighlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm leading-6 text-[#14231E]"
                >
                  <PublicIcon
                    name="check"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F8F83]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="what-is-byplus"
            className="space-y-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 leading-7 text-[#4F5F58] shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <h2
              id="what-is-byplus"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              מה זה BY+?
            </h2>
            <p>
              BY+ הוא פורטל מקומי פרטי ועצמאי לבאר יעקב. המאגר נבנה לאט
              ובאחריות, ומציג עסקים, נותני שירותים ובעלי מקצוע שעברו בדיקה ידנית
              לפני פרסום, לצד כלים קצרים שימושיים לתושבים ולעסקים.
            </p>
            <p>
              המטרה פשוטה: לתת לתושבים תשובה ברורה ב־10 שניות, בלי לטבוע
              בפוסטים, תגובות וקבוצות.
            </p>
          </section>

          <section aria-labelledby="join-flow" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">איך מצטרפים?</p>
              <h2
                id="join-flow"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלושה שלבים פשוטים
              </h2>
              <p className="text-base leading-7 text-[#4F5F58]">
                כל עסק או נותן שירות יכול להגיש פרטים{" "}
                <TextHighlight>לבדיקה ידנית</TextHighlight>. אם מתאים למאגר,
                יעלה כרטיס בסיסי עם{" "}
                <strong className="font-semibold text-[#14231E]">
                  פרטי קשר, וואטסאפ, ניווט ושיתוף
                </strong>
                .
              </p>
            </div>

            <ol className="grid gap-3 md:grid-cols-3">
              {joinSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)]"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#0F8F83] text-white">
                    <PublicIcon
                      name={getJoinStepIcon(index)}
                      className="h-4 w-4"
                    />
                  </div>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    שלב {index + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-black text-[#14231E]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#4F5F58]">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/join?source=how-it-works-steps"
                className="inline-flex min-h-10 items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-bold text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                הוספת עסק / המלצה
              </Link>
              <Link
                href="/businesses"
                className="inline-flex min-h-10 items-center justify-center rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                לכל העסקים שעלו ל־BY+
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="free-listing"
            className="space-y-4 overflow-hidden rounded-[1.75rem] border border-[#DDE9DF] bg-[linear-gradient(135deg,#FFFEFA_0%,#F5FBF7_100%)] p-6 shadow-[0_22px_55px_rgba(15,143,131,0.10)] sm:p-8"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#BCE0D2] bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#0F766E]">
              <PublicIcon name="gift" className="h-3.5 w-3.5" />
              הופעה בסיסית · חינם
            </span>
            <h2
              id="free-listing"
              className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
            >
              מה מקבלים בכרטיס בסיסי?
            </h2>
            <p className="leading-8 text-[#4F5F58]">
              הכרטיס הבסיסי בנוי כדי לתת לתושב להגיע לעסק או לנותן השירות
              במהירות, ולעסק או לנותן השירות להופיע נקי ומסודר במקום אחד.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {includedInFreeListing.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-2.5 text-sm leading-6 text-[#14231E]"
                >
                  <PublicIcon
                    name="check"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F8F83]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="promo-kit-tool"
            className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                <PublicIcon name="send" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                  ערכת פרסום
                </p>
                <h2
                  id="promo-kit-tool"
                  className="text-2xl font-black leading-tight text-[#14231E]"
                >
                  לא רק כרטיס · גם כלי שיתוף
                </h2>
              </div>
            </div>
            <p className="mt-3 leading-7 text-[#4F5F58]">
              עסק או נותן שירות שאושר ל־BY+ מקבל עמוד ערכת פרסום עם הודעות
              מוכנות, קישורים ותמונות שיתוף שאפשר לפתוח ולשמור.
            </p>
            <Link
              href="/tools/business-promo-kit"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
            >
              מה כוללת ערכת הפרסום?
              <PublicIcon name="external-link" className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section
            aria-labelledby="manual-review"
            className="space-y-3 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] p-5 shadow-[0_14px_32px_rgba(154,101,4,0.06)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFE9B0] text-[#9A6504]">
                <PublicIcon name="shield-check" className="h-5 w-5" />
              </span>
              <h2
                id="manual-review"
                className="text-2xl font-black leading-tight text-[#7A4F03]"
              >
                מה נבדק ידנית?
              </h2>
            </div>
            <p className="leading-7 text-[#4F5F58]">
              כל בקשה נקראת ידנית לפני פרסום. בודקים שהעסק או נותן השירות
              רלוונטי לבאר יעקב, שהפרטים ברורים, ושהקטגוריה והתיאור משקפים את
              מה שניתן בפועל. אם משהו לא מסתדר, חוזרים לבעל העסק לפני שהכרטיס
              עולה לאוויר.
            </p>
          </section>

          <section
            aria-labelledby="faq"
            className="space-y-4 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">לפני שפונים</p>
              <h2
                id="faq"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שאלות שחוזרות
              </h2>
            </div>

            <div className="grid gap-3">
              {faqItems.map((item) => (
                <div
                  key={item.question}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-4"
                >
                  <h3 className="text-sm font-bold text-[#14231E]">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#4F5F58]">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="not-in-byplus" className="space-y-4">
            <h2
              id="not-in-byplus"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              מה לא יופיע באתר?
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {notInDirectory.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-[#EEE5D8] bg-[#FFFEFA] p-4 text-sm leading-7 text-[#4F5F58] shadow-[0_8px_18px_rgba(90,64,28,0.05)]"
                >
                  <span
                    aria-hidden="true"
                    className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FCEAD5] text-[#9A6504]"
                  >
                    ×
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="future-paid"
            className="space-y-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 leading-7 text-[#4F5F58] shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <h2
              id="future-paid"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              מה יכול להיות בתשלום בעתיד?
            </h2>
            <p>
              ההופעה הבסיסית ב־BY+ נשארת חינמית. בעתיד ייתכן שיתווספו מסלולי
              חשיפה אופציונליים, למשל הבלטה של עסק או הופעה מודגשת בקטגוריה,
              והם יסומנו בשקיפות מלאה ולא יחליפו את ההופעה הבסיסית.
            </p>
          </section>

          <section
            aria-labelledby="independence"
            className="space-y-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 sm:p-6"
          >
            <h2
              id="independence"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              BY+ הוא מיזם עצמאי
            </h2>
            <p className="leading-7 text-[#4F5F58]">
              BY+ הוא{" "}
              <strong className="font-semibold text-[#14231E]">
                לא שירות עירוני של עיריית באר יעקב
              </strong>{" "}
              ואינו קשור אליה. זהו מיזם פרטי ועצמאי שנבנה עבור התושבים, עם דגש
              על איכות המידע ועל אמון מקומי.
            </p>
          </section>

          <section
            aria-labelledby="studio-haim"
            className="space-y-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 leading-7 text-[#4F5F58] shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <h2
              id="studio-haim"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              ושירותים משלימים?
            </h2>
            <p>
              עסקים שירצו נראות מתקדמת יותר (אתר, דף נחיתה, אפליקציה, אוטומציה,
              AI או נכסי שיתוף) יוכלו לפנות ל־
              <a
                href="https://studio-haim.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                Studio Haim
              </a>{" "}
              לשירותים משלימים. זה מסלול נפרד, אופציונלי, ואינו תנאי להופעה
              ב־BY+.
            </p>
          </section>

          <section
            aria-labelledby="final-join"
            className="by-card--raised grid gap-4 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFF7EA] p-6 shadow-[0_18px_44px_rgba(90,64,28,0.08)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#9A6504]">מוכנים להגיש?</p>
              <h2
                id="final-join"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלחו עסק לבדיקה
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                בעל עסק, נותן שירות או תושב ממליץ · אותו טופס, אותה בדיקה ידנית.
              </p>
            </div>

            <Link
              href="/join?source=how-it-works-bottom"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
            >
              הוספת עסק / המלצה
            </Link>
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

function getJoinStepIcon(index: number) {
  if (index === 0) {
    return "plus-circle";
  }
  if (index === 1) {
    return "shield-check";
  }
  return "badge-check";
}
