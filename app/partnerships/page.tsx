import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import { buildCanonicalUrl } from "@/lib/share-links";

const PARTNERSHIPS_TITLE =
  "פתרונות דיגיטל לעיריות וקהילות | שיתופי פעולה - BY+";
const PARTNERSHIPS_DESCRIPTION =
  "המערכת הטכנולוגית של BY+ זמינה להטמעה בעיריות, מועצות, שכונות חכמות וקהילות מסחריות. מערכת חדשנית לקידום עסקים מקומיים וחיבור לתושבים.";

export const metadata: Metadata = {
  title: PARTNERSHIPS_TITLE,
  description: PARTNERSHIPS_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl("/partnerships"),
  },
  openGraph: {
    title: PARTNERSHIPS_TITLE,
    description: PARTNERSHIPS_DESCRIPTION,
    url: buildCanonicalUrl("/partnerships"),
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "BY+ באר יעקב פלוס - שיתופי פעולה",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PARTNERSHIPS_TITLE,
    description: PARTNERSHIPS_DESCRIPTION,
    images: ["/og.jpg"],
  },
};

const municipalityFit = [
  {
    title: "התאמת מיתוג (White-Label)",
    text: "הטמעת שפה עיצובית, צבעים ולוגו בהתאם לזהות התאגידית של העיר או המועצה.",
  },
  {
    title: "ארכיטקטורה מקומית",
    text: "בניית קטגוריות חכמות המשקפות את מבנה השכונות והאופי העסקי הייחודי של היישוב.",
  },
  {
    title: 'לוח בקרה ו"מודיעין ביקושים"',
    text: "מערכת ניהול פנימית לסינון פניות, ניתוח דאטה וזיהוי העסקים והשירותים שהתושבים מחפשים בזמן אמת.",
  },
  {
    title: "הדרכה והפעלה",
    text: "ליווי לצוותי הדיגיטל וקידום העסקים העירוניים לתפעול שוטף ולעדכון כרטיסי עסק בקליק.",
  },
  {
    title: "מנוע צמיחה לעסקים קטנים",
    text: "פלטפורמה לעידוד רכש מקומי, חדשנות עירונית וחיזוק הקהילה העסקית.",
  },
];

const technologyHighlights = [
  {
    title: "נבחרת חכמה ומכוונת-המרה",
    text: "כרטיסי עסק יוקרתיים וברורים עם קישורים ישירים לפתיחת וואטסאפ, חיוג מהיר וניווט בווייז.",
  },
  {
    title: "אמינות כשכבת הגנה",
    text: "תשתית המבוססת על אישורים ידניים לפני פרסום, לשמירה על מרחב דיגיטלי נקי ובטוח.",
  },
  {
    title: "נוכחות אורגנית (SEO)",
    text: "ארכיטקטורת עמודים דינמית שמחזקת תנועת חיפוש מגוגל ואת החשיפה של העסקים המקומיים.",
  },
];

const collaborationIdeas = [
  {
    title: "עיריות ומועצות מקומיות",
    text: "הפעלת פורטל עירוני רשמי לריכוז עסקים ושירותים, נקי מרעשי רקע.",
  },
  {
    title: "אגפי קידום ורישוי עסקים",
    text: "הנגשת העסקים לתושבים, לצד קבלת דאטה מדויק על צרכי השוק והביקושים בעיר.",
  },
  {
    title: "אגפי דיגיטל, חדשנות וקהילה",
    text: "חיבור חלק בין השירות המוניציפלי ליוזמות הקהילתיות בנכס דיגיטלי אחד מתקדם.",
  },
  {
    title: "יזמי נדל״ן ושכונות חדשות",
    text: 'הענקת "מדריך מקומי דיגיטלי" מוכן מראש לתושבים חדשים הנכנסים לשכונה.',
  },
  {
    title: "מרכזים מסחריים וקניונים",
    text: "יצירת נבחרת פנימית אקסקלוסיבית המקלת על לקוחות למצוא חנויות ומבצעים במתחם.",
  },
  {
    title: "עמותות סוחרים ופורומים עסקיים",
    text: "יצירת חלון ראווה מקצועי, במקום להיאבק על חשיפה בקבוצות רשת מפוזרות.",
  },
  {
    title: "מנהלי קהילות",
    text: "כלי עבודה חכם למתן מענה מהיר לשאלות שירות שחוזרות שוב ושוב בקהילה.",
  },
];

