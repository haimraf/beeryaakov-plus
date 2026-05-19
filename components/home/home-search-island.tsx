"use client";

import type { ReactNode } from "react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SearchForm from "@/components/home/search-form";
import { isBusinessOpenNow } from "@/lib/availability";
import type { BusinessRow } from "@/lib/businesses";
import { trackFunnelEvent } from "@/lib/funnel-events";
import { trackLaunchEvent } from "@/lib/launch-events";
import { trackSearchEvent } from "@/lib/search-events";
import { buildBusinessOwnerInviteShareUrl } from "@/lib/share-links";

export type SearchableBusiness = {
  business: BusinessRow;
  haystack: string;
  normalizedCategory: string;
};

type HomeSearchIslandProps = {
  publishedBusinesses: BusinessRow[];
  searchableBusinesses: SearchableBusiness[];
  quickSuggestions: string[];
  heroContent: ReactNode;
  introContent: ReactNode;
  alwaysBeforeResultsContent: ReactNode;
  idleBeforeResultsContent: ReactNode;
  preResultsCta: ReactNode;
  idleResultsContent: ReactNode;
  afterResultsContent: ReactNode;
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function filterSearchableBusinesses(
  items: SearchableBusiness[],
  query: string,
  selectedCategory: string
): BusinessRow[] {
  const q = normalize(query);
  const normalizedSelectedCategory = normalize(selectedCategory);
  const result: BusinessRow[] = [];
  for (const entry of items) {
    if (
      normalizedSelectedCategory !== "" &&
      entry.normalizedCategory !== normalizedSelectedCategory
    ) {
      continue;
    }
    if (q.length > 0 && !entry.haystack.includes(q)) {
      continue;
    }
    result.push(entry.business);
  }
  return result;
}

export default function HomeSearchIsland({
  publishedBusinesses,
  searchableBusinesses,
  quickSuggestions,
  heroContent,
  introContent,
  alwaysBeforeResultsContent,
  idleBeforeResultsContent,
  preResultsCta,
  idleResultsContent,
  afterResultsContent,
}: HomeSearchIslandProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  // Deferring the query lets the input update immediately while filtering
  // runs at lower priority so keystrokes stay snappy on older devices.
  const deferredQuery = useDeferredValue(query);
  const resultsRef = useRef<HTMLElement | null>(null);
  const assignResultsRef = (node: HTMLElement | null) => {
    resultsRef.current = node;
  };
  const lastTrackedSearchRef = useRef("");

  const hasActiveFilters =
    query.trim().length > 0 || selectedCategory !== "" || openNowOnly;
  const hasResultReadyFilters =
    deferredQuery.trim().length > 0 || selectedCategory !== "" || openNowOnly;

  const filteredBusinesses = useMemo(() => {
    const base = filterSearchableBusinesses(
      searchableBusinesses,
      deferredQuery,
      selectedCategory
    );
    if (!openNowOnly) {
      return base;
    }
    return base.filter((business) => isBusinessOpenNow(business));
  }, [searchableBusinesses, deferredQuery, selectedCategory, openNowOnly]);

  const handleQuickSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    trackFunnelEvent("quick_search_click", {
      query: suggestion,
      source: "homepage",
    });
    requestAnimationFrame(() => {
      const node = resultsRef.current;
      if (!node) return;
      const headerOffset = 80;
      const top =
        node.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  };

  const scrollToResultsArea = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const node = resultsRef.current;
        if (!node) return;

        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        const headerOffset = window.innerWidth < 640 ? 72 : 88;
        const top =
          node.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top: Math.max(top, 0),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  };

  useEffect(() => {
    const trimmedQuery = query.trim();
    const trimmedCategory = selectedCategory.trim();
    if (trimmedQuery.length < 2 && trimmedCategory.length === 0) {
      return;
    }

    const trackingKey = `${trimmedQuery}|${trimmedCategory}|${filteredBusinesses.length}`;
    if (trackingKey === lastTrackedSearchRef.current) {
      return;
    }

    const timeout = window.setTimeout(() => {
      lastTrackedSearchRef.current = trackingKey;
      trackSearchEvent({
        query: trimmedQuery,
        selectedCategory: trimmedCategory || null,
        resultCount: filteredBusinesses.length,
      });
    }, 900);

    return () => window.clearTimeout(timeout);
  }, [filteredBusinesses.length, query, selectedCategory]);

  function handleZeroSearchSuggestion() {
    const searchTerm = getZeroStateSearchTerm(query, selectedCategory);
    const params = new URLSearchParams({
      source: "zero-search",
      q: searchTerm,
    });

    trackFunnelEvent("zero_search_invite_click", {
      source: "zero_search",
      query: searchTerm,
    });

    window.location.href = `/join?${params.toString()}`;
  }

  function handleZeroSearchBusinessOwner() {
    const searchTerm = getZeroStateSearchTerm(query, selectedCategory);
    const params = new URLSearchParams({
      submitter: "business",
      source: "zero-search-owner",
      q: searchTerm,
    });

    trackFunnelEvent("zero_search_invite_click", {
      source: "zero_search",
      query: searchTerm,
    });

    window.location.href = `/join?${params.toString()}`;
  }

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[radial-gradient(140%_130%_at_80%_0%,#142347_0%,#081122_48%,#050914_100%)] text-[#EEF0FF] transition-colors"
    >
      <section className="relative overflow-hidden border-b border-[rgba(99,102,241,0.22)] bg-[linear-gradient(170deg,rgba(8,17,34,0.98),rgba(5,9,20,0.96))] transition-colors">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-80 dark:opacity-100"
        >
          <div className="absolute -right-[10%] -top-[15%] h-80 w-80 rounded-full bg-[#4F6FE8] opacity-12 mix-blend-multiply blur-[120px] dark:opacity-20 dark:mix-blend-screen motion-safe:md:[animation:pulse_5s_ease-in-out_infinite]" />
          <div
            className="absolute -bottom-[20%] -left-[10%] h-[28rem] w-[28rem] rounded-full bg-[#2DD4BF] opacity-12 mix-blend-multiply blur-[120px] dark:opacity-15 dark:mix-blend-screen motion-safe:md:[animation:pulse_6s_ease-in-out_infinite]"
            style={{ animationDelay: "1.5s" }}
          />
          <div
            className="absolute left-[25%] top-[30%] h-72 w-72 rounded-full bg-[#8B5CF6] opacity-10 mix-blend-multiply blur-[120px] dark:opacity-15 dark:mix-blend-screen motion-safe:md:[animation:pulse_7s_ease-in-out_infinite]"
            style={{ animationDelay: "3s" }}
          />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:py-14">
          {heroContent}

          <div className="space-y-5 rounded-3xl border motion-safe:md:by-fade-up-2 border-[rgba(99,102,241,0.42)] bg-[linear-gradient(155deg,rgba(13,22,43,0.9),rgba(18,30,58,0.84),rgba(9,13,31,0.92))] p-5 shadow-[0_30px_80px_rgba(5,9,20,0.62)] backdrop-blur-2xl">
            <div className="rounded-2xl border border-[rgba(34,230,210,0.26)] bg-[linear-gradient(140deg,rgba(20,184,166,0.1),rgba(99,102,241,0.1))] px-4 py-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#CCFFFA]">חיפוש מקומי חכם</p>
              <p className="mt-1 text-sm text-[#94A3B8]">התחילו מחיפוש. זו הדרך המהירה ביותר להגיע לעסק מתאים.</p>
            </div>
            <SearchForm
              query={query}
              selectedCategoryLabel={selectedCategory || undefined}
              openNowOnly={openNowOnly}
              resultCount={filteredBusinesses.length}
              showOpenNowFilter={true}
              onQueryChange={setQuery}
              onOpenNowOnlyChange={(nextValue) => {
                setOpenNowOnly(nextValue);
                if (nextValue) {
                  scrollToResultsArea();
                }
              }}
              onClearFilters={() => {
                setQuery("");
                setSelectedCategory("");
                setOpenNowOnly(false);
              }}
              onSubmitSearch={() => {
                // Enter / mobile Search key. With an active filter we scroll
                // to the results section (which also wraps the zero-search
                // state when no business matches). Empty-state no-op so we
                // don't surprise users with an unexpected jump.
                if (hasActiveFilters) {
                  scrollToResultsArea();
                }
              }}
            />

            {quickSuggestions.length > 0 ? (
              <div
                className="flex flex-wrap items-center gap-2 border-t border-[rgba(99,102,241,0.28)] pt-4"
                aria-label="חיפושים מהירים"
              >
                <span className="text-xs font-medium text-[#94A3B8]">
                  חיפושים מהירים:
                </span>
                {quickSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleQuickSuggestionClick(suggestion)}
                    className="rounded-full border border-[rgba(99,108,200,0.3)] bg-[rgba(28,30,51,0.78)] px-3 py-1.5 text-xs font-semibold text-[#9DA3C8] transition hover:-translate-y-0.5 hover:border-[#4F6FE8] hover:bg-[rgba(79,111,232,0.14)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {introContent}

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 lg:py-10">
        {alwaysBeforeResultsContent}
        {!hasResultReadyFilters ? idleBeforeResultsContent : null}
        {preResultsCta}

        {hasResultReadyFilters ? (
          filteredBusinesses.length > 0 ? (
            <section
              ref={assignResultsRef}
              className="space-y-3"
              aria-labelledby="filtered-results-title"
            >
              <h2
                id="filtered-results-title"
                className="text-xl font-semibold text-[#EEF0FF]"
              >
                {filteredBusinesses.length} תוצאות
              </h2>
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {filteredBusinesses.map((business) => (
                  <li key={business.id}>
                    <PublishedBusinessCard
                      business={business}
                      source="homepage"
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div ref={assignResultsRef}>
              <ZeroSearchLoop
                query={query}
                selectedCategory={selectedCategory}
                openNowOnly={openNowOnly}
                onTurnOffOpenNow={() => setOpenNowOnly(false)}
                onRecommend={handleZeroSearchSuggestion}
                onBusinessOwner={handleZeroSearchBusinessOwner}
              />
            </div>
          )
        ) : null}

        {!hasResultReadyFilters && publishedBusinesses.length > 0
          ? idleResultsContent
          : null}
        {afterResultsContent}
      </section>
    </main>
  );
}

function getZeroStateSearchTerm(query: string, selectedCategory: string): string {
  return query.trim() || selectedCategory || "החיפוש הזה";
}

function ZeroSearchLoop({
  query,
  selectedCategory,
  openNowOnly,
  onTurnOffOpenNow,
  onRecommend,
  onBusinessOwner,
}: {
  query: string;
  selectedCategory: string;
  openNowOnly: boolean;
  onTurnOffOpenNow: () => void;
  onRecommend: () => void;
  onBusinessOwner: () => void;
}) {
  const trimmedQuery = query.trim();
  const hasQuery = !openNowOnly && trimmedQuery.length > 0;
  const eyebrow = openNowOnly
    ? "סינון פתוחים עכשיו"
    : hasQuery
      ? "ביקוש שחסר במאגר"
      : "המאגר עוד נבנה";
  const headline = openNowOnly
    ? "לא מצאנו עסק פתוח עכשיו לפי שעות מובנות."
    : hasQuery
      ? `חיפשתם "${trimmedQuery}" ועדיין אין לנו עסק מתאים במאגר.`
      : "לא מצאתם? זה בדיוק מה שאנחנו בונים.";
  const contextLine = openNowOnly
    ? "יכול להיות שיש עסקים שפועלים בתיאום מראש. נסו לכבות את הסינון או לשלוח לנו עסק חסר לבדיקה."
    : hasQuery
      ? null
      : selectedCategory
        ? `לא מצאנו עדיין עסק בקטגוריה "${selectedCategory}".`
        : null;
  const supportingLine = openNowOnly
    ? "הסינון מבוסס על שעות שנבדקו והוזנו במערכת. מומלץ לוודא מול העסק לפני הגעה."
    : hasQuery
      ? "שלחו לנו עסק, נותן שירות או בעל מקצוע שמתאים לחיפוש הזה, ונבדוק ידנית אם אפשר להוסיף אותו ל־BY+."
      : "שלחו לנו איזה עסק, נותן שירות או בעל מקצוע חסר ונבדוק ידנית אם מתאים למאגר.";
  const primaryCtaLabel = hasQuery
    ? "שלחו לנו עסק כזה לבדיקה"
    : "המלצה על עסק חסר";

  return (
    <section
      aria-labelledby="zero-search-loop-title"
      className="rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(145deg,rgba(13,22,43,0.82),rgba(18,30,58,0.72))] px-5 py-7 shadow-[0_22px_56px_rgba(2,6,20,0.35)] backdrop-blur-xl sm:px-7"
    >
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
          {eyebrow}
        </p>
        <h2
          id="zero-search-loop-title"
          className="text-xl font-semibold leading-tight text-[#EEF0FF] sm:text-2xl"
        >
          {headline}
        </h2>
        {contextLine ? (
          <p className="text-sm leading-7 text-[#9DA3C8]">{contextLine}</p>
        ) : null}
        <p className="text-sm leading-7 text-[#C8D0F2] sm:text-base">
          {supportingLine}
        </p>
        {openNowOnly ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onTurnOffOpenNow}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              כיבוי הסינון &quot;פתוחים עכשיו&quot;
            </button>
          </div>
        ) : null}
        <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
          <span className="font-semibold text-[#5EEAD4]">בעל עסק?</span>{" "}
          ההופעה הבסיסית ב־BY+ היא בחינם. כל כרטיס עובר בדיקה ידנית לפני פרסום.
        </p>
        <p className="text-xs leading-6 text-[#5B6080]">
          המאגר המקומי ממשיך לגדול. עסק או נותן שירות שחסר כאן היום יכול להיות מה שתושב יחפש מחר.
        </p>
        <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:items-center sm:flex-wrap sm:justify-center">
          <button
            type="button"
            onClick={() => {
              trackLaunchEvent({ eventName: "zero_search_invite_click" });
              trackFunnelEvent("zero_search_invite_click", {
                source: "zero_search",
              });
              onRecommend();
            }}
            className="inline-flex justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
          >
            {primaryCtaLabel}
          </button>
          <a
            href={buildBusinessOwnerInviteShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackLaunchEvent({ eventName: "zero_search_invite_click" });
              trackLaunchEvent({ eventName: "invite_business_click" });
              trackLaunchEvent({ eventName: "send_to_business_owner_click" });
              trackFunnelEvent("zero_search_invite_click", {
                source: "zero_search",
              });
            }}
            className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
          >
            שלחו את BY+ לעסק
          </a>
          <button
            type="button"
            onClick={() => {
              trackLaunchEvent({ eventName: "zero_search_invite_click" });
              trackFunnelEvent("zero_search_invite_click", {
                source: "zero_search",
              });
              onBusinessOwner();
            }}
            className="inline-flex justify-center rounded-xl border border-[rgba(99,108,200,0.32)] bg-[#1C1E33]/80 px-3.5 py-2.5 text-sm font-semibold text-[#DDE3FF] transition hover:border-[#4F6FE8] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2"
          >
            הצטרפות עסק בחינם
          </button>
        </div>
        {hasQuery ? (
          <p className="text-xs leading-6 text-[#5B6080]">
            החיפוש יעבור לטופס כדי שנדע מה חיפשתם.
          </p>
        ) : null}
      </div>
    </section>
  );
}
