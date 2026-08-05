import type { Metadata } from "next";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  title: "תנאי שימוש",
  description:
    "תנאי השימוש של BY+ באר יעקב פלוס. כללי שימוש באתר, גבולות אחריות, התנהלות עם בעלי עסקים ותושבים, וזכויות שימוש במידע.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "תנאי שימוש", url: "/terms" },
  ]);

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <main id="main-content" className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">

        <article className="by-card rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-8">
          <h1 className="text-3xl font-semibold leading-tight text-[#14231E]">
            תנאי שימוש
          </h1>
          <p className="mt-2 text-sm font-medium text-[#5C6B64]">עודכן לאחרונה: מאי 2026</p>

          <div className="mt-6 space-y-6 text-base leading-8 text-[#4F5F58]">
            <p>ברוכים הבאים ל־BY+ / באר יעקב פלוס.</p>
            <p>השימוש באתר מהווה הסכמה לתנאי השימוש המפורטים בעמוד זה.</p>

            <section className="space-y-3" aria-labelledby="terms-what">
              <h2 id="terms-what" className="text-xl font-semibold text-[#14231E]">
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
              <h2 id="terms-info" className="text-xl font-semibold text-[#14231E]">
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
              <h2 id="terms-publish" className="text-xl font-semibold text-[#14231E]">
                פרסום עסקים
              </h2>
              <p>
                עסקים יוצגו באתר רק לאחר בדיקה ואישור. שליחת פרטים דרך האתר אינה
                מבטיחה פרסום באתר.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-fair-use">
              <h2 id="terms-fair-use" className="text-xl font-semibold text-[#14231E]">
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
              <h2 id="terms-responsibility" className="text-xl font-semibold text-[#14231E]">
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
              <h2 id="terms-changes" className="text-xl font-semibold text-[#14231E]">
                שינויים באתר
              </h2>
              <p>
                ייתכן שנעדכן את האתר, התכנים, תנאי השימוש או אופן הפעילות מעת
                לעת.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="terms-contact">
              <h2 id="terms-contact" className="text-xl font-semibold text-[#14231E]">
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
