import Link from "next/link";

import HomeSearchIsland, {
  type SearchableBusiness,
} from "@/components/home/home-search-island";
import { HomeSubmitBusinessLink } from "@/components/home/home-tracked-cta";
import PublishedBusinessCard from "@/components/home/published-business-card";
import ResidentCategoriesSection from "@/components/home/resident-categories-section";
import BusinessCardClickTracker from "@/components/shared/business-card-click-tracker";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { compactSearchText, normalizeSearchText } from "@/lib/business-search";
import { type BusinessRow } from "@/lib/businesses";
import {
  getHomepageCategoryShortcuts,
  normalizeBusinessCategoryName,
} from "@/lib/categories";
import { HOMEPAGE_CONTENT } from "@/lib/homepage-content";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import { buildBusinessPath } from "@/lib/share-links";

type Props = { publishedBusinesses: BusinessRow[] };

function buildSearchableBusiness(business: BusinessRow): SearchableBusiness {
  return {
    business,
    haystack: normalizeSearchText(
      [
        business.name,
        business.description,
        business.address ?? "",
        getMeaningfulNeighborhood(business.neighborhood) ?? "",
        business.category,
      ].join(" ")
    ),
    compactName: compactSearchText(business.name),
    category: business.category,
    normalizedCategory: normalizeBusinessCategoryName(business.category),
  };
}

