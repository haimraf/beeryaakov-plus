import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import BusinessExamplePreview from "@/components/for-businesses/business-example-preview";
import ForBusinessesCta from "@/components/for-businesses/for-businesses-cta";
import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import {
  fetchBusinessOwnerLandingExamples,
  getBusinessTrustBadge,
  type BusinessRow,
} from "@/lib/businesses";
import { SITE_URL } from "@/lib/share-links";
import { buildBreadcrumbJsonLd, buildStaticFaqJsonLd, safeJsonLd } from "@/lib/seo/json-ld";

const TITLE = "לבעלי עסקים | BY+ באר יעקב פלוס";
const DESCRIPTION =
  "הצטרפות עסקים ונותני שירותים ל־BY+ באר יעקב פלוס: הופעה בסיסית בחינם, בדיקה ידנית ונראות מקומית לתושבי באר יעקב.";

// Marketing landing page - examples don't need per-request freshness. Cache
// for an hour so cold loads stay snappy and CDN can serve repeated hits.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/for-businesses` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/for-businesses`,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "BY+ באר יעקב פלוס - לבעלי עסקים",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.jpg"],
  },
};

const painPoints: Array<{
  title: string;
  text: string;
  icon: PublicIconName;
}> = [
  {
    title: "פוסט נעלם. כרטיס נשאר.",
    text: "המלצה בקבוצה זזה למטה אחרי שעתיים. כרטיס BY+ נשאר באותו מקום, באותו קישור, גם בעוד חודש.",
    icon: "clock",
  },
  {
    title: "קישור אחד שאפשר לשלוח",
    text: "במקום לאסוף מספרים, צילומי מסך וכתובות, יש קישור אחד מסודר עם כל מה שצריך לפעולה.",
    icon: "send",
  },
  {
    title: "פעולות מהירות במקום חפירות",
    text: "וואטסאפ, חיוג, ניווט, אזור שירות וקטגוריה - בשני קליקים, גם ממסך נעילה.",
    icon: "phone",
  },
  {
    title: "נראות מקומית בלי להיראות כמו מודעה",
    text: "כרטיס שנראה כמו חלק מהמדריך המקומי, לא כמו פרסומת ממומנת בעוד פיד.",
    icon: "shield-check",
  },
];

const whyJoinPoints: Array<{
  title: string;
  text: string;
  icon: PublicIconName;
}> = [
  {
    title: "תושבים מחפשים תשובה מהירה",
    text: "במקום ללכת לאיבוד בקבוצות ופוסטים, BY+ נותן לתושב כרטיס ברור עם פעולה מיידית.",
    icon: "search",
  },
  {
    title: "כרטיס שאפשר לשתף",
    text: "קישור אחד מסודר עם וואטסאפ, חיוג, ניווט, אזור שירות ופרטים שנבדקו.",
    icon: "send",
  },
  {
    title: "אמון לפני כמות",
    text: "לא כל כרטיס עולה אוטומטית. כל עסק נבדק ידנית כדי לשמור על מאגר שימושי ואמין.",
    icon: "shield-check",
  },
  {
    title: "מתאים גם לנותני שירות",
    text: "גם אם העסק לא יושב פיזית בבאר יעקב, אפשר להופיע אם הוא באמת משרת את תושבי העיר.",
    icon: "users",
  },
];

