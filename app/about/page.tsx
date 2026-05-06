import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "מי אנחנו",
  description:
    "BY+ הוא מיזם פרטי ועצמאי שנולד כדי לאפשר לתושבים ולעובדים בבאר יעקב למצוא עסק, שירות או בעל מקצוע מקומי במהירות ובאחריות.",
  alternates: { canonical: "/about" },
};

const howItWorksSteps = [
  {
    title: "משאירים פרטים",
    text: "בעלי עסקים ותושבים שולחים פרטים דרך הטופס באתר.",
  },
  {
    title: "בדיקה ידנית",
    text: "אנחנו בודקים כל פנייה באופן אישי כדי לוודא שהמידע מהימן, ברור ורלוונטי לבאר יעקב.",
  },
  {
    title: "עולים לאוויר",
    text: "עסק יופיע במאגר רק לאחר אישור. אם משהו משתנה, אפשר לעדכן אותנו ונתקן.",
  },
];

const transparencyPoints = [
  {
    title: "יוזמה פרטית",
    text: "BY+ הוא מיזם עצמאי ואינו אתר רשמי של עיריית באר יעקב.",
  },
  {
    title: "איכות על פני כמות",
    text: "המאגר נבנה בהדרגה. עסקים מצטרפים רק לאחר בדיקה ואישור.",
  },
  {
    title: "שקיפות מסחרית",
    text: "בשלב ההשקה הרכה אין באתר פרסומות או תוצאות מקודמות. אם בעתיד יתווספו מסלולי חשיפה לעסקים, נסמן אותם בשקיפות.",
  },
  {
    title: "אמינות",
    text: "כל עסק שיופיע באתר יעבור בדיקה מקדימה לפני הפרסום.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <header className="space-y-3">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              BY+ | באר יעקב פלוס
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-[#EEF0FF] sm:text-5xl">
              מי אנחנו?
            </h1>
            <p className="text-base leading-7 text-[#9DA3C8] sm:text-lg">
              BY+ הוא מיזם פרטי ועצמאי שנולד מתוך מטרה אחת פשוטה: לאפשר לכל
              תושב או עובד בבאר יעקב למצוא עסק, שירות או בעל מקצוע מקומי בתוך
              10 שניות בלבד.
            </p>
          </header>

          <section
            aria-labelledby="why-by-plus"
            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 leading-7 text-[#9DA3C8] shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-6"
          >
            <h2
              id="why-by-plus"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              למה BY+ קיים?
            </h2>
            <p>
              מכירים את זה שאתם מחפשים טכנאי אמין, ספר פנוי או קפה שכונתי,
              ומוצאים את עצמכם הולכים לאיבוד בתוך קבוצות פייסבוק? BY+ נועד
              לקצר את החיפוש ולרכז את התשובות במקום אחד: נגיש, מהיר ועדכני,
              בלי לגלול בין עשרות פוסטים.
            </p>
            <p>
              המאגר שלנו נבנה בהדרגה ובאחריות. אנחנו מאמינים שעדיף עסק אחד
              מאומת ומדויק מאשר עשרות עסקים שאף אחד לא טרח לבדוק.
            </p>
          </section>

          <section aria-labelledby="how-it-works" className="space-y-4">
            <h2
              id="how-it-works"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              איך זה עובד?
            </h2>
            <ol className="grid gap-3 md:grid-cols-3">
              {howItWorksSteps.map((step, index) => (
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
          </section>

          <section
            aria-labelledby="transparency"
            className="space-y-4 rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] p-5 sm:p-6"
          >
            <h2
              id="transparency"
              className="text-2xl font-semibold leading-tight text-[#FBBF24]"
            >
              שקיפות מעל הכל
            </h2>
            <ul className="space-y-3 text-base leading-7 text-[#EEF0FF]">
              {transparencyPoints.map((point) => (
                <li key={point.title} className="flex gap-3">
                  <span aria-hidden="true" className="mt-0.5 text-[#FBBF24]">
                    ✓
                  </span>
                  <span>
                    <strong className="font-semibold">{point.title}:</strong>{" "}
                    <span className="text-[#9DA3C8]">{point.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="get-involved" className="space-y-4">
            <h2
              id="get-involved"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              איך תוכלו לעזור?
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/#join-byplus"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  בעלי עסקים?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  הצטרפו למאגר
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  שלחו פרטים וקבלו חשיפה. 50 העסקים הראשונים יקבלו תג ייחודי
                  של “מצטרף ראשון”.
                </p>
              </Link>

              <Link
                href="/#join-byplus"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  תושבים?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  שלחו לנו המלצה
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  מכירים עסק מקומי שכדאי להוסיף למאגר? שלחו לנו את השם שלו,
                  ואנחנו ננסה ליצור איתו קשר.
                </p>
              </Link>

              <Link
                href="/contact"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  משהו לא מדויק?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  ספרו לנו ונתקן
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  שעות הפעילות השתנו? הטלפון לא מעודכן? אפשר לעדכן אותנו בכל
                  רגע ונתקן.
                </p>
              </Link>
            </div>
          </section>

          <p className="border-t border-[rgba(99,108,200,0.18)] pt-6 text-center text-sm font-medium text-[#9DA3C8]">
            BY+ | התשובה שלכם ב־10 שניות.
          </p>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