export default function PartnershipsPage() {
  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-10">
          <header className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="by-card by-card--raised relative overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -left-12 h-48 w-48 rounded-full bg-[#0F8F83]/10 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-[#F5C451]/15 blur-3xl"
              />

              <div className="relative space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
                  BY+ · שיתופי פעולה דיגיטליים
                </span>
                <h1 className="max-w-3xl text-4xl font-black leading-tight text-[#14231E] sm:text-5xl">
                  הפלטפורמה המקומית שמחברת בין תושבים, עסקים וקהילה - עכשיו גם
                  לעיר שלכם.
                </h1>
                <div className="max-w-3xl space-y-4 text-base leading-8 text-[#4F5F58] sm:text-lg">
                  <p>
                    BY+ צמח בבאר יעקב כמיזם טכנולוגי-קהילתי עצמאי: פלטפורמה אחת
                    שבה כל תושב יכול למצוא עסק, שירות או בעל מקצוע מקומי במהירות
                    שיא, מבלי ללכת לאיבוד בתוך עשרות קבוצות פייסבוק ווואטסאפ
                    רועשות.
                  </p>
                  <p>
                    לאחר שהוכחנו את המודל בשטח, אנו פותחים את התשתית הטכנולוגית
                    של הפרויקט לשיתופי פעולה אסטרטגיים. אנו מציעים לגופים,
                    רשויות וקהילות כלי מתקדם לעשות סדר מקומי, לחזק את הכלכלה
                    העירונית ולתת שירות יוצא דופן לתושב.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
                >
                  <PublicIcon name="message-circle" className="h-4 w-4" />
                  דברו איתנו על שיתוף פעולה
                </Link>
              </div>
            </div>

            <section
              aria-labelledby="municipality-offer"
              className="relative overflow-hidden rounded-[1.75rem] border border-[#DDE9DF] bg-[linear-gradient(135deg,#FFFEFA_0%,#F5FBF7_55%,#FFF7EA_100%)] p-6 shadow-[0_22px_55px_rgba(15,143,131,0.10)] sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-24 w-24 rounded-full bg-[#0F8F83]/12 blur-3xl"
              />
              <div className="relative space-y-4">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#BCE0D2] bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#0F766E]">
                  לעיריות, מועצות וגופים מוניציפליים (White-Label)
                </span>
                <h2
                  id="municipality-offer"
                  className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
                >
                  רוצים טכנולוגיה כזו בעיר שלכם?
                </h2>
                <p className="leading-8 text-[#4F5F58]">
                  אנו מציעים הקמה של גרסה מותאמת אישית של המערכת עבור העיר או
                  המועצה שלכם. פתרון Turnkey מקצה לקצה, הכולל לוח בקרה חכם,
                  תהליך קליטת עסקים קפדני ותפעול שוטף המותאם ל-DNA של הרשות
                  המקומית.
                </p>
                <ul className="space-y-2.5 text-sm leading-7 text-[#43534C]">
                  {municipalityFit.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-start gap-2 rounded-xl border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-2.5"
                    >
                      <PublicIcon
                        name="check"
                        className="mt-1 h-4 w-4 shrink-0 text-[#0F8F83]"
                      />
                      <span>
                        <strong className="font-bold text-[#14231E]">
                          {item.title}:
                        </strong>{" "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
                >
                  בדיקת התאמה לעיר או מועצה
                </Link>
              </div>
            </section>
          </header>

          <section
            aria-labelledby="technology-title"
            className="space-y-5 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:p-8"
          >
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold text-[#0F766E]">
                טכנולוגיה מנצחת שעובדת בשבילכם
              </p>
              <h2
                id="technology-title"
                className="text-3xl font-black leading-tight text-[#14231E]"
              >
                הזרוע הכלכלית-טכנולוגית של הרשות
              </h2>
              <p className="leading-8 text-[#4F5F58]">
                המערכת של BY+ לא נועדה להחליף את המוקד העירוני, אלא להוות שכבה
                דיגיטלית חכמה שמרכזת עסקים, שירותים וביקושים מקומיים. זו תשתית
                חזקה וסקלבילית שמוכנה לגדול.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {technologyHighlights.map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)]"
                >
                  <h3 className="text-lg font-black leading-7 text-[#14231E]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#4F5F58]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="collaboration-options" className="space-y-5">
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold text-[#9A6504]">
                עם מי אנחנו משתפים פעולה?
              </p>
              <h2
                id="collaboration-options"
                className="text-3xl font-black leading-tight text-[#14231E]"
              >
                שותפים לדרך שמבינים את הצורך המקומי
              </h2>
              <p className="leading-8 text-[#4F5F58]">
                אנו מחפשים שותפים שכבר מבינים את הצורך בחיזוק העסקים המקומיים
                ובמתן ערך אמיתי וטכנולוגי לתושבים.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {collaborationIdeas.map((idea) => (
                <article
                  key={idea.title}
                  className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_10px_24px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83]"
                >
                  <h3 className="text-lg font-black leading-7 text-[#14231E]">
                    {idea.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#4F5F58]">
                    {idea.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="next-step"
            className="by-card--raised rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFF7EA] p-6 text-center shadow-[0_18px_44px_rgba(90,64,28,0.08)] sm:p-8"
          >
            <p className="text-sm font-semibold text-[#9A6504]">
              דברו איתנו
            </p>
            <h2
              id="next-step"
              className="mt-2 text-2xl font-black leading-tight text-[#14231E]"
            >
              יש לכם רעיון לשיתוף פעולה? בואו נדבר.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl leading-8 text-[#4F5F58]">
              אם אתם מייצגים רשות מקומית, קהילה גדולה או גוף מסחרי שרוצה להרים
              את רמת השירות והדיגיטל שלו - דברו איתנו. נבדוק יחד איך הטכנולוגיה
              שלנו יכולה לייצר עבורכם ערך אמיתי ומיידי, בלי בירוקרטיה ובלי
              לסרבל.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA]"
            >
              <PublicIcon name="send" className="h-4 w-4" />
              השאירו פרטים ונחזור אליכם
            </Link>
          </section>
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
