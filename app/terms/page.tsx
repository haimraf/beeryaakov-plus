import type { Metadata } from "next";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

export const metadata: Metadata = {
  title: "תנאי שימוש",
  description:
    "תנאי השימוש של BY+ באר יעקב פלוס. כללי שימוש באתר, גבולות אחריות, התנהלות עם בעלי עסקים ותושבים, וזכויות שימוש במידע.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
        <article className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-8">
          <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF]">
            תנאי שימוש
          </h1>
          <p className="mt-2 text-sm font-medium text-[#5B6080]">עודכן לאחרונה: מאי 2026</p>

          <div className="mt-6 space-y-6 text-base leading-8 text-[#9DA3C8]">
            <p>ברוכים הבאים ל־BY+ / באר יעקב פלוס.</p>
            <p>השימוש באתר מהווה הסכמה לתנאי השימוש המפורטים בעמוד זה.</p>

            <section className="space-y-3" aria-labelledby="terms-what">
              <h2 id="terms-what" className="text-xl font-semibold text-[#EEF0FF]">
                מהו BY+?
              </h2>
              <p>
                BY+ הוא מיזם מקומי עצמאי שמטרתו לרכז מידע על עסקים, שירותים
                ובעלי מקצוע בבאר יעקב.
              </p>
              <p>
                האתר אינו אתר רשמי של עיריית באר יעקב, אינו מופעל על ידי העירייה,
                ואינו מייצג אותה.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-info">
              <h2 id="terms-info" className="text-xl font-semibold text-[#EEF0FF]">
                המידע באתר
              </h2>
              <p>
                אנו עושים מאמץ להציג מידע מדויק, ברור ועדכני. עם זאת, ייתכנו
                טעויות, שינויים בשעות פעילות, פרטי קשר לא מעודכנים או מידע חסר.
              </p>
              <p>
                לפני הגעה לעסק או קבלת שירות, מומלץ לוודא את הפרטים ישירות מול
                העסק.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-publish">
              <h2 id="terms-publish" className="text-xl font-semibold text-[#EEF0FF]">
                פרסום עסקים
              </h2>
              <p>
                עסקים יוצגו באתר רק לאחר בדיקה ואישור. שליחת פרטים דרך האתר אינה
                מבטיחה פרסום באתר.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-fair-use">
              <h2 id="terms-fair-use" className="text-xl font-semibold text-[#EEF0FF]">
                שימוש הוגן
              </h2>
              <p>אין להשתמש באתר לצורך:</p>
              <ul className="list-disc space-y-1 pr-5">
                <li>מסירת מידע מטעה או שגוי</li>
                <li>פגיעה בעסקים, תושבים או גורמים אחרים</li>
                <li>שליחת ספאם</li>
                <li>ניסיון לפגוע בפעילות האתר</li>
              </ul>
            </section>

            <section className="space-y-3" aria-labelledby="terms-responsibility">
              <h2 id="terms-responsibility" className="text-xl font-semibold text-[#EEF0FF]">
                אחריות
              </h2>
              <p>
                BY+ פועל כדי לספק מידע וכלים חכמים ליצירת קשר. עם זאת,
                השירותים עצמם ניתנים על ידי העסקים ובעלי המקצוע באופן בלעדי.
                האחריות על טיב השירות, המחירים, הזמינות והאיכות חלה על נותני
                השירות בלבד. מומלץ לוודא את כל הפרטים הרלוונטיים ישירות מול
                בית העסק טרם הגעתכם.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-changes">
              <h2 id="terms-changes" className="text-xl font-semibold text-[#EEF0FF]">
                שינויים באתר
              </h2>
              <p>
                ייתכן שנעדכן את האתר, התכנים, תנאי השימוש או אופן הפעילות מעת
                לעת.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-contact">
              <h2 id="terms-contact" className="text-xl font-semibold text-[#EEF0FF]">
                יצירת קשר
              </h2>
              <p>לשאלות, תיקונים או בקשות ניתן לפנות דרך עמוד יצירת הקשר.</p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
