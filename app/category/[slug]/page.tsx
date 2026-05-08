import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import PrivacyBanner from "@/components/privacy/privacy-banner";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { fetchPublishedBusinesses } from "@/lib/businesses";
import {
  filterBusinessesByCategorySlug,
  getCategoryBySlug,
  getVisibleCategories,
} from "@/lib/categories";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL } from "@/lib/share-links";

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

  if (!hasPublishedBusinesses) {
    return {
      title: "קטגוריה לא נמצאה | BY+",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${category.name} בבאר יעקב | עסקים ושירותים | BY+`;
  const description = `מצאו עסקים ושירותים בקטגוריית ${category.name} בבאר יעקב. וואטסאפ, חיוג, ניווט וזמינות — BY+.`;
  const path = `/category/${category.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${path}`,
    },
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

  if (businesses.length === 0) {
    notFound();
  }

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
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex rounded-full border border-[rgba(99,108,200,0.25)] bg-[#161728] px-3 py-1.5 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            חזרה למדריך
          </Link>
        </div>

        <section className="mb-6 space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-5 py-6 sm:px-7">
          <p className="text-sm font-semibold text-[#4F6FE8]">
            עסקים ראשונים בקטגוריה
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-[#EEF0FF] sm:text-4xl">
            {category.name} בבאר יעקב
          </h1>
          <p className="max-w-2xl text-base leading-8 text-[#9DA3C8]">
            עסקים ושירותים בקטגוריית {category.name}, נבדקים ומתווספים בהדרגה.
          </p>
        </section>

        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-label={`עסקים בקטגוריית ${category.name}`}>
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
      </main>
      <SiteFooter />
      <PrivacyBanner />
    </div>
  );
}