const cardAnatomyItems: Array<{
  label: string;
  description: string;
  icon: PublicIconName;
}> = [
  {
    label: "שם, קטגוריה ותיאור קצר",
    description: "כותרת ברורה, קטגוריה לזיהוי מהיר ותיאור מסודר במקום פסקאות מקבוצה.",
    icon: "tags",
  },
  {
    label: "אזור שירות / כתובת",
    description: "תושבי באר יעקב והאזור רואים מיד היכן העסק יושב והיכן הוא משרת.",
    icon: "map-pin",
  },
  {
    label: "WhatsApp בקליק",
    description: "כפתור ייעודי שפותח שיחה ישירה, בלי להעתיק מספר ובלי חיכוך.",
    icon: "whatsapp",
  },
  {
    label: "חיוג מהיר",
    description: "כפתור telephony שעובד גם בנייד וגם בדסקטופ.",
    icon: "phone",
  },
  {
    label: "ניווט (Waze / Google Maps)",
    description: "מי שיש לו כתובת מוצגת מקבל ניווט בקליק. בלי לחפש שוב.",
    icon: "navigation",
  },
  {
    label: "שיתוף הכרטיס",
    description: "כפתור שיתוף שמייצר טקסט מסודר לקבוצות וואטסאפ.",
    icon: "send",
  },
  {
    label: "תג “נבדק ידנית”",
    description: "כל כרטיס שעולה למאגר עובר בדיקה אנושית, לא רק טופס אוטומטי.",
    icon: "shield-check",
  },
  {
    label: "עודכן לאחרונה",
    description: "תושבים רואים מתי הפרטים נבדקו לאחרונה. אמון, לא רק מידע.",
    icon: "clock",
  },
  {
    label: "דיווח על טעות",
    description: "אם משהו לא מדויק, מי שראה יכול לדווח בצורה שקטה, בלי דרמה.",
    icon: "info",
  },
  {
    label: "עדכון פרטי העסק",
    description: "בעל העסק יכול לבקש עדכון פרטים בכל שלב, גם אחרי הפרסום.",
    icon: "plus-circle",
  },
];

const howItWorksSteps: Array<{
  step: number;
  title: string;
  text: string;
  icon: PublicIconName;
}> = [
  {
    step: 1,
    title: "מגישים פרטים",
    text: "ממלאים טופס קצר: שם העסק, מה הוא עושה, איך לפנות אליו ולמי הוא משרת.",
    icon: "send",
  },
  {
    step: 2,
    title: "בודקים ידנית",
    text: "כל פנייה נבדקת אנושית כדי לוודא שזה עסק אמיתי, רלוונטי לבאר יעקב והפרטים תקינים.",
    icon: "shield-check",
  },
  {
    step: 3,
    title: "מנסחים ומסדרים כרטיס",
    text: "אנחנו בונים את הכרטיס כך שיראה טוב מהשנייה הראשונה, בלי טעויות הקלדה וניסוחים מקוטעים.",
    icon: "sparkles",
  },
  {
    step: 4,
    title: "הכרטיס עולה לאתר",
    text: "מקבלים קישור מסודר שאפשר לשתף בקבוצות, בסטטוס או בכרטיס הביקור הדיגיטלי של העסק.",
    icon: "external-link",
  },
];

const faqItems: Array<{ question: string; answer: string }> = [
  {
    question: "האם זה עולה כסף?",
    answer:
      "הופעה בסיסית ב־BY+ היא בחינם, בכפוף לבדיקה ידנית והתאמה למאגר.",
  },
  {
    question: "האם כל עסק מתקבל?",
    answer:
      "לא אוטומטית. BY+ שומר על מאגר ידני, שימושי ורלוונטי לתושבי באר יעקב.",
  },
  {
    question: "האם BY+ הוא אתר עירייה?",
    answer:
      "לא. BY+ הוא מיזם פרטי ועצמאי, ולא שירות עירוני או רשמי של עיריית באר יעקב.",
  },
  {
    question: "אני לא מבאר יעקב אבל נותן שירות בעיר, אפשר להצטרף?",
    answer:
      "כן, אם השירות באמת רלוונטי לתושבי באר יעקב. הכרטיס יוצג בצורה שקופה כנותן שירות לתושבי העיר.",
  },
  {
    question: "האם אתם מבטיחים פניות?",
    answer:
      "לא. BY+ לא מבטיח פניות או מכירות. המטרה היא לתת לעסק נוכחות מקומית ברורה ושימושית.",
  },
  {
    question: "למה לא פשוט לפרסם בקבוצת פייסבוק או וואטסאפ?",
    answer:
      "פוסט יכול להיעלם אחרי כמה שעות. כרטיס BY+ נשאר קישור מסודר שאפשר לשלוח, לעדכן ולחזור אליו.",
  },
];

export default async function ForBusinessesPage() {
  const exampleBusinesses = await fetchBusinessOwnerLandingExamples(3);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "לבעלי עסקים", url: "/for-businesses" },
  ]);
  const faqJsonLd = buildStaticFaqJsonLd(faqItems, "/for-businesses");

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
        className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-10"
      >
        <article className="space-y-12">
          <HeroSection />
          <PainSection />
          <WhyJoinSection />
          <CardAnatomySection />
          <HowItWorksSection />
          <LocalVsServiceSection />
          <ProductProofSection businesses={exampleBusinesses} />
          <FaqSection />
          <FinalCtaSection />
        </article>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

