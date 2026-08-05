import type { Metadata } from "next";
import Link from "next/link";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import TrackedLink from "@/components/shared/tracked-link";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  DEFERRED_ADDITIONAL_CATEGORY_NOTE,
  getAdditionalBusinessCategories,
  getVisibleCategories,
} from "@/lib/categories";
import { buildBreadcrumbJsonLd, buildItemListJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import {
  buildBusinessOwnerInviteShareUrl,
  SITE_URL,
} from "@/lib/share-links";

export const revalidate = 300;

const PAGE_PATH = "/businesses";
const PAGE_TITLE = "עסקים בבאר יעקב | BY+ באר יעקב פלוס";
const PAGE_DESCRIPTION =
  "מדריך מקומי קצר ומעודכן לעסקים בבאר יעקב: שירותים מקומיים, כרטיסי עסק עם וואטסאפ, חיוג וניווט. כל עסק נבדק ידנית לפני פרסום.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    alternates: {
      canonical: `${SITE_URL}${PAGE_PATH}`,
    },
    openGraph: {
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_PATH,
      images: [
        {
          url: "/og.jpg",
          width: 1200,
          height: 630,
          alt: "BY+ באר יעקב פלוס",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      images: ["/og.jpg"],
    },
  };
}

export default async function BusinessesIndexPage() {
  const businesses = (await fetchPublishedBusinesses())
    .slice()
    .sort(compareBusinessesByAvailability);
  const categories = getVisibleCategories(businesses);
  const additionalCategories = getAdditionalBusinessCategories(businesses);
  const totalCategoryCount = categories.length + additionalCategories.length;
  const hasBusinesses = businesses.length > 0;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כל העסקים", url: PAGE_PATH },
  ]);
  const itemListJsonLd = buildItemListJsonLd(businesses, PAGE_PATH);

  return (
    <div className="min-h-screen bg-[#FBF7EF] text-right text-[#14231E]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(itemListJsonLd) }}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 lg:py-10"
      >
        <nav
          aria-label="פירורי לחם"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6B64]"
        >
          <Link
            href="/"
            className="rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-1.5 transition hover:border-[#0F8F83] hover:text-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          >
            BY+
          </Link>
          <span aria-hidden="true" className="text-[#A89E8E]">
            /
          </span>
          <span className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#14231E]">
            כל העסקים
          </span>
        </nav>

        <section className="by-card by-card--raised relative mb-7 overflow-hidden rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] shadow-[0_22px_55px_rgba(90,64,28,0.10)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-[#0F8F83]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-[#F5C451]/15 blur-3xl"
          />

          <div className="relative space-y-4 px-5 py-7 sm:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E8D6A8] bg-[#FFF8E8] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#9A6504]">
              BY+ · המדריך המקומי
            </span>

            <div className="max-w-3xl space-y-4">
              <h1 className="text-3xl font-black leading-[1.08] text-[#14231E] sm:text-4xl lg:text-5xl">
                כל העסקים בבאר יעקב
              </h1>
              <p className="max-w-3xl text-base leading-8 text-[#4F5F58] sm:text-lg">
                מדריך מקומי קצר, נקי ומעודכן לעסקים ושירותים בבאר יעקב. כל מה
                שצריך: בוואטסאפ, בחיוג או בניווט לבית העסק, עם כרטיסים שנוח
                לשתף כשמישהו מבקש המלצה.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                {businesses.length} עסקים פעילים
              </li>
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                {totalCategoryCount} תחומים במאגר
              </li>
              <li className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-[#43534C]">
                נבדק ידנית לפני פרסום
              </li>
            </ul>

            <p className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] px-4 py-2 text-sm font-bold text-[#0F766E]">
              <PublicIcon name="send" className="h-4 w-4" />
              מישהו ביקש המלצה? שולחים כרטיס BY+.
            </p>

            {/* AI Answer Block / מענה מהיר */}
            <div className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] p-5 shadow-[0_10px_24px_rgba(15,143,131,0.06)] space-y-3">
              <h2 className="text-sm font-black text-[#0F766E] flex items-center gap-2">
                <PublicIcon name="shield-check" className="h-4 w-4" />
                מדריך מהיר (אילו עסקים מופיעים ב-BY+)
              </h2>
              <p className="text-sm leading-7 text-[#43534C]">
                המדריך מרכז עסקים קטנים, בעלי מקצוע עצמאיים ונותני שירות הפועלים בבאר יעקב או משרתים את תושביה. כל המידע נבדק ומאומת ידנית מול בעלי העסקים כדי למנוע כרטיסים כפולים או לא מעודכנים במאגר.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] px-4 py-3 text-xs leading-6 text-[#43534C] sm:text-sm">
              <PublicIcon
                name="clock"
                className="h-4 w-4 shrink-0 text-[#0F8F83]"
              />
              <p className="min-w-0 flex-1">
                מחפשים עסק שפועל עכשיו? בעמוד הבית אפשר לסנן לפי עסקים עם שעות
                מובנות.
              </p>
              <Link
                href="/"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1 text-xs font-bold text-[#0F766E] transition hover:bg-[#DBF1E8] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFBF2]"
              >
                עברו לחיפוש בעמוד הבית
              </Link>
            </div>
          </div>

          <div className="border-t border-[#E8DDD0] bg-[#FFF7EA] px-5 py-4 sm:px-8">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#14231E]">
                  מכירים עסק שחייב להופיע כאן?
                </p>
                <p className="text-xs leading-6 text-[#4F5F58]">
                  אפשר להמליץ עליו לבדיקה, או לשלוח לו את BY+.{" "}
                  <TextHighlight>ההופעה הבסיסית בחינם</TextHighlight> ונבדקת
                  ידנית.
                </p>
              </div>

              <Link
                href="/join?source=businesses-inline"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-[#0F8F83] px-4 py-2.5 text-sm font-black text-white shadow-[0_12px_26px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA] sm:w-auto sm:py-2"
              >
                הוספת עסק / המלצה
              </Link>

              <TrackedLink
                href={buildBusinessOwnerInviteShareUrl()}
                eventName="invite_business_click"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-4 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_10px_22px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFF7EA] sm:w-auto sm:py-2"
              >
                שלחו את BY+ לעסק
              </TrackedLink>
            </div>
          </div>
        </section>

        {categories.length > 0 || additionalCategories.length > 0 ? (
          <section
            aria-labelledby="businesses-categories-title"
            className="mb-7 rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-5 shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:px-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="businesses-categories-title"
                className="text-lg font-black text-[#14231E]"
              >
                קטגוריות
              </h2>
              <p className="text-xs font-semibold text-[#5C6B64]">
                כל קטגוריה מובילה לעמוד ייעודי עם העסקים שבה.
              </p>
            </div>

            {categories.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5 text-sm font-bold text-[#14231E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                    >
                      <PublicIcon name="tags" className="h-3.5 w-3.5 text-[#0F8F83]" />
                      <span>{category.name}</span>
                      <span className="rounded-full bg-[#F5FBF7] px-2 py-0.5 text-[11px] font-black text-[#0F766E]">
                        {category.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}

            {additionalCategories.length > 0 ? (
              <div className="mt-5 border-t border-[#E8DDD0] pt-4">
                <p className="text-xs font-semibold text-[#5C6B64]">
                  תחומים נוספים שעלו מתוך עסקים שכבר במאגר
                </p>
                <ul
                  aria-label="קטגוריות נוספות"
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {additionalCategories.map((category) => {
                    if (category.slug && !category.deferred) {
                      return (
                        <li key={category.name}>
                          <Link
                            href={`/category/${category.slug}`}
                            className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3.5 py-2 text-sm font-semibold text-[#43534C] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:text-[#14231E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                          >
                            <span>{category.name}</span>
                            <span className="rounded-full bg-[#F5FBF7] px-2 py-0.5 text-[11px] font-black text-[#0F766E]">
                              {category.count}
                            </span>
                          </Link>
                        </li>
                      );
                    }
                    return (
                      <li key={category.name}>
                        <span
                          aria-disabled="true"
                          title={
                            category.deferred
                              ? DEFERRED_ADDITIONAL_CATEGORY_NOTE
                              : undefined
                          }
                          className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#E8DDD0] bg-[#FFFEFA] px-3.5 py-2 text-sm font-semibold text-[#5C6B64]"
                        >
                          <span>{category.name}</span>
                          <span className="rounded-full bg-[#FFFBF2] px-2 py-0.5 text-[11px] font-black text-[#9A6504]">
                            {category.count}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {additionalCategories.some((category) => category.deferred) ? (
                  <p className="mt-3 text-xs leading-6 text-[#5C6B64]">
                    {DEFERRED_ADDITIONAL_CATEGORY_NOTE}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {hasBusinesses ? (
          <section aria-labelledby="businesses-list-title">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="businesses-list-title"
                className="text-xl font-black text-[#14231E]"
              >
                עסקים שעלו ל־BY+
              </h2>
              <p className="text-xs font-semibold text-[#5C6B64]">
                {businesses.length} עסקים פעילים · {totalCategoryCount} תחומים
                במאגר · נבדקו ידנית לפני פרסום
              </p>
            </div>

            <ul
              aria-label="רשימת עסקים"
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {businesses.map((business) => (
                <li key={business.id}>
                  <PublishedBusinessCard
                    business={business}
                    source="businesses_index"
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section
            aria-labelledby="businesses-empty-title"
            className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-9 text-center shadow-[0_14px_32px_rgba(90,64,28,0.07)] sm:px-8"
          >
            <div className="mx-auto max-w-xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">
                המאגר עוד נבנה
              </p>
              <h2
                id="businesses-empty-title"
                className="text-xl font-black text-[#14231E] sm:text-2xl"
              >
                לא מצאנו עדיין עסק מתאים.
              </h2>
              <p className="text-sm leading-7 text-[#4F5F58]">
                מכירים עסק כזה בבאר יעקב? שלחו לנו המלצה או העבירו לבעל העסק
                את BY+. אנחנו נבדוק ידנית לפני פרסום.
              </p>
              <p className="rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] px-4 py-3 text-sm leading-7 text-[#43534C]">
                <span className="font-semibold text-[#0F766E]">בעל עסק?</span>{" "}
                ההופעה הבסיסית ב־BY+ היא בחינם. כל כרטיס עובר בדיקה ידנית לפני
                פרסום.
              </p>
              <p className="text-xs leading-6 text-[#5C6B64]">
                המאגר המקומי ממשיך לגדול. עסק שחסר כאן היום יכול להיות העסק
                שתושב יחפש מחר.
              </p>
              <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <TrackedLink
                  href="/join?source=businesses-empty-recommend"
                  eventName="zero_search_invite_click"
                  className="inline-flex justify-center rounded-2xl bg-[#0F8F83] px-3.5 py-2.5 text-sm font-black text-white shadow-[0_12px_26px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
                >
                  המליצו על עסק
                </TrackedLink>
                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex justify-center rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] px-3.5 py-2.5 text-sm font-bold text-[#0F766E] transition hover:bg-[#DBF1E8] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
                <Link
                  href="/join?submitter=business&source=businesses-empty-owner"
                  className="inline-flex justify-center rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-2.5 text-sm font-bold text-[#14231E] shadow-[0_10px_22px_rgba(90,64,28,0.06)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
                >
                  הוספת עסק בחינם
                </Link>
              </div>
            </div>
          </section>
        )}

        <section
          aria-labelledby="businesses-about-title"
          className="mt-10 rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-5 py-6 sm:px-7"
        >
          <h2
            id="businesses-about-title"
            className="text-lg font-black text-[#14231E]"
          >
            למה BY+?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#43534C]">
            הפלטפורמה נבנתה כדי לעזור לתושבי באר יעקב למצוא במהירות עסקים,
            נותני שירות ומקומות בילוי, בלי רעשי רקע, בלי דירוגים מזויפים ובלי
            עומס מיותר. כל כרטיס עסק מרכז את פרטי הקשר, הניווט ואפשרויות
            השיתוף במקום אחד נקי ונוח.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/how-it-works"
              className="inline-flex rounded-2xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-2 text-sm font-bold text-[#14231E] transition hover:-translate-y-0.5 hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F5FBF7]"
            >
              איך זה עובד?
            </Link>
            <Link
              href="/join?source=businesses-bottom"
              className="inline-flex rounded-2xl bg-[#0F8F83] px-3.5 py-2 text-sm font-black text-white shadow-[0_12px_26px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#F5FBF7]"
            >
              הוספת עסק / המלצה
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
