import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, buildStaticFaqJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  title: "מי אנחנו | BY+ באר יעקב פלוס",
  description:
    "מידע על BY+ באר יעקב פלוס - מדריך מקומי עצמאי ופרטי לעסקים ונותני שירות בבאר יעקב. פרטים על המידע המאומת בבדיקה ידנית, המטרות והשירות לתושבי העיר.",
  alternates: { canonical: `${SITE_URL}/about` },
};

const howItWorksSteps = [
  {
    title: "מגישים",
    text: "תושב ממליץ על עסק, או בעל עסק מגיש פרטים לבדיקה דרך טופס ההצטרפות.",
  },
  {
    title: "בודקים",
    text: "המידע עובר בדיקה ידנית כדי לוודא שהוא ברור, רלוונטי ושימושי לתושבי באר יעקב והסביבה.",
  },
  {
    title: "מפרסמים",
    text: "עסק שאושר מקבל כרטיס מסודר עם פרטי קשר, ניווט, שיתוף ועדכון פרטים בעת הצורך.",
  },
];

const transparencyPoints = [
  {
    title: "יוזמה פרטית",
    text: "BY+ הוא מיזם עצמאי, ולא אתר עירייה או שירות עירוני.",
  },
  {
    title: "איכות לפני כמות",
    text: "לא כל עסק עולה אוטומטית. המטרה היא מאגר שימושי שאפשר לסמוך עליו.",
  },
  {
    title: "שקיפות מסחרית",
    text: "כרגע אין באתר פרסומות ממומנות. אם בעתיד יהיו מסלולי חשיפה, הם יסומנו בצורה ברורה.",
  },
];

const quickAnswers = [
  {
    question: "האם ההופעה הבסיסית עולה כסף?",
    answer: "לא. ההופעה הבסיסית ב־BY+ היא בחינם, לאחר בדיקה ואישור.",
  },
  {
    question: "האם כל עסק מתקבל?",
    answer: "לא אוטומטית. כל פנייה נבדקת ידנית כדי לשמור על מאגר אמין ונקי.",
  },
  {
    question: "האם זה אתר עירייה?",
    answer: "לא. זה מיזם פרטי ועצמאי שנבנה לטובת הקהילה המקומית.",
  },
];

