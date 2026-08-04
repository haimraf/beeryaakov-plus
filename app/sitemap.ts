import type { MetadataRoute } from "next";

import { fetchPublishedBusinesses } from "@/lib/businesses";
import { getVisibleCategories } from "@/lib/categories";
import {
  buildBusinessCanonicalUrl,
  buildCanonicalUrl,
  buildCategoryCanonicalUrl,
} from "@/lib/share-links";
import {
  getBusinessSitemapLastModified,
  getCategorySitemapLastModified,
} from "@/lib/sitemap-dates";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const businesses = await fetchPublishedBusinesses();
  const categories = getVisibleCategories(businesses);

  return [
    { url: buildCanonicalUrl("/"), changeFrequency: "weekly", priority: 1 },
    {
      url: buildCanonicalUrl("/businesses"),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: buildCanonicalUrl("/founders"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: buildCanonicalUrl("/join"), changeFrequency: "monthly", priority: 0.75 },
    {
      url: buildCanonicalUrl("/for-businesses"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildCanonicalUrl("/how-it-works"),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    { url: buildCanonicalUrl("/guide"), changeFrequency: "monthly", priority: 0.65 },
    { url: buildCanonicalUrl("/tools"), changeFrequency: "monthly", priority: 0.7 },
    {
      url: buildCanonicalUrl("/tools/choose-service-provider"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/business-promo-kit"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/family-kids"),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/choose-kids-activity"),
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: buildCanonicalUrl("/tools/choose-birthday-provider"),
      changeFrequency: "monthly",
      priority: 0.55,
    },
    { url: buildCanonicalUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: buildCanonicalUrl("/contact"), changeFrequency: "monthly", priority: 0.5 },
    {
      url: buildCanonicalUrl("/partnerships"),
      changeFrequency: "monthly",
      priority: 0.55,
    },
    { url: buildCanonicalUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    { url: buildCanonicalUrl("/terms"), changeFrequency: "yearly", priority: 0.3 },
    {
      url: buildCanonicalUrl("/accessibility"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...businesses.map((business) => {
      const lastModified = getBusinessSitemapLastModified(business);
      return {
        url: buildBusinessCanonicalUrl(business.slug),
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    }),
    ...categories.map((category) => {
      const lastModified = getCategorySitemapLastModified(
        businesses,
        category.slug
      );
      return {
        url: buildCategoryCanonicalUrl(category.slug),
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.65,
      };
    }),
  ];
}