function HeroSection() {
  return (
    <header className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <div className="space-y-5">
        <p className="text-sm font-black text-[#0F766E]">
          BY+ | לבעלי עסקים ונותני שירותים
        </p>
        <h1 className="text-4xl font-black leading-tight tracking-tight text-[#14231E] sm:text-5xl">
          <TextHighlight>הכרטיס המקומי של העסק שלכם בבאר יעקב</TextHighlight>
        </h1>
        <p className="max-w-2xl text-base leading-8 text-[#4F5F58] sm:text-lg">
          BY+ נותן לעסק שלכם עמוד ברור, נגיש וקל לשיתוף לתושבי באר יעקב, עם
          וואטסאפ, חיוג, ניווט, אזור שירות ובדיקה ידנית לפני פרסום.
        </p>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
          <ForBusinessesCta
            href="/join?submitter=business&source=for-businesses-hero"
            ctaLocation="hero"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
          >
            <PublicIcon name="plus-circle" className="h-4 w-4" />
            <span>הצטרפו ל־BY+</span>
          </ForBusinessesCta>
          <Link
            href="/businesses"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-5 py-3 text-sm font-black text-[#1F342E] shadow-[0_12px_26px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:text-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
          >
            <PublicIcon name="layout-grid" className="h-4 w-4" />
            <span>ראו איך נראה כרטיס עסק</span>
          </Link>
        </div>

        <ul
          aria-label="עקרונות BY+ לעסקים"
          className="flex flex-wrap gap-2 pt-2 text-sm text-[#43534C]"
        >
          {[
            { label: "הופעה בסיסית בחינם", icon: "plus-circle" as const },
            { label: "בדיקה ידנית", icon: "shield-check" as const },
            { label: "מיזם עצמאי, לא אתר עירייה", icon: "info" as const },
          ].map((signal) => (
            <li
              key={signal.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3.5 py-2 shadow-[0_6px_16px_rgba(90,64,28,0.05)]"
            >
              <PublicIcon
                name={signal.icon}
                className="h-3.5 w-3.5 text-[#0F8F83]"
              />
              {signal.label}
            </li>
          ))}
        </ul>

        {/* AI Answer Block / מענה מהיר */}
        <div className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 shadow-[0_10px_24px_rgba(15,143,131,0.06)] space-y-3">
          <h2 className="text-sm font-black text-[#0F766E] flex items-center gap-2">
            <PublicIcon name="shield-check" className="h-4 w-4" />
            מידע מהיר (מי יכול להצטרף ל-BY+)
          </h2>
          <p className="text-sm leading-7 text-[#43534C]">
            עסקים הפועלים מתוך באר יעקב, וכן בעלי מקצוע ונותני שירות מאזורים סמוכים המעניקים שירות בפועל לתושבי באר יעקב והסביבה, מוזמנים להגיש פרטים. כל כרטיס עובר בדיקה ידנית ואימות פרטים.
          </p>
        </div>
      </div>

      <aside
        aria-labelledby="hero-card-preview"
        className="by-card by-card--raised relative overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_22px_55px_rgba(90,64,28,0.10)] sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-[#0F8F83]/8 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full bg-[#F5C451]/15 blur-3xl"
        />

        <div className="relative space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
            <PublicIcon name="sparkles" className="h-3 w-3" />
            איך זה נראה
          </span>
          <h2
            id="hero-card-preview"
            className="text-xl font-black leading-tight text-[#14231E]"
          >
            ככה נראה כרטיס עסק ב־BY+
          </h2>
          <div className="rounded-2xl border border-[#E8DDD0] bg-[#FBF7EF] p-4">
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F8F83] text-lg font-bold text-white"
              >
                ב
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-medium text-[#0F766E]">
                    <PublicIcon name="tags" className="h-3 w-3" />
                    קטגוריה
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2 py-0.5 font-semibold text-[#0F766E]">
                    <PublicIcon name="shield-check" className="h-3 w-3" />
                    נבדק ידנית
                  </span>
                </div>
                <p className="text-base font-black text-[#14231E]">
                  שם העסק שלכם
                </p>
                <p className="text-xs leading-5 text-[#5C6B64]">
                  תיאור קצר וברור של מה שאתם עושים, ולמי. בלי פסקאות מקבוצה.
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1EA75A] px-3 py-2 font-semibold text-white">
                <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
                WhatsApp
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-2 font-semibold text-[#1F342E]">
                <PublicIcon name="phone" className="h-3.5 w-3.5 text-[#0F766E]" />
                חיוג
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-2 font-semibold text-[#1F342E]">
                <PublicIcon name="navigation" className="h-3.5 w-3.5 text-[#0F766E]" />
                ניווט
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-3 py-2 font-semibold text-[#1F342E]">
                <PublicIcon name="send" className="h-3.5 w-3.5 text-[#0F766E]" />
                שיתוף
              </span>
            </div>
          </div>
          <p className="text-[11px] leading-5 text-[#7D6D55]">
            תצוגה מקדימה. הכרטיס האמיתי נבנה אחרי בדיקת הפרטים.
          </p>
        </div>
      </aside>
    </header>
  );
}

function PainSection() {
  return (
    <section
      aria-labelledby="pain-title"
      className="by-card by-card--raised space-y-5 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_16px_38px_rgba(90,64,28,0.07)] sm:p-7"
    >
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-semibold text-[#0F766E]">
          הלקוחות שלכם כבר מחפשים
        </p>
        <h2
          id="pain-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          הלקוחות המקומיים שלכם מחפשים תשובה מהירה
        </h2>
        <p className="text-base leading-7 text-[#4F5F58] sm:text-lg">
          רוב הפניות בעיר מתבזבזות בקבוצות וואטסאפ, פוסטים שנעלמים, המלצות
          שמתפזרות בהודעות ושיחות שלא חוזרות. BY+ נותן לעסק שלכם כרטיס אחד
          ברור שתושבים יכולים לפתוח, ליצור קשר, לנווט אליו ולשתף שוב ושוב.
        </p>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {painPoints.map((item) => (
          <li
            key={item.title}
            className="flex h-full gap-3 rounded-2xl border border-[#EEE5D8] bg-[#FBF7EF] p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DDE9DF] bg-[#F5FBF7] text-[#0F766E]">
              <PublicIcon name={item.icon} className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black leading-6 text-[#14231E]">
                {item.title}
              </h3>
              <p className="text-sm leading-6 text-[#5C6B64]">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function WhyJoinSection() {
  return (
    <section aria-labelledby="why-join-title" className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <p className="text-sm font-semibold text-[#0F766E]">
          למה לעסק כדאי?
        </p>
        <h2
          id="why-join-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          למה לעסק כדאי להופיע ב־BY+?
        </h2>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {whyJoinPoints.map((item) => (
          <li
            key={item.title}
            className="flex h-full flex-col gap-2 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)]"
          >
            <div className="flex items-center gap-2 text-[#0F766E]">
              <PublicIcon name={item.icon} className="h-4 w-4" />
              <h3 className="text-base font-black text-[#14231E]">
                {item.title}
              </h3>
            </div>
            <p className="text-sm leading-7 text-[#5C6B64]">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CardAnatomySection() {
  return (
    <section
      aria-labelledby="card-anatomy-title"
      className="by-card by-card--raised space-y-5 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_16px_38px_rgba(90,64,28,0.07)] sm:p-7"
    >
      <div className="max-w-3xl space-y-2">
        <p className="text-sm font-semibold text-[#0F766E]">אנטומיה של כרטיס</p>
        <h2
          id="card-anatomy-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          מה כולל כרטיס עסק ב־BY+?
        </h2>
        <p className="text-sm leading-7 text-[#5C6B64] sm:text-base">
          כל פריט בכרטיס נועד לתת לתושב תשובה מהירה ולעסק חזית ברורה. אין
          סלוגנים, אין דירוגים מומצאים, רק מידע שימושי.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cardAnatomyItems.map((item) => (
          <li
            key={item.label}
            className="flex h-full gap-3 rounded-2xl border border-[#EEE5D8] bg-[#FBF7EF] p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DDE9DF] bg-[#FFFEFA] text-[#0F766E] shadow-[0_6px_16px_rgba(90,64,28,0.05)]">
              <PublicIcon name={item.icon} className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black text-[#14231E]">{item.label}</h3>
              <p className="text-xs leading-6 text-[#5C6B64]">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="rounded-2xl border border-[#E8D6A8] bg-[#FFF8E8] px-4 py-3 text-xs leading-6 text-[#7A4F03] sm:text-sm">
        ההופעה הבסיסית אינה מבטיחה פניות או מכירות. היא נותנת לעסק מקום מסודר
        וברור במדריך המקומי.
      </p>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-title" className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <p className="text-sm font-semibold text-[#0F766E]">איך זה עובד</p>
        <h2
          id="how-it-works-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          ההצטרפות בארבעה שלבים
        </h2>
      </div>

      <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {howItWorksSteps.map((step) => (
          <li
            key={step.step}
            className="flex h-full flex-col gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0F8F83] text-sm font-black text-white">
                {step.step}
              </span>
              <PublicIcon name={step.icon} className="h-5 w-5 text-[#0F8F83]" />
            </div>
            <h3 className="text-base font-black text-[#14231E]">
              {step.title}
            </h3>
            <p className="text-sm leading-7 text-[#5C6B64]">{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="flex justify-start">
        <ForBusinessesCta
          href="/join?submitter=business&source=for-businesses-process"
          ctaLocation="process"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_12px_28px_rgba(15,143,131,0.20)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
        >
          <PublicIcon name="plus-circle" className="h-4 w-4" />
          <span>התחילו הצטרפות</span>
        </ForBusinessesCta>
      </div>
    </section>
  );
}

function LocalVsServiceSection() {
  return (
    <section
      aria-labelledby="local-vs-service-title"
      className="by-card--raised space-y-3 rounded-[1.75rem] border border-[#D9CDBB] bg-[#FFF7EA] p-6 shadow-[0_16px_38px_rgba(90,64,28,0.08)] sm:p-7"
    >
      <p className="text-sm font-semibold text-[#9A6504]">שקוף, לא מטעה</p>
      <h2
        id="local-vs-service-title"
        className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
      >
        עסק מקומי או נותן שירות שמשרת את העיר?
      </h2>
      <p className="text-base leading-7 text-[#5C5140] sm:text-lg">
        BY+ מיועד לעסקים מתוך באר יעקב וגם לנותני שירותים מאזורים קרובים, כל
        עוד הם באמת רלוונטיים לתושבי באר יעקב. אם העסק לא נמצא פיזית בעיר,
        הכרטיס יוצג בהתאם כנותן שירות לתושבי באר יעקב.
      </p>

      <div className="grid gap-3 pt-2 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-4">
          <div className="flex items-center gap-2 text-[#0F766E]">
            <PublicIcon name="map-pin" className="h-4 w-4" />
            <h3 className="text-sm font-black text-[#14231E]">
              עסק מקומי בבאר יעקב
            </h3>
          </div>
          <p className="mt-2 text-sm leading-7 text-[#5C6B64]">
             הכרטיס מציין את הכתובת, השכונה ואזור השירות. ניווט בלחיצה, בלי
            לשאול “איפה אתם?” בוואטסאפ.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-4">
          <div className="flex items-center gap-2 text-[#0F766E]">
            <PublicIcon name="users" className="h-4 w-4" />
            <h3 className="text-sm font-black text-[#14231E]">
              נותן שירות שמשרת את העיר
            </h3>
          </div>
          <p className="mt-2 text-sm leading-7 text-[#5C6B64]">
            אם העסק יושב מחוץ לעיר אבל באמת משרת את התושבים, הכרטיס יציג זאת
            במפורש כדי שתושבים ידעו למה לצפות.
          </p>
        </div>
      </div>
    </section>
  );
}

function ProductProofSection({ businesses }: { businesses: BusinessRow[] }) {
  const hasExamples = businesses.length > 0;

  return (
    <section
      aria-labelledby="product-proof-title"
      className="by-card by-card--raised space-y-5 rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] p-6 shadow-[0_16px_38px_rgba(90,64,28,0.07)] sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-[#0F766E]">
            עסקים שכבר מופיעים
          </p>
          <h2
            id="product-proof-title"
            className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
          >
            כך נראה עסק ב־BY+
          </h2>
          <p className="text-sm leading-7 text-[#5C6B64] sm:text-base">
            דוגמאות אמיתיות מהמאגר. ככה אפשר לדמיין איך הכרטיס שלכם ישתלב.
          </p>
        </div>
        <Link
          href="/businesses"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-[#D9CDBB] bg-[#FBF7EF] px-3.5 py-2 text-xs font-bold text-[#0F766E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
        >
          <PublicIcon name="layout-grid" className="h-3.5 w-3.5" />
          לכל העסקים שכבר במאגר
        </Link>
      </div>

      {hasExamples ? (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {businesses.map((business) => (
            <li key={business.id}>
              <BusinessExamplePreview
                business={business}
                trustLabel={getBusinessTrustBadge(business).label}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-[#E8DDD0] bg-[#FBF7EF] p-5 text-sm leading-7 text-[#5C6B64]">
          המאגר ממשיך להיבנות. בינתיים תוכלו לדמיין את הכרטיס לפי האנטומיה
          שמופיעה למעלה, או לעבור לרשימה המלאה ב־
          <Link
            href="/businesses"
            className="font-bold text-[#0F766E] underline decoration-[#A9D7CF] underline-offset-4 hover:text-[#0B4F49]"
          >
            כל העסקים
          </Link>
          .
        </div>
      )}

      <div className="flex flex-col items-start gap-3 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-black leading-7 text-[#14231E]">
          רוצים כרטיס כזה לעסק שלכם?
        </p>
        <ForBusinessesCta
          href="/join?submitter=business&source=for-businesses-example"
          ctaLocation="example"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_12px_28px_rgba(15,143,131,0.20)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F5FBF7]"
        >
          <PublicIcon name="plus-circle" className="h-4 w-4" />
          <span>הצטרפו ל־BY+</span>
        </ForBusinessesCta>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section aria-labelledby="faq-title" className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <p className="text-sm font-semibold text-[#0F766E]">שאלות שחוזרות</p>
        <h2
          id="faq-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          לפני שמצטרפים
        </h2>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {faqItems.map((item) => (
          <li
            key={item.question}
            className="space-y-2 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_12px_30px_rgba(90,64,28,0.06)]"
          >
            <h3 className="text-base font-black leading-6 text-[#14231E]">
              {item.question}
            </h3>
            <p className="text-sm leading-7 text-[#5C6B64]">{item.answer}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FinalCtaSection() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="by-card--raised grid gap-5 rounded-[1.75rem] border border-[#E8D6A8] bg-[#FFF8E8] p-6 shadow-[0_18px_42px_rgba(90,64,28,0.09)] sm:grid-cols-[1fr_auto] sm:items-center sm:p-7"
    >
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D6A8] bg-[#FFF3D6] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
          <PublicIcon name="award" className="h-3 w-3" />
          ההצטרפות פתוחה
        </span>
        <h2
          id="final-cta-title"
          className="text-2xl font-black leading-tight text-[#14231E] sm:text-3xl"
        >
          רוצים שהעסק שלכם יופיע ב־BY+?
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-[#5C5140] sm:text-base">
          שלחו פרטים לבדיקה. אם העסק מתאים למאגר, ניצור לו כרטיס ברור ונגיש
          לתושבי באר יעקב.
        </p>
        <p className="text-xs leading-6 text-[#7A6A4F]">
          הופעה בסיסית ללא עלות · בדיקה ידנית לפני פרסום · אפשר לעדכן פרטים
          בכל שלב.
        </p>
        <Link
          href="/businesses"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6504] underline decoration-[#D9B866] underline-offset-4 transition hover:text-[#6D4803]"
        >
          לא בטוחים? ראו את כל העסקים שכבר מופיעים
          <PublicIcon name="external-link" className="h-3 w-3" />
        </Link>
      </div>

      <ForBusinessesCta
        href="/join?submitter=business&source=for-businesses-final"
        ctaLocation="final"
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F8F83] px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF8E8] sm:w-auto"
      >
        <PublicIcon name="plus-circle" className="h-4 w-4" />
        <span>הצטרפו ל־BY+</span>
      </ForBusinessesCta>
    </section>
  );
}
