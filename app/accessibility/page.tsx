import type { Metadata } from "next";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "הצהרת נגישות",
  description:
    "הצהרת נגישות BY+ באר יעקב פלוס. עקרונות הנגשת האתר, הפעולות שבוצעו וערוצי דיווח על תקלות נגישות.",
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
        <article className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-8">
          <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF]">
            הצהרת נגישות
          </h1>
          <p className="mt-2 text-sm font-medium text-[#5B6080]">עודכן לאחרונה: מאי 2026</p>

          <div className="mt-6 space-y-6 text-base leading-8 text-[#9DA3C8]">
            <p>
              BY+ / באר יעקב פלוס רואה חשיבות בהנגשת האתר לכלל המשתמשים, לרבות
              אנשים עם מוגבלות.
            </p>
            <p>
              אנו פועלים כדי שהאתר יהיה ברור, קריא, נוח לשימוש ומותאם ככל האפשר
              לגלישה ממחשב ומטלפון נייד.
            </p>

            <section className="space-y-3" aria-labelledby="accessibility-done">
              <h2 id="accessibility-done" className="text-xl font-semibold text-[#EEF0FF]">
                מה נעשה באתר?
              </h2>
              <ul className="list-disc space-y-1 pr-5">
                <li>שימוש במבנה סמנטי ככל האפשר</li>
                <li>תמיכה בניווט באמצעות מקלדת</li>
                <li>שמירה על ניגודיות צבעים טובה</li>
                <li>טקסטים ברורים וקריאים</li>
                <li>כפתורים ושדות טופס עם תוויות ברורות</li>
                <li>התאמה לשימוש במובייל</li>
                <li>קישור דילוג לתוכן המרכזי</li>
              </ul>
            </section>

            <section className="space-y-3" aria-labelledby="accessibility-note">
              <h2 id="accessibility-note" className="text-xl font-semibold text-[#EEF0FF]">
                הבהרה
              </h2>
              <p>
                האתר נמצא בשלבי הקמה ושיפור. ייתכן שחלקים מסוימים עדיין אינם
                נגישים באופן מלא. אם נתקלתם בבעיה, נשמח לדעת ולתקן.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="accessibility-report">
              <h2 id="accessibility-report" className="text-xl font-semibold text-[#EEF0FF]">
                דיווח על בעיית נגישות
              </h2>
              <p>
                אם נתקלתם בקושי בגלישה באתר, אנא פנו אלינו דרך עמוד יצירת הקשר
                וציינו:
              </p>
              <ul className="list-disc space-y-1 pr-5">
                <li>באיזה עמוד נתקלתם בבעיה</li>
                <li>מה ניסיתם לבצע</li>
                <li>באיזה מכשיר ודפדפן השתמשתם</li>
                <li>האם נעשה שימוש בטכנולוגיה מסייעת</li>
              </ul>
              <p>אנו נשתדל לבדוק את הפנייה ולטפל בה בהקדם האפשרי.</p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
