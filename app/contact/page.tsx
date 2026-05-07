import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "יצירת קשר",
  description:
    "צרו קשר עם BY+ באר יעקב פלוס – הצטרפות עסקים, עדכון פרטים, דיווח על טעות, נגישות ושיתופי פעולה מקומיים.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
        <article className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-8">
          <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF]">
            דברו איתנו
          </h1>

          <div className="mt-6 space-y-6 text-base leading-8 text-[#9DA3C8]">
            <p>
              יש לכם עסק שחייב להיות פה? מצאתם פרט שדורש עדכון בכרטיס קיים?
              או שסתם בא לכם לזרוק לנו רעיון לשיפור הפורטל? אנחנו כאן.
            </p>
            <p>
              תשאירו לנו פרטים בטופס למטה, ונחזור אליכם בהקדם.
            </p>
            <p>
              תזכורת: BY+ הוא מיזם מקומי עצמאי. פניות הנוגעות לשירותי העירייה
              הרשמיים יש להפנות למוקד 106.
            </p>

            <section className="space-y-3" aria-labelledby="contact-topics">
              <h2 id="contact-topics" className="text-xl font-semibold text-[#EEF0FF]">
                נושאים שאפשר לפנות לגביהם:
              </h2>
              <ul className="list-disc space-y-1 pr-5">
                <li>הגשת מועמדות לעסק</li>
                <li>תיקון פרטי עסק</li>
                <li>המלצה על עסק שראוי להיכנס לנבחרת</li>
                <li>שאלה בנושא פרטיות</li>
                <li>דיווח על בעיית נגישות</li>
                <li>שיתוף פעולה מקומי</li>
              </ul>
            </section>

            <section className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4" aria-labelledby="contact-cta">
              <h2 id="contact-cta" className="text-xl font-semibold text-[#EEF0FF]">
                רוצים להיכנס לנבחרת?
              </h2>
              <p>
                השאירו פרטים בעמוד הראשי ונחזור אליכם לקראת ההשקה ההדרגתית.
              </p>
              <Link
                href="/#join-byplus"
                className="inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33]"
              >
                מעבר לטופס ההצטרפות
              </Link>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
