import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";

const SITE_URL = "https://beeryaakovplus.co.il";

const PARTNERSHIPS_TITLE =
  "פתרונות דיגיטל לעיריות וקהילות | שיתופי פעולה - BY+";
const PARTNERSHIPS_DESCRIPTION =
  "המערכת הטכנולוגית של BY+ זמינה להטמעה בעיריות, מועצות, שכונות חכמות וקהילות מסחריות. מערכת חדשנית לקידום עסקים מקומיים וחיבור לתושבים.";

export const metadata: Metadata = {
  title: PARTNERSHIPS_TITLE,
  description: PARTNERSHIPS_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}/partnerships`,
  },
  openGraph: {
    title: PARTNERSHIPS_TITLE,
    description: PARTNERSHIPS_DESCRIPTION,
    url: `${SITE_URL}/partnerships`,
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
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8"
      >
        <article className="space-y-10">
          <header className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-5">
              <p className="text-sm font-semibold text-[#2DD4BF]">
                BY+ | שיתופי פעולה דיגיטליים
              </p>
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-[#EEF0FF] sm:text-5xl">
                הפלטפורמה המקומית שמחברת בין תושבים, עסקים וקהילה - עכשיו גם
                לעיר שלכם.
              </h1>
              <div className="max-w-3xl space-y-4 text-base leading-8 text-[#B7BCE0] sm:text-lg">
                <p>
                  BY+ צמח בבאר יעקב כמיזם טכנולוגי-קהילתי עצמאי: פלטפורמה אחת
                  שבה כל תושב יכול למצוא עסק, שירות או בעל מקצוע מקומי במהירות
                  שיא, מבלי ללכת לאיבוד בתוך עשרות קבוצות פייסבוק ווואטסאפ
                  רועשות.
                </p>
                <p>
                  לאחר שהוכחנו את המודל בשטח, אנו פותחים את התשתית הטכנולוגית
                  של הפרויקט לשיתופי פעולה אסטרטגיים. אנו מציעים לגופים, רשויות
                  וקהילות כלי מתקדם לעשות סדר מקומי, לחזק את הכלכלה העירונית
                  ולתת שירות יוצא דופן לתושב.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(79,111,232,0.24)] transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                דברו איתנו על שיתוף פעולה
              </Link>
            </div>

            <section
              aria-labelledby="municipality-offer"
              className="by-partnership-offer relative overflow-hidden rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.2),transparent_34%),linear-gradient(135deg,rgba(79,111,232,0.2),rgba(22,23,40,0.88))] p-5 shadow-[0_22px_70px_rgba(0,0,0,0.28)] sm:p-7"
            >
              <div className="absolute left-0 top-0 h-24 w-24 rounded-full bg-[#2DD4BF]/20 blur-3xl" />
              <div className="relative space-y-4">
                <p className="w-fit rounded-full border border-[rgba(45,212,191,0.34)] bg-[rgba(13,14,26,0.55)] px-3 py-1 text-xs font-semibold text-[#BFFEF4]">
                  לעיריות, מועצות וגופים מוניציפליים (White-Label)
                </p>
                <h2
                  id="municipality-offer"
                  className="text-2xl font-semibold leading-tight text-white sm:text-3xl"
                >
                  רוצים טכנולוגיה כזו בעיר שלכם?
                </h2>
                <p className="leading-8 text-[#E8EBFF]">
                  אנו מציעים הקמה של גרסה מותאמת אישית של המערכת עבור העיר או
                  המועצה שלכם. פתרון Turnkey מקצה לקצה, הכולל לוח בקרה חכם,
                  תהליך קליטת עסקים קפדני ותפעול שוטף המותאם ל-DNA של הרשות
                  המקומית.
                </p>
                <ul className="space-y-3 text-sm leading-7 text-[#C9FFF7]">
                  {municipalityFit.map((item) => (
                    <li key={item.title} className="flex gap-2">
                      <span aria-hidden="true" className="text-[#2DD4BF]">
                        ✓
                      </span>
                      <span>
                        <strong className="font-semibold text-white">
                          {item.title}:
                        </strong>{" "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className="inline-flex rounded-xl bg-[#2DD4BF] px-5 py-3 text-sm font-semibold text-[#0D0E1A] transition hover:bg-[#5EEAD4] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#101728]"
                >
                  בדיקת התאמה לעיר או מועצה
                </Link>
              </div>
            </section>
          </header>

          <section
            aria-labelledby="technology-title"
            className="space-y-5 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.18)] sm:p-7"
          >
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                טכנולוגיה מנצחת שעובדת בשבילכם
              </p>
              <h2
                id="technology-title"
                className="text-3xl font-semibold leading-tight text-[#EEF0FF]"
              >
                הזרוע הכלכלית-טכנולוגית של הרשות
              </h2>
              <p className="leading-8 text-[#9DA3C8]">
                המערכת של BY+ לא נועדה להחליף את המוקד העירוני, אלא להוות
                שכבה דיגיטלית חכמה שמרכזת עסקים, שירותים וביקושים מקומיים.
                זו תשתית חזקה וסקלבילית שמוכנה לגדול.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {technologyHighlights.map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4"
                >
                  <h3 className="text-lg font-semibold leading-7 text-[#EEF0FF]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="collaboration-options" className="space-y-5">
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold text-[#FBBF24]">
                עם מי אנחנו משתפים פעולה?
              </p>
              <h2
                id="collaboration-options"
                className="text-3xl font-semibold leading-tight text-[#EEF0FF]"
              >
                שותפים לדרך שמבינים את הצורך המקומי
              </h2>
              <p className="leading-8 text-[#9DA3C8]">
                אנו מחפשים שותפים שכבר מבינים את הצורך בחיזוק העסקים המקומיים
                ובמתן ערך אמיתי וטכנולוגי לתושבים.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {collaborationIdeas.map((idea) => (
                <article
                  key={idea.title}
                  className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 transition hover:border-[rgba(45,212,191,0.38)]"
                >
                  <h3 className="text-lg font-semibold leading-7 text-[#EEF0FF]">
                    {idea.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                    {idea.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="next-step"
            className="rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[rgba(255,255,255,0.04)] p-5 text-center shadow-[0_14px_40px_rgba(0,0,0,0.18)] sm:p-7"
          >
            <h2
              id="next-step"
              className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
            >
              יש לכם רעיון לשיתוף פעולה? בואו נדבר.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl leading-8 text-[#B7BCE0]">
              אם אתם מייצגים רשות מקומית, קהילה גדולה או גוף מסחרי שרוצה להרים
              את רמת השירות והדיגיטל שלו - דברו איתנו. נבדוק יחד איך הטכנולוגיה
              שלנו יכולה לייצר עבורכם ערך אמיתי ומיידי, בלי בירוקרטיה ובלי
              לסרבל.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#15172A]"
            >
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
