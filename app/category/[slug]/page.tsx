import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import TrackedLink from "@/components/shared/tracked-link";
import { compareBusinessesByAvailability } from "@/lib/availability";
import type { BusinessRow } from "@/lib/businesses";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  filterBusinessesByCategorySlug,
  filterBusinessesByExactCategoryName,
  getAdditionalCategoryBySlug,
  getCategoryBySlug,
} from "@/lib/categories";
import { buildCategoryTitles } from "@/lib/seo/category-title";
import { buildBreadcrumbJsonLd, buildItemListJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import {
  buildBusinessOwnerInviteShareUrl,
  buildCategoryCanonicalUrl,
  buildCategoryPath,
} from "@/lib/share-links";
import { CATEGORY_LANDING_CONTENT } from "@/lib/category-landing-content";

function getMetadataDescription(categoryName: string, slug: string): string {
  const landingContent = CATEGORY_LANDING_CONTENT[slug];
  if (!landingContent) {
    return `עסקים ושירותים בתחום ${categoryName} בבאר יעקב. כרטיסים מקומיים שנבדקים ידנית, עם וואטסאפ, ניווט ופרטי קשר במקום אחד.`;
  }

  const descriptions: Record<string, string> = {
    food: `קפה ואוכל בבאר יעקב: אוכל מוכן, מאפים, קינוחים, קפה ומגשי אירוח. כרטיסי עסקים מקומיים שנבדקים ידנית, עם פרטי קשר נוחים.`,
    beauty: `יופי וטיפוח בבאר יעקב: טיפוח פנים, שיער, ציפורניים וטיפולי גוף. כרטיסים מקומיים שנבדקים ידנית עם דרך מהירה לתיאום.`,
    "branding-gifts": `מיתוג ומתנות בבאר יעקב: מתנות בעיצוב אישי, מארזים, הדפסות ומיתוג לאירועים. כרטיסי עסקים שנבדקים ידנית לפני פרסום.`,
    services: `שירותים ומקצוענים בבאר יעקב: ייעוץ, צילום, דיגיטל, פיננסים ושירותים נוספים. כרטיסים ברורים שנבדקים ידנית.`,
    "home-repairs": `בית ותיקונים בבאר יעקב: בעלי מקצוע לתיקונים, תחזוקה, חשמל, אינסטלציה ושיפוצים. כרטיסים שנבדקים ידנית עם קשר מהיר.`,
    "family-kids": `משפחה וילדים בבאר יעקב: שירותים, ציוד ופעילויות להורים ולילדים. מאגר מקומי שנבדק ידנית ושומר על מידע שימושי.`,
    "education-classes": `חינוך וחוגים בבאר יעקב: חוגים, שיעורים פרטיים, מרכזי למידה וסדנאות. כרטיסים מקומיים שנבדקים ידנית לפני פרסום.`,
    fitness: `כושר ותנועה בבאר יעקב: מאמנים, סטודיו, יוגה, פילאטיס ואימונים קבוצתיים. כרטיסי קשר מקומיים שנבדקים ידנית.`,
    transport: `רכב ותחבורה בבאר יעקב: טיפולי רכב, שירותי דרך, הסעות ומשלוחים כאשר קיימים במאגר. כרטיסים מקומיים שנבדקים ידנית.`,
    pets: `חיות מחמד בבאר יעקב: טיפוח, ציוד, מזון, אילוף וטיפול בבעלי חיים. כרטיסים מקומיים שנבדקים ידנית עם פרטי קשר נוחים.`,
    "events-leisure": `אירועים ופנאי בבאר יעקב: מפעילים, סדנאות, אטרקציות, ציוד ושירותים לאירועים. כרטיסים מקומיים שנבדקים ידנית.`,
    other: `עסקים ושירותים בבאר יעקב שלא יושבים כרגע בקטגוריה ראשית. BY+ מרכז כרטיסים מקומיים שימושיים שנבדקים ידנית.`
  };

  return descriptions[slug] || `עסקים ושירותים בתחום ${categoryName} בבאר יעקב. כרטיסים מקומיים שנבדקים ידנית, עם וואטסאפ, ניווט ופרטי קשר במקום אחד.`;
}


type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

type ResolvedCategory =
  | { kind: "canonical"; name: string; slug: string }
  | { kind: "additional"; name: string; slug: string };

async function resolveCategoryAndBusinesses(
  rawSlug: string
): Promise<{ category: ResolvedCategory; businesses: BusinessRow[] } | null> {
  const decodedSlug = decodeURIComponent(rawSlug);
  const canonical = getCategoryBySlug(decodedSlug);
  if (canonical) {
    const all = await fetchPublishedBusinesses();
    return {
      category: { kind: "canonical", name: canonical.name, slug: canonical.slug },
      businesses: filterBusinessesByCategorySlug(all, canonical.slug),
    };
  }

  const all = await fetchPublishedBusinesses();
  const additional = getAdditionalCategoryBySlug(all, decodedSlug);
  if (!additional || additional.slug === null) {
    return null;
  }
  // Defensive: never render an additional category page that would be empty.
  const matched = filterBusinessesByExactCategoryName(all, additional.name);
  if (matched.length === 0) {
    return null;
  }
  return {
    category: {
      kind: "additional",
      name: additional.name,
      slug: additional.slug,
    },
    businesses: matched,
  };
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveCategoryAndBusinesses(slug);

  if (!resolved) {
    return {
      title: "קטגוריה לא נמצאה",
    };
  }

  const { category, businesses } = resolved;
  const hasPublishedBusinesses = businesses.length > 0;

  const { pageTitle, socialTitle } = buildCategoryTitles(category);
  const description = getMetadataDescription(category.name, category.slug);
  const path = buildCategoryPath(category.slug);

  // Non-canonical (additional) categories are surfaced for UX but are not
  // part of the curated SEO surface, so keep them out of the index even when
  // they have published businesses, until they earn a canonical bucket.
  const robotsDirective =
    category.kind === "additional" || !hasPublishedBusinesses
      ? { index: false, follow: true }
      : undefined;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical: buildCategoryCanonicalUrl(category.slug),
    },
    robots: robotsDirective,
    openGraph: {
      title: socialTitle,
      description,
      url: path,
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
      title: socialTitle,
      description,
      images: ["/og.jpg"],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const resolved = await resolveCategoryAndBusinesses(slug);

  if (!resolved) {
    notFound();
  }

  const { category } = resolved;
  const landingContent = CATEGORY_LANDING_CONTENT[category.slug];
  const businesses = resolved.businesses
    .slice()
    .sort(compareBusinessesByAvailability);
  const isAdditional = category.kind === "additional";

  const categoryJoinPath = `/join?source=category&category=${encodeURIComponent(
    category.slug
  )}`;
  const categoryEmptyJoinPath = `/join?source=category-empty&category=${encodeURIComponent(
    category.slug
  )}`;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "בית", url: "/" },
    { name: "כל העסקים", url: "/businesses" },
    { name: category.name, url: `/category/${category.slug}` },
  ]);

  const itemListJsonLd = buildItemListJsonLd(businesses, `/category/${category.slug}`);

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
            בית
          </Link>
          <span aria-hidden="true" className="text-[#A89E8E]">
            /
          </span>
          <Link
            href="/businesses"
            className="rounded-full border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-1.5 transition hover:border-[#0F8F83] hover:text-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
          >
            כל העסקים
          </Link>
          <span aria-hidden="true" className="text-[#A89E8E]">
            /
          </span>
          <span
            aria-current="page"
            className="rounded-full border border-[#E8DDD0] bg-[#FFFBF2] px-3 py-1.5"
          >
            {category.name}
          </span>
        </nav>

        <section className="mb-6 overflow-hidden rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] shadow-[0_22px_55px_rgba(90,64,28,0.10)]">
          <div className="space-y-4 px-5 py-6 sm:px-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">
              {isAdditional ? "תחום נוסף במאגר" : "קטגוריה מקומית"}
            </p>

            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="space-y-3">
                <h1 className="text-3xl font-black leading-tight text-[#14231E] sm:text-4xl">
                  {category.name} בבאר יעקב
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-[#4F5F58] sm:text-base sm:leading-8">
                  {isAdditional
                    ? `${category.name} הוא תחום שעלה מתוך עסקים שכבר במאגר BY+. כל עסק נבדק ידנית לפני פרסום.`
                    : `עסקים ושירותים בתחום ${category.name}, מוצגים בצורה מסודרת ונוחה לשיתוף. כל עסק שעולה ל־BY+ נבדק ידנית לפני פרסום.`}
                </p>
              </div>

              <Link
                href={categoryJoinPath}
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#0F8F83] px-5 py-2.5 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,143,131,0.22)] transition hover:-translate-y-0.5 hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
              >
                הוספת עסק בקטגוריה
              </Link>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                {businesses.length} עסקים בקטגוריה
              </li>
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                כרטיסים עם וואטסאפ / חיוג / ניווט
              </li>
              <li className="rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-[#0F766E]">
                בלי ביקורות מזויפות
              </li>
            </ul>
          </div>
        </section>

        {/* Category Intent Block */}
        {(() => {
          if (!landingContent && isAdditional) {
            return (
              <section className="mb-6 rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] p-5 sm:p-6 shadow-[0_4px_20px_rgba(90,64,28,0.03)]">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C6B64]">
                    על תחום זה במאגר
                  </h3>
                  <p className="text-sm leading-6 text-[#5C6B64]">
                    קטגוריה זו נוצרה באופן דינמי על בסיס תחומי הפעילות של העסקים שנוספו למאגר. כל עסק נבדק ידנית לפני פרסומו ב־BY+.
                  </p>
                </div>
              </section>
            );
          }

          if (landingContent) {
            return (
              <section className="mb-6 rounded-3xl border border-[#E8DDD0] bg-[#FFFBF2] p-5 sm:p-6 shadow-[0_4px_20px_rgba(90,64,28,0.03)]">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                      מידע והכוונת חיפוש
                    </h3>
                    <p className="text-sm leading-7 text-[#14231E] sm:text-base sm:leading-8 font-medium">
                      {landingContent.intro}
                    </p>
                  </div>

                  {landingContent.useCases && landingContent.useCases.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-[#5C6B64]">
                        מה תמצאו בקטגוריה זו:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {landingContent.useCases.map((useCase, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg border border-[#E8DDD0] bg-[#FFFEFA] px-2.5 py-1.5 text-xs font-semibold text-[#14231E] transition hover:border-[#0F8F83] hover:text-[#0F8F83]"
                          >
                            {useCase}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {landingContent.residentTip && businesses.length > 0 && (
                    <div className="rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] px-4 py-3">
                      <h4 className="text-xs font-bold text-[#5C6B64]">
                        טיפ לתושבים
                      </h4>
                      <p className="mt-1 text-sm leading-7 text-[#43534C]">
                        {landingContent.residentTip}
                      </p>
                    </div>
                  )}

                  {landingContent.relatedCategorySlugs && landingContent.relatedCategorySlugs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6B64] pt-1">
                      <span>קטגוריות קשורות:</span>
                      <div className="flex flex-wrap gap-2">
                        {landingContent.relatedCategorySlugs.map((relatedSlug) => {
                          const relatedCat = getCategoryBySlug(relatedSlug);
                          if (!relatedCat) return null;
                          return (
                            <Link
                              key={relatedSlug}
                              href={`/category/${relatedSlug}`}
                              className="text-[#0F8F83] hover:underline"
                            >
                              {relatedCat.name}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-[#E8DDD0] pt-3 text-xs text-[#5C6B64] italic">
                    {landingContent.trustNote || "הכרטיסים ב־BY+ נבדקים ידנית לפני פרסום, כדי לשמור על מאגר שימושי ואמין. פרטים כמו זמינות, מחיר ושעות פעילות כדאי לוודא ישירות מול העסק."}
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })()}

        {businesses.length > 0 ? (
          <>
            <section aria-labelledby="category-results-title">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="category-results-title"
                  className="text-xl font-black text-[#14231E]"
                >
                  עסקים בקטגוריית {category.name}
                </h2>
                <p className="text-xs font-semibold text-[#5C6B64]">
                  {businesses.length} תוצאות · מסודרות לפי זמינות ופרטי קשר
                </p>
              </div>

              <ul
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                aria-label={`עסקים בקטגוריית ${category.name}`}
              >
                {businesses.map((business) => (
                  <li key={business.id}>
                    <PublishedBusinessCard
                      business={business}
                      source="category_page"
                    />
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="mt-7 rounded-3xl border border-[#DDE9DF] bg-[#F5FBF7] px-5 py-5"
              aria-labelledby="category-join-title"
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div className="space-y-1">
                  <h2
                    id="category-join-title"
                    className="text-lg font-semibold text-[#14231E]"
                  >
                    מכירים עוד עסק בקטגוריה הזו?
                  </h2>
                  <p className="text-sm leading-7 text-[#4F5F58]">
                    שלחו לנו פרטים לבדיקה, או העבירו לבעל העסק את BY+.
                    ההופעה הבסיסית בחינם.
                  </p>
                </div>

                <Link
                  href={categoryJoinPath}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-[#0F8F83] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#0F8F83] sm:w-auto sm:py-2.5"
                >
                  הוספת עסק / המלצה
                </Link>

                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  category={category.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full justify-center rounded-xl border border-[#BCE0D2] bg-[#F5FBF7] px-4 py-3 text-sm font-semibold text-[#0F8F83] transition hover:bg-[#DBF1E8] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF] sm:w-auto sm:py-2.5"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
              </div>
            </section>
          </>
        ) : (
          <section
            aria-labelledby="category-empty-title"
            className="rounded-3xl border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-9 text-center sm:px-8"
          >
            <div className="mx-auto max-w-xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">
                המאגר עוד נבנה
              </p>
              <h2
                id="category-empty-title"
                className="text-xl font-semibold text-[#14231E] sm:text-2xl"
              >
                עדיין אין עסקים בקטגוריית {category.name}.
              </h2>
              <p className="text-sm leading-7 text-[#43534C]">
                מכירים עסק מתאים בבאר יעקב? שלחו לנו המלצה או העבירו לבעל
                העסק את BY+. אנחנו נבדוק ידנית לפני פרסום.
              </p>
              <p className="rounded-2xl border border-[#BCE0D2] bg-[#F5FBF7] px-4 py-3 text-sm leading-7 text-[#43534C]">
                <span className="font-semibold text-[#0F766E]">
                  בעל עסק בתחום {category.name}?
                </span>{" "}
                ההופעה הבסיסית ב־BY+ היא בחינם, אבל כל כרטיס עובר בדיקה ידנית.
              </p>

              {landingContent?.useCases && landingContent.useCases.length > 0 && (
                <div className="rounded-2xl border border-[#E8DDD0] bg-[#FFFBF2] px-4 py-3 text-sm leading-7 text-[#43534C]">
                  <span className="font-semibold text-[#14231E]">
                    אילו עסקים מתאימים לכאן?
                  </span>{" "}
                  עסקים מקומיים המציעים שירותים כגון: {landingContent.useCases.join(", ")}.
                </div>
              )}

              <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <TrackedLink
                  href={categoryEmptyJoinPath}
                  eventName="zero_search_invite_click"
                  category={category.name}
                  className="inline-flex justify-center rounded-xl bg-[#0F8F83] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF] sm:py-2.5"
                >
                  המליצו על עסק
                </TrackedLink>
                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  category={category.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex justify-center rounded-xl border border-[#BCE0D2] bg-[#F5FBF7] px-4 py-3 text-sm font-semibold text-[#0F8F83] transition hover:bg-[#DBF1E8] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF] sm:py-2.5"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
                <Link
                  href="/businesses"
                  className="inline-flex justify-center rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-4 py-3 text-sm font-semibold text-[#14231E] transition hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF] sm:py-2.5"
                >
                  לכל העסקים
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}
