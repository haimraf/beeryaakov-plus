import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import TrackedLink from "@/components/shared/tracked-link";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  filterBusinessesByCategorySlug,
  getCategoryBySlug,
  getVisibleCategories,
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

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(decodeURIComponent(slug));

  if (!category) {
    return {
      title: "קטגוריה לא נמצאה | BY+",
    };
  }

  const businesses = await fetchPublishedBusinesses();
  const hasPublishedBusinesses = getVisibleCategories(businesses).some(
    (visibleCategory) => visibleCategory.slug === category.slug
  );

  const title = `${category.name} בבאר יעקב | BY+`;
  const description = `עסקים ושירותים בתחום ${category.name} בבאר יעקב. כרטיסים מקומיים שנבדקים ידנית, עם וואטסאפ, ניווט ופרטי קשר במקום אחד.`;
  const path = `/category/${category.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${path}`,
    },
    robots: hasPublishedBusinesses
      ? undefined
      : { index: false, follow: true },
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
  const category = getCategoryBySlug(decodeURIComponent(slug));

  if (!category) {
    notFound();
  }

  const businesses = filterBusinessesByCategorySlug(
    await fetchPublishedBusinesses(),
    category.slug
  ).sort(compareBusinessesByAvailability);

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
      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 lg:py-10">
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

        <section className="mb-6 space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-5 py-6 sm:px-7">
          <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF] sm:text-4xl">
            עסקים בתחום {category.name} בבאר יעקב
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base sm:leading-8">
            מאגר מקומי עצמאי — עסקים מוצגים רק אחרי בדיקה ואישור.
          </p>
        </section>

        {businesses.length > 0 ? (
          <>
            <ul
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              aria-label={`עסקים בקטגוריית ${category.name}`}
            >
              {businesses.map((business) => (
                <li key={business.id}>
                  <PublishedBusinessCard business={business} source="category_page" />
                </li>
              ))}
            </ul>

            <section className="mt-7 rounded-2xl border border-[rgba(45,212,191,0.24)] bg-[rgba(45,212,191,0.08)] px-5 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-[#EEF0FF]">
                    מכירים עסק בקטגוריה הזו?
                  </h2>
                  <p className="text-sm leading-7 text-[#9DA3C8]">
                    אפשר לשלוח פרטים דרך טופס ההצטרפות בעמוד הבית.
                  </p>
                </div>
                <Link
                  href="/#join-byplus"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] sm:w-auto"
                >
                  שליחת פרטים
                </Link>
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
                עדיין אין עסקים בקטגוריה הזו.
              </h2>
              <p className="text-sm leading-7 text-[#C8D0F2]">
                מכירים עסק מתאים בבאר יעקב? שלחו לו את BY+ או המליצו עליו —
                נבדוק ידנית.
              </p>
              <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <TrackedLink
                  href="/#join-byplus"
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

