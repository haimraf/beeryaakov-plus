import type { MetadataRoute } from "next";

import { fetchPublishedBusinesses } from "@/lib/businesses";
import { getVisibleCategories } from "@/lib/categories";
import {
  buildBusinessCanonicalUrl,
  buildCanonicalUrl,
  buildCategoryCanonicalUrl,
} from "@/lib/share-links";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const businesses = await fetchPublishedBusinesses();
  const categories = getVisibleCategories(businesses);

  return [
    {
      url: buildCanonicalUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildCanonicalUrl("/businesses"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: buildCanonicalUrl("/founders"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/join"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: buildCanonicalUrl("/for-businesses"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },

    {
      url: buildCanonicalUrl("/how-it-works"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: buildCanonicalUrl("/guide"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: buildCanonicalUrl("/tools"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/tools/choose-service-provider"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/business-promo-kit"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/family-kids"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: buildCanonicalUrl("/tools/choose-kids-activity"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: buildCanonicalUrl("/tools/choose-birthday-provider"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: buildCanonicalUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildCanonicalUrl("/contact"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: buildCanonicalUrl("/partnerships"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: buildCanonicalUrl("/privacy"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: buildCanonicalUrl("/terms"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: buildCanonicalUrl("/accessibility"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...businesses.map((business) => ({
      url: buildBusinessCanonicalUrl(business.slug),
      lastModified: new Date(
        business.last_reviewed_at ?? business.updated_at ?? business.published_at
      ),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...categories.map((category) => ({
      url: buildCategoryCanonicalUrl(category.slug),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
  ];
}
