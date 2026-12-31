import type { Metadata } from "next";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import CookiePreferencesButton from "@/components/privacy/cookie-preferences-button";
import PrivacyBanner from "@/components/privacy/privacy-banner";

import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = {
  title: "מדיניות פרטיות",
  description:
    "מדיניות הפרטיות של BY+ באר יעקב פלוס. איזה מידע נאסף, מי משתמש בו, איך הוא נשמר ואיך לבקש למחוק אותו.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "מדיניות פרטיות", url: "/privacy" },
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
            מדיניות פרטיות
          </h1>
          <p className="mt-2 text-sm font-medium text-[#5C6B64]">עודכן לאחרונה: דצמבר 2026</p>

          <div className="mt-6 space-y-6 text-base leading-8 text-[#4F5F58]">
            <p>
              BY+ / באר יעקב פלוס הוא מיזם מקומי עצמאי שמטרתו לסייע לתושבי באר
              יעקב למצוא עסקים, שירותים ובעלי מקצוע בעיר בצורה נוחה ומהירה.
            </p>
            <p>
              האתר אינו אתר רשמי של עיריית באר יעקב, ואינו מופעל על ידי העירייה
              או מטעמה.
            </p>

            <section className="space-y-3" aria-labelledby="privacy-info">
              <h2 id="privacy-info" className="text-xl font-semibold text-[#14231E]">
                איזה מידע אנחנו אוספים?
              </h2>
              <p>
                כאשר אתם ממלאים טופס באתר, ייתכן שנאסוף את הפרטים שתבחרו למסור,
                כגון:
              </p>
              <ul className="list-disc space-y-1 pr-5">
                <li>שם מלא או שם העסק</li>
                <li>פרטי יצירת קשר כמו טלפון, וואטסאפ או אימייל</li>
                <li>סוג הפנייה: תושב/ת או בעל/ת עסק</li>
                <li>מידע על עסק, שירות או בעל מקצוע שהמלצתם להכניס לנבחרת</li>
              </ul>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-use">
              <h2 id="privacy-use" className="text-xl font-semibold text-[#14231E]">
                למה אנחנו משתמשים במידע?
              </h2>
              <p>המידע משמש לצורך:</p>
              <ul className="list-disc space-y-1 pr-5">
                <li>חזרה אליכם לגבי הפנייה</li>
                <li>בדיקה ואישור של עסקים לפני פרסום</li>
                <li>בניית הנבחרת המקומית של BY+</li>
                <li>שיפור השירות והתוכן באתר</li>
              </ul>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-publish">
              <h2 id="privacy-publish" className="text-xl font-semibold text-[#14231E]">
                האם פרטים מתפרסמים באתר?
              </h2>
              <p>
                הפרטיות שלכם חשובה לנו. פרטי קשר אישיים שנמסרים לנו, כגון
                טלפון או אימייל של תושב ממליץ, אינם מתפרסמים באתר ולא מועברים
                לגורמים מסחריים. פרטים עסקיים מפורסמים אך ורק לאחר אישור בעל
                העסק.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-third-party">
              <h2 id="privacy-third-party" className="text-xl font-semibold text-[#14231E]">
                שיתוף מידע עם צדדים שלישיים
              </h2>
              <p>
                איננו מוכרים את המידע שלכם. ייתכן שנשתמש בשירותי תשתית חיצוניים
                לצורך הפעלת האתר, אחסון פניות או תקשורת, כגון שירותי אחסון, מסד
                נתונים או אימייל.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-retention">
              <h2 id="privacy-retention" className="text-xl font-semibold text-[#14231E]">
                שמירת מידע
              </h2>
              <p>
                המידע יישמר כל עוד הוא דרוש לצורך ניהול המיזם, טיפול בפניות,
                בדיקת עסקים ושיפור השירות.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-delete">
              <h2 id="privacy-delete" className="text-xl font-semibold text-[#14231E]">
                בקשה לעדכון או מחיקה
              </h2>
              <p>
                ניתן לפנות אלינו בכל עת ולבקש לעדכן או למחוק פרטים שנמסרו באתר.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-cookies">
              <h2 id="privacy-cookies" className="text-xl font-semibold text-[#14231E]">
                קובצי Cookies וכלי מדידה
              </h2>
              <p>
                האתר משתמש בקובצי Cookies ובאחסון מקומי בדפדפן (localStorage)
                לצורך תפקוד בסיסי, כמו שמירת העדפת תצוגה ושמירת בחירת ההסכמה
                שלכם להלן. רכיבים אלה חיוניים להפעלת האתר.
              </p>
              <p>
                בכפוף להסכמה מצדכם, נטען גם את הכלים הבאים:
              </p>
              <ul className="list-disc space-y-1 pr-5">
                <li>
                  <strong>Google Analytics</strong> - לאיסוף נתוני שימוש
                  כלליים, כמו עמודים נצפים ומקורות תנועה, כדי להבין כיצד
                  משתמשים באתר ולשפר אותו.
                </li>
                <li>
                  <strong>Meta Pixel</strong> - למדידה של קמפיינים שיווקיים,
                  אם וכאשר ירוצו, ולאופטימיזציה שלהם בהמשך.
                </li>
              </ul>
              <p>
                בעת הביקור הראשון מוצגת הודעה שמאפשרת לבחור באישור כל הכלים
                או רק בכלים החיוניים. אם תבחרו ב‑&ldquo;רק חיוניים&rdquo;, Google Analytics
                ו‑Meta Pixel לא ייטענו. כדי לשנות את הבחירה בהמשך,{" "}
                <CookiePreferencesButton />.
              </p>
              <p>
                בלי קשר לבחירה שלכם, האתר סופר צפיות ולחיצות, בעיקר בכרטיסי עסק,
                וגם חיפושים, כולל המילים שהוקלדו והקטגוריה שנבחרה. לרישום הזה לא
                מצורפים שם, פרטי קשר או מזהה של המבקר. גם כלי המדידה של Vercel,
                שמארחת את האתר, אינם תלויים בבחירה הזו.
              </p>
              <p>
                איננו מוכרים מידע אישי, ואיננו מאחדים את נתוני המדידה האלה עם
                פניות שמילאתם בטפסי האתר.
              </p>
            </section>

            <section className="space-y-3" aria-labelledby="privacy-contact">
              <h2 id="privacy-contact" className="text-xl font-semibold text-[#14231E]">
                יצירת קשר בנושא פרטיות
              </h2>
              <p>
                לשאלות או בקשות בנושא פרטיות ניתן לפנות דרך עמוד יצירת הקשר באתר.
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