export default function AboutPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "מי אנחנו", url: "/about" },
  ]);
  const faqJsonLd = buildStaticFaqJsonLd(quickAnswers, "/about");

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
                מי אנחנו?
              </h1>

              <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                BY+ הוא{" "}
                <strong className="font-semibold text-[#14231E]">
                  מדריך מקומי עצמאי
                </strong>
                , שנולד מתוך צורך פשוט: למצוא עסק, שירות או בעל מקצוע בבאר יעקב
                בלי לחכות לתשובה מזדמנת, בלי לגלול עשרות הודעות ובלי לנחש למי
                לפנות.
              </p>

              {/* AI Answer Block / מענה מהיר */}
              <div className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 shadow-[0_10px_24px_rgba(15,143,131,0.06)] space-y-3">
                <h2 className="text-sm font-black text-[#0F766E] flex items-center gap-2">
                  <PublicIcon name="shield-check" className="h-4 w-4" />
                  על המיזם בקצרה (מה זה BY+)
                </h2>
                <p className="text-sm leading-7 text-[#43534C]">
                  BY+ באר יעקב פלוס הוא מדריך מקומי עצמאי שמרכז עסקים ונותני שירות שרלוונטיים לתושבי באר יעקב. כל הכרטיסים במאגר נבדקים ידנית על מנת להציג מידע אמין, עדכני ומדויק בלבד.
                </p>
              </div>

              <div className="grid gap-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <p className="text-sm leading-7 text-[#43534C]">
                  מחפשים להוסיף עסק או לשלוח המלצה? אין צורך לשלוח הודעה,
                  הטופס נמצא בעמוד ההצטרפות.
                </p>
                <Link
                  href="/join?source=about-hero"
                  className="inline-flex min-h-10 items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  הוספת עסק / המלצה
                </Link>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold text-[#43534C]">
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-1.5 transition hover:-translate-y-0.5 hover:border-[#0F8F83]"
                >
                  <PublicIcon name="info" className="h-3.5 w-3.5 text-[#0F8F83]" />
                  איך זה עובד
                </Link>
                <Link
                  href="/for-businesses"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-1.5 transition hover:-translate-y-0.5 hover:border-[#0F8F83]"
                >
                  <PublicIcon name="shopping-bag" className="h-3.5 w-3.5 text-[#0F8F83]" />
                  לבעלי עסקים
                </Link>
                <Link
                  href="/businesses"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-1.5 transition hover:-translate-y-0.5 hover:border-[#0F8F83]"
                >
                  <PublicIcon name="search" className="h-3.5 w-3.5 text-[#0F8F83]" />
                  חיפוש עסקים
                </Link>
              </div>
            </div>
          </header>


          <section
            aria-labelledby="why-by-plus"
            className="space-y-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 leading-7 text-[#4F5F58] shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-6"
          >
            <h2
              id="why-by-plus"
              className="text-2xl font-black leading-tight text-[#14231E]"
            >
              למה BY+ קיים?
            </h2>

            <p>
              הרעיון פשוט: כשמישהו שואל “מישהו מכיר?”, התשובה כבר אמורה להיות
              מסודרת במקום אחד. במקום לאסוף המלצות ידנית בכל פעם מחדש, BY+
              מרכז עסקים ושירותים מקומיים בצורה ברורה, מהירה ונוחה לשיתוף.
            </p>

            <p>
              המאגר נבנה בהדרגה. עדיף עסק אחד מאומת ומדויק אחרי{" "}
              <TextHighlight>בדיקה ידנית</TextHighlight>, מאשר עשרות כרטיסים לא
              מעודכנים שלא באמת עוזרים לתושב שמחפש תשובה עכשיו.
            </p>

            <p>
              BY+ הוא מדריך עצמאי שנבנה כדי שתושבים יוכלו למצוא, לשתף ולחזור
              למידע גם מחר: עסק, כתובת, וואטסאפ, ניווט ושיתוף, במקום אחד.
            </p>
          </section>

          <section aria-labelledby="how-it-works" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                התהליך בקצרה
              </p>
              <h2
                id="how-it-works"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                איך זה עובד?
              </h2>
            </div>

            <ol className="grid gap-3 md:grid-cols-3">
              {howItWorksSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)]"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#0F8F83] text-white">
                    <PublicIcon
                      name={getAboutStepIcon(index)}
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
          </section>

          <section
            aria-labelledby="quick-answers"
            className="space-y-4 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                לפני שפונים
              </p>
              <h2
                id="quick-answers"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                תשובות קצרות לשאלות שחוזרות
              </h2>
            </div>

            <div className="grid gap-3">
              {quickAnswers.map((item) => (
                <div
                  key={item.question}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-4 shadow-[0_8px_18px_rgba(90,64,28,0.05)]"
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

            <p className="text-sm leading-7 text-[#43534C]">
              להסבר המלא על ההצטרפות, הבדיקה והפרסום אפשר לעבור לעמוד{" "}
              <Link
                href="/how-it-works"
                className="font-semibold text-[#0F8F83] underline decoration-[#0F8F83]/40 underline-offset-4 transition hover:text-[#0B766D]"
              >
                איך זה עובד
              </Link>
              .
            </p>
          </section>

          <section
            aria-labelledby="transparency"
            className="space-y-4 rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] p-5 shadow-[0_14px_32px_rgba(154,101,4,0.06)] sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFE9B0] text-[#9A6504]">
                <PublicIcon name="shield-check" className="h-5 w-5" />
              </span>
              <h2
                id="transparency"
                className="text-2xl font-black leading-tight text-[#7A4F03]"
              >
                שקיפות מעל הכל
              </h2>
            </div>

            <ul className="space-y-3 text-base leading-7 text-[#4F5F58]">
              {transparencyPoints.map((point) => (
                <li key={point.title} className="flex gap-3">
                  <PublicIcon
                    name="badge-check"
                    className="mt-1 h-4 w-4 shrink-0 text-[#9A6504]"
                  />
                  <span>
                    <strong className="font-bold text-[#14231E]">
                      {point.title}:
                    </strong>{" "}
                    <span className="text-[#4F5F58]">{point.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="get-involved" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#0F766E]">
                איך אפשר לעזור?
              </p>
              <h2
                id="get-involved"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                מוסיפים מידע, ואנחנו בודקים
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/join?submitter=business&source=about-business"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="shopping-bag" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                  בעלי עסקים
                </p>
                <p className="mt-1 text-base font-black text-[#14231E]">
                  הוספת עסק לבדיקה
                </p>
                <p className="mt-2 text-sm leading-6 text-[#4F5F58]">
                  שלחו פרטים בסיסיים, אזור פעילות, דרכי קשר ומה העסק מציע.
                  נבדוק ונעדכן אם העסק מתאים למאגר.
                </p>
              </Link>

              <Link
                href="/join?source=about-resident"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="heart-handshake" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                  תושבים
                </p>
                <p className="mt-1 text-base font-black text-[#14231E]">
                  שליחת המלצה
                </p>
                <p className="mt-2 text-sm leading-6 text-[#4F5F58]">
                  מכירים עסק מקומי שראוי להיכנס? שלחו את השם ומה כדאי לדעת,
                  ואנחנו נבדוק את הפרטים לפני פרסום.
                </p>
              </Link>

              <Link
                href="/contact"
                className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5FBF7] text-[#0F8F83]">
                  <PublicIcon name="message-circle" className="h-4 w-4" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                  עדכון פרטים
                </p>
                <p className="mt-1 text-base font-black text-[#14231E]">
                  ספרו לנו ונתקן
                </p>
                <p className="mt-2 text-sm leading-6 text-[#4F5F58]">
                  שעות פעילות השתנו? הטלפון לא מעודכן? אפשר לעדכן אותנו,
                  ואנחנו נבדוק לפני תיקון.
                </p>
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="final-cta"
            className="by-card--raised grid gap-4 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFF7EA] p-6 shadow-[0_18px_44px_rgba(90,64,28,0.08)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#9A6504]">
                עדיין חסר עסק?
              </p>
              <h2
                id="final-cta"
                className="text-2xl font-black leading-tight text-[#14231E]"
              >
                שלחו אותו לבדיקה
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                הטופס קצר, ההופעה הבסיסית בחינם, וכל פרט נבדק ידנית לפני
                פרסום.
              </p>
            </div>

            <Link
              href="/join?source=about-bottom"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
            >
              הוספת עסק / המלצה
            </Link>
          </section>

          <p className="border-t border-[#E8DDD0] pt-6 text-center text-sm font-medium text-[#5C6B64]">
            BY+ | התשובה שלכם ב־10 שניות.
          </p>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

function getAboutStepIcon(index: number) {
  if (index === 0) {
    return "plus-circle";
  }
  if (index === 1) {
    return "shield-check";
  }
  return "badge-check";
}