function getBusinessFreshnessTimestamp(business: BusinessRow): number | null {
  const raw = business.published_at ?? business.updated_at;
  if (!raw) {
    return null;
  }

  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function getRecentlyAddedBusinesses(items: BusinessRow[]): BusinessRow[] {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  return items
    .filter((business) => {
      const timestamp = getBusinessFreshnessTimestamp(business);
      return timestamp !== null && timestamp >= sevenDaysAgo && timestamp <= now;
    })
    .sort(
      (a, b) =>
        (getBusinessFreshnessTimestamp(b) ?? 0) -
        (getBusinessFreshnessTimestamp(a) ?? 0)
    )
    .slice(0, HOMEPAGE_CONTENT.recentlyAddedLimit);
}

export default function HomeExperience({ publishedBusinesses }: Props) {
  const visibleCategories = getHomepageCategoryShortcuts(publishedBusinesses);
  const sortedPublishedBusinesses = [...publishedBusinesses].sort(
    compareBusinessesByAvailability
  );
  const searchableBusinesses = sortedPublishedBusinesses.map(buildSearchableBusiness);
  const recentlyAddedBusinesses = getRecentlyAddedBusinesses(publishedBusinesses);
  const featuredBusinesses = sortedPublishedBusinesses.slice(
    0,
    HOMEPAGE_CONTENT.featuredBusinessLimit
  );
  const quickSuggestions =
    visibleCategories.length > 0
      ? visibleCategories.map((category) => category.name).slice(0, 5)
      : [...HOMEPAGE_CONTENT.fallbackQuickSuggestions];

  return (
    <HomeSearchIsland
      publishedBusinesses={sortedPublishedBusinesses}
      searchableBusinesses={searchableBusinesses}
      quickSuggestions={quickSuggestions}
      heroContent={<HeroContent />}
      introContent={<TrustSignals />}
      alwaysBeforeResultsContent={
        <ResidentCategoriesSection visibleCategories={visibleCategories} />
      }
      idleBeforeResultsContent={
        <RecentlyAddedSection businesses={recentlyAddedBusinesses} />
      }
      preResultsCta={null}
      idleResultsContent={
        <FeaturedBusinessesSection
          businesses={featuredBusinesses}
          totalCount={publishedBusinesses.length}
        />
      }
      afterResultsContent={<JoinByplusSection />}
    />
  );
}

function HeroContent() {
  const { hero } = HOMEPAGE_CONTENT;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-sm font-black text-[#0F766E] motion-safe:md:by-fade-up">
          {hero.eyebrow}
        </p>
        <p className="text-sm font-medium text-[#66746D] motion-safe:md:by-fade-up">
          {hero.independenceNotice}
        </p>
        <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#14231E] sm:text-5xl">
          <TextHighlight>{hero.title}</TextHighlight>
        </h1>
        <p className="max-w-xl text-base leading-8 text-[#4F5F58] sm:text-lg">
          {hero.description}
        </p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
          <a
            href={hero.primaryCtaHref}
            className="by-button by-button--primary gap-2.5 px-5 text-sm font-black focus:outline-none"
          >
            <PublicIcon name="search" className="h-4 w-4" />
            <span>{hero.primaryCta}</span>
          </a>
          <HomeSubmitBusinessLink
            href={hero.secondaryCtaHref}
            className="by-button by-button--secondary gap-2.5 px-5 text-sm font-black focus:outline-none"
          >
            <PublicIcon name="plus-circle" className="h-4 w-4" />
            <span>{hero.secondaryCta}</span>
          </HomeSubmitBusinessLink>
        </div>
      </div>
    </div>
  );
}

function TrustSignals() {
  return (
    <section
      aria-label="BY+ trust signals"
      className="border-y border-[#E8DDD0] bg-[#F4EFE6] px-4 py-4 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-[#43534C]">
        {HOMEPAGE_CONTENT.trustSignals.map((signal, index) => (
          <span key={signal} className="inline-flex items-center gap-2">
            {index > 0 ? (
              <span aria-hidden="true" className="hidden text-[#9AB0A5] sm:inline">
                &middot;
              </span>
            ) : null}
            <PublicIcon
              name={index === 1 ? "shield-check" : "sparkles"}
              className="h-3.5 w-3.5 text-[#0F8F83]"
            />
            {signal}
          </span>
        ))}
      </div>
    </section>
  );
}

function RecentlyAddedSection({ businesses }: { businesses: BusinessRow[] }) {
  if (businesses.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4" aria-labelledby="recently-added-title">
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#0F766E]">
          {HOMEPAGE_CONTENT.recentlyAdded.eyebrow}
        </p>
        <h2 id="recently-added-title" className="text-xl font-black text-[#14231E]">
          {HOMEPAGE_CONTENT.recentlyAdded.title}
        </h2>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {businesses.map((business) => (
          <li key={business.id}>
            <RecentlyAddedCard business={business} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentlyAddedCard({ business }: { business: BusinessRow }) {
  return (
    <BusinessCardClickTracker
      href={buildBusinessPath(business.slug)}
      businessSlug={business.slug}
      businessName={business.name}
      category={business.category}
      source="homepage"
      className="by-card by-card--interactive by-focus-ring group block h-full p-4 focus:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-bold text-[#0F766E]">{business.category}</p>
          <h3 className="line-clamp-2 break-words text-base font-black leading-7 text-[#14231E] transition group-hover:text-[#0F766E]">
            {business.name}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
          <PublicIcon name="sparkles" className="h-3 w-3" />
          {HOMEPAGE_CONTENT.recentlyAdded.badge}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#5C6B64]">
        {business.description}
      </p>
    </BusinessCardClickTracker>
  );
}

function FeaturedBusinessesSection({
  businesses,
  totalCount,
}: {
  businesses: BusinessRow[];
  totalCount: number;
}) {
  if (businesses.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4" aria-labelledby="featured-businesses-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#0F766E]">
            {totalCount.toLocaleString("he-IL")} {HOMEPAGE_CONTENT.featured.countSuffix}
          </p>
          <h2 id="featured-businesses-title" className="text-xl font-black text-[#14231E]">
            {HOMEPAGE_CONTENT.featured.title}
          </h2>
        </div>
        <Link
          href="/businesses"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] underline decoration-[#9BD8CE] underline-offset-4 transition hover:text-[#0B4F49] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FBF7EF]"
        >
          {HOMEPAGE_CONTENT.featured.allBusinessesLabel}
          <PublicIcon name="layout-grid" className="h-3.5 w-3.5" />
        </Link>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {businesses.map((business) => (
          <li key={business.id}>
            <PublishedBusinessCard business={business} source="homepage" compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

function JoinByplusSection() {
  const { joinCta } = HOMEPAGE_CONTENT;

  return (
    <section
      id="join-byplus"
      className="by-card by-card--raised grid gap-5 border-[#DDE9DF] p-6 sm:grid-cols-[1fr_auto] sm:items-center"
      aria-labelledby="join-title"
    >
      <div className="space-y-2">
        <h2 id="join-title" className="text-2xl font-black leading-tight text-[#14231E]">
          {joinCta.title}
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-[#5C6B64] sm:text-base">
          {joinCta.description}
        </p>
      </div>
      <HomeSubmitBusinessLink
        href={joinCta.href}
        className="by-button by-button--primary w-full px-5 text-sm font-black focus:outline-none sm:w-auto"
      >
        {joinCta.label}
      </HomeSubmitBusinessLink>
    </section>
  );
}
