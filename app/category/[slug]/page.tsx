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
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import {
  buildBusinessOwnerInviteShareUrl,
  SITE_URL,
} from "@/lib/share-links";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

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
      title: "קטגוריה לא נמצאה | BY+",
    };
  }

  const { category, businesses } = resolved;
  const hasPublishedBusinesses = businesses.length > 0;

  const title = `${category.name} בבאר יעקב | BY+`;
  const description = `עסקים ושירותים בתחום ${category.name} בבאר יעקב. כרטיסים מקומיים שנבדקים ידנית, עם וואטסאפ, ניווט ופרטי קשר במקום אחד.`;
  const path = `/category/${category.slug}`;

  // Non-canonical (additional) categories are surfaced for UX but are not
  // part of the curated SEO surface — keep them out of the index even when
  // they have published businesses, until they earn a canonical bucket.
  const robotsDirective =
    category.kind === "additional" || !hasPublishedBusinesses
      ? { index: false, follow: true }
      : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${path}`,
    },
    robots: robotsDirective,
    openGraph: {
      title,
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
      title,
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

  return (
    <div className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 lg:py-10"
      >
        <nav
          aria-label="פירורי לחם"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9EA8D3]"
        >
          <Link
            href="/"
            className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            בית
          </Link>
          <span aria-hidden="true" className="text-[#626B96]">
            /
          </span>
          <Link
            href="/businesses"
            className="rounded-full border border-[rgba(126,139,230,0.22)] bg-white/[0.04] px-3 py-1.5 transition hover:border-[rgba(45,212,191,0.45)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            כל העסקים
          </Link>
          <span aria-hidden="true" className="text-[#626B96]">
            /
          </span>
          <span
            aria-current="page"
            className="rounded-full border border-[rgba(126,139,230,0.18)] bg-white/[0.035] px-3 py-1.5"
          >
            {category.name}
          </span>
        </nav>

        <section className="mb-6 overflow-hidden rounded-3xl border border-[rgba(99,108,200,0.22)] bg-[linear-gradient(155deg,rgba(20,24,43,0.92),rgba(9,12,25,0.96))] shadow-[0_22px_70px_rgba(0,0,0,0.32)]">
          <div className="space-y-4 px-5 py-6 sm:px-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
              {isAdditional ? "תחום נוסף במאגר" : "קטגוריה מקומית"}
            </p>

            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="space-y-3">
                <h1 className="text-3xl font-black leading-tight text-[#EEF0FF] sm:text-4xl">
                  {category.name} בבאר יעקב
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-[#9DA3C8] sm:text-base sm:leading-8">
                  {isAdditional
                    ? `${category.name} הוא תחום שעלה מתוך עסקים שכבר במאגר BY+. כל עסק נבדק ידנית לפני פרסום.`
                    : `עסקים ושירותים בתחום ${category.name}, מוצגים בצורה מסודרת ונוחה לשיתוף. כל עסק שעולה ל־BY+ נבדק ידנית לפני פרסום.`}
                </p>
              </div>

              <Link
                href={categoryJoinPath}
                className="inline-flex min-h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
              >
                הוספת עסק בקטגוריה
              </Link>
            </div>

            <ul className="flex flex-wrap gap-2 text-xs font-bold">
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                {businesses.length} עסקים בקטגוריה
              </li>
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                כרטיסים עם וואטסאפ / חיוג / ניווט
              </li>
              <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
                בלי ביקורות מזויפות
              </li>
            </ul>
          </div>
        </section>

        {businesses.length > 0 ? (
          <>
            <section aria-labelledby="category-results-title">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="category-results-title"
                  className="text-xl font-black text-white"
                >
                  עסקים בקטגוריית {category.name}
                </h2>
                <p className="text-xs font-semibold text-[#9EA8D3]">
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
              className="mt-7 rounded-3xl border border-[rgba(45,212,191,0.24)] bg-[linear-gradient(140deg,rgba(45,212,191,0.08),rgba(79,111,232,0.08))] px-5 py-5"
              aria-labelledby="category-join-title"
            >
              <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div className="space-y-1">
                  <h2
                    id="category-join-title"
                    className="text-lg font-semibold text-[#EEF0FF]"
                  >
                    מכירים עוד עסק בקטגוריה הזו?
                  </h2>
                  <p className="text-sm leading-7 text-[#9DA3C8]">
                    שלחו לנו פרטים לבדיקה, או העבירו לבעל העסק את BY+.
                    ההופעה הבסיסית בחינם.
                  </p>
                </div>

                <Link
                  href={categoryJoinPath}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] sm:w-auto sm:py-2.5"
                >
                  הוספת עסק / המלצה
                </Link>

                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  category={category.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-4 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2.5"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
              </div>
            </section>
          </>
        ) : (
          <section
            aria-labelledby="category-empty-title"
            className="rounded-3xl border border-[rgba(126,139,230,0.2)] bg-[#0B1020]/72 px-5 py-9 text-center sm:px-8"
          >
            <div className="mx-auto max-w-xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
                המאגר עוד נבנה
              </p>
              <h2
                id="category-empty-title"
                className="text-xl font-semibold text-[#EEF0FF] sm:text-2xl"
              >
                עדיין אין עסקים בקטגוריית {category.name}.
              </h2>
              <p className="text-sm leading-7 text-[#C8D0F2]">
                מכירים עסק מתאים בבאר יעקב? שלחו לנו המלצה או העבירו לבעל
                העסק את BY+. אנחנו נבדוק ידנית לפני פרסום.
              </p>
              <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
                <span className="font-semibold text-[#5EEAD4]">
                  בעל עסק בתחום {category.name}?
                </span>{" "}
                ההופעה הבסיסית ב־BY+ היא בחינם, אבל כל כרטיס עובר בדיקה ידנית.
              </p>

              <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <TrackedLink
                  href={categoryEmptyJoinPath}
                  eventName="zero_search_invite_click"
                  category={category.name}
                  className="inline-flex justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
                >
                  המליצו על עסק
                </TrackedLink>
                <TrackedLink
                  href={buildBusinessOwnerInviteShareUrl()}
                  eventName="invite_business_click"
                  category={category.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-4 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
                >
                  שלחו את BY+ לעסק
                </TrackedLink>
                <Link
                  href="/businesses"
                  className="inline-flex justify-center rounded-xl border border-[rgba(99,108,200,0.36)] bg-[#1C1E33] px-4 py-3 text-sm font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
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
