import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";

export const metadata: Metadata = {
  title: "מי אנחנו | BY+ באר יעקב פלוס",
  description:
    "BY+ הוא מיזם פרטי ועצמאי שנולד כדי לאפשר לתושבים ולעובדים בבאר יעקב למצוא עסק, שירות או בעל מקצוע מקומי במהירות ובאחריות.",
  alternates: { canonical: "/about" },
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
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-8">
          <header className="space-y-4">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              BY+ | באר יעקב פלוס
            </p>

            <h1 className="text-4xl font-black leading-tight text-[#EEF0FF] sm:text-5xl">
              מי אנחנו?
            </h1>

            <p className="text-base leading-8 text-[#9DA3C8] sm:text-lg">
              BY+ הוא{" "}
              <strong className="font-semibold text-[#EEF0FF]">
                מיזם טכנולוגי־מקומי עצמאי
              </strong>
              , שנולד מתוך צורך פשוט: למצוא עסק, שירות או בעל מקצוע בבאר יעקב
              בלי לחכות לתשובה מזדמנת, בלי לגלול עשרות הודעות ובלי לנחש למי
              לפנות.
            </p>

            <div className="grid gap-3 rounded-3xl border border-[rgba(45,212,191,0.26)] bg-[linear-gradient(140deg,rgba(45,212,191,0.08),rgba(79,111,232,0.08))] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <p className="text-sm leading-7 text-[#C3C8E8]">
                מחפשים להוסיף עסק או לשלוח המלצה? אין צורך לשלוח הודעה,
                הטופס נמצא בעמוד ההצטרפות.
              </p>
              <Link
                href="/join?source=about-hero"
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק / המלצה
              </Link>
            </div>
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
              הרעיון פשוט: כשמישהו שואל “מישהו מכיר?”, התשובה כבר אמורה להיות
              מסודרת במקום אחד. במקום לאסוף המלצות ידנית בכל פעם מחדש, BY+
              מרכז עסקים ושירותים מקומיים בצורה ברורה, מהירה ונוחה לשיתוף.
            </p>

            <p>
              המאגר נבנה בהדרגה. עדיף עסק אחד מאומת ומדויק אחרי{" "}
              <TextHighlight>
                בדיקה ידנית
              </TextHighlight>
              , מאשר עשרות כרטיסים לא מעודכנים שלא באמת עוזרים לתושב שמחפש
              תשובה עכשיו.
            </p>

            <p>
              BY+ הוא מדריך עצמאי שנבנה כדי שתושבים יוכלו למצוא, לשתף ולחזור
              למידע גם מחר: עסק, כתובת, וואטסאפ, ניווט ושיתוף, במקום אחד.
            </p>
          </section>

          <section aria-labelledby="how-it-works" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                התהליך בקצרה
              </p>
              <h2
                id="how-it-works"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                איך זה עובד?
              </h2>
            </div>

            <ol className="grid gap-3 md:grid-cols-3">
              {howItWorksSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-[#2DD4BF]">
                    <PublicIcon
                      name={getAboutStepIcon(index)}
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
          </section>

          <section
            aria-labelledby="quick-answers"
            className="space-y-4 rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] p-5 sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                לפני שפונים
              </p>
              <h2
                id="quick-answers"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                תשובות קצרות לשאלות שחוזרות
              </h2>
            </div>

            <div className="grid gap-3">
              {quickAnswers.map((item) => (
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

            <p className="text-sm leading-7 text-[#9DA3C8]">
              להסבר המלא על ההצטרפות, הבדיקה והפרסום אפשר לעבור לעמוד{" "}
              <Link
                href="/how-it-works"
                className="font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
              >
                איך זה עובד
              </Link>
              .
            </p>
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
                  <PublicIcon name="shield-check" className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                  <span>
                    <strong className="font-semibold">{point.title}:</strong>{" "}
                    <span className="text-[#9DA3C8]">{point.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="get-involved" className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                איך אפשר לעזור?
              </p>
              <h2
                id="get-involved"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                מוסיפים מידע, ואנחנו בודקים
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <Link
                href="/join?submitter=business&source=about-business"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  בעלי עסקים?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  הוספת עסק לבדיקה
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  שלחו פרטים בסיסיים, אזור פעילות, דרכי קשר ומה העסק מציע.
                  נבדוק ונעדכן אם העסק מתאים למאגר.
                </p>
              </Link>

              <Link
                href="/join?source=about-resident"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  תושבים?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  שליחת המלצה
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  מכירים עסק מקומי שראוי להיכנס? שלחו את השם ומה כדאי לדעת,
                  ואנחנו נבדוק את הפרטים לפני פרסום.
                </p>
              </Link>

              <Link
                href="/contact"
                className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:-translate-y-0.5 hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  משהו לא מדויק?
                </p>
                <p className="mt-2 text-base font-semibold text-[#EEF0FF]">
                  ספרו לנו ונתקן
                </p>
                <p className="mt-2 text-sm leading-6 text-[#9DA3C8]">
                  שעות פעילות השתנו? הטלפון לא מעודכן? אפשר לעדכן אותנו,
                  ואנחנו נבדוק לפני תיקון.
                </p>
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="final-cta"
            className="grid gap-4 rounded-3xl border border-[rgba(79,111,232,0.28)] bg-[linear-gradient(140deg,rgba(79,111,232,0.12),rgba(45,212,191,0.08))] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                עדיין חסר עסק?
              </p>
              <h2
                id="final-cta"
                className="text-2xl font-black leading-tight text-[#EEF0FF]"
              >
                שלחו אותו לבדיקה
              </h2>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                הטופס קצר, ההופעה הבסיסית בחינם, וכל פרט נבדק ידנית לפני
                פרסום.
              </p>
            </div>

            <Link
              href="/join?source=about-bottom"
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              הוספת עסק / המלצה
            </Link>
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

function getAboutStepIcon(index: number) {
  if (index === 0) {
    return "plus-circle";
  }
  if (index === 1) {
    return "shield-check";
  }
  return "badge-check";
}
