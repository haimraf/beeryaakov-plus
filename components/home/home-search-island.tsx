"use client";

import type { ReactNode } from "react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { HomeSearchControlsContext } from "@/components/home/home-search-controls-context";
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
  const pendingScrollToResultsRef = useRef(false);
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

  const scrollToResultsArea = useCallback(() => {
    const scrollWhenReady = (attemptsRemaining: number) => {
      requestAnimationFrame(() => {
        const node = resultsRef.current;
        if (!node) {
          if (attemptsRemaining > 0) {
            scrollWhenReady(attemptsRemaining - 1);
          }
          return;
        }

        requestAnimationFrame(() => {
          const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          const headerOffset = window.innerWidth < 640 ? 72 : 88;
          const top =
            node.getBoundingClientRect().top + window.scrollY - headerOffset;

          node.focus({ preventScroll: true });
          window.scrollTo({
            top: Math.max(top, 0),
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        });
      });
    };

    scrollWhenReady(20);
  }, []);

  const requestScrollToResultsArea = useCallback(() => {
    pendingScrollToResultsRef.current = true;
    if (hasResultReadyFilters) {
      pendingScrollToResultsRef.current = false;
      scrollToResultsArea();
    }
  }, [hasResultReadyFilters, scrollToResultsArea]);

  const handleQuickSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    trackFunnelEvent("quick_search_click", {
      query: suggestion,
      source: "homepage",
    });
    requestScrollToResultsArea();
  };

  useEffect(() => {
    if (!pendingScrollToResultsRef.current) {
      return;
    }
    if (!hasActiveFilters) {
      pendingScrollToResultsRef.current = false;
      return;
    }
    if (!hasResultReadyFilters) {
      return;
    }

    pendingScrollToResultsRef.current = false;
    scrollToResultsArea();
  }, [
    filteredBusinesses.length,
    hasActiveFilters,
    hasResultReadyFilters,
    scrollToResultsArea,
  ]);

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

  const controls = useMemo(
    () => ({
      query,
      selectedCategory,
      openNowOnly,
      setQuery,
      setSelectedCategory,
      setOpenNowOnly,
      scrollToResultsArea: requestScrollToResultsArea,
    }),
    [query, selectedCategory, openNowOnly, requestScrollToResultsArea]
  );

  return (
    <HomeSearchControlsContext.Provider value={controls}>
    <main
      id="main-content"
      className="min-h-screen bg-[#FBF7EF] text-[#14231E] transition-colors"
    >
      <section className="relative overflow-hidden border-b border-[#EEE5D8] bg-[linear-gradient(180deg,#FFF8EA_0%,#FBF7EF_100%)] transition-colors">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,143,131,0.08),transparent_42%,rgba(245,196,81,0.12))]" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,rgba(251,247,239,0),#FBF7EF)]" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:py-14">
          {heroContent}

          <div className="space-y-5 rounded-[2rem] border motion-safe:md:by-fade-up-2 border-[#E8DDD0] bg-[#FFFEFA] p-5 shadow-[0_26px_60px_rgba(90,64,28,0.12)]">
            <div className="rounded-3xl border border-[#DDE9DF] bg-[#F5FBF7] px-4 py-3">
              <p className="text-xs font-semibold text-[#0F766E]">חיפוש מקומי חכם</p>
              <p className="mt-1 text-sm text-[#5C6B64]">התחילו מחיפוש. זו הדרך המהירה ביותר להגיע לעסק מתאים.</p>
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
                  requestScrollToResultsArea();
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
                  requestScrollToResultsArea();
                }
              }}
            />

            {quickSuggestions.length > 0 ? (
              <div
                className="flex flex-wrap items-center gap-2 border-t border-[#EEE5D8] pt-4"
                aria-label="חיפושים מהירים"
              >
                <span className="text-xs font-medium text-[#6A766F]">
                  חיפושים מהירים:
                </span>
                {quickSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleQuickSuggestionClick(suggestion)}
                    className="rounded-full border border-[#E8DDD0] bg-[#FBF7EF] px-3 py-1.5 text-xs font-semibold text-[#4F5F58] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:bg-[#F5FBF7] hover:text-[#14231E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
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
              tabIndex={-1}
              className="space-y-3 focus:outline-none"
              aria-labelledby="filtered-results-title"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="filtered-results-title"
                  className="text-xl font-black text-[#14231E]"
                >
                  {filteredBusinesses.length} תוצאות
                </h2>
                {selectedCategory ? (
                  <p
                    aria-live="polite"
                    className="inline-flex items-center gap-2 rounded-full border border-[#BCE0D2] bg-[#F5FBF7] px-3 py-1.5 text-xs font-semibold text-[#0F766E]"
                  >
                    מציגים תוצאות עבור: {selectedCategory}
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("")}
                      className="rounded-full px-1.5 text-[#0F766E] transition hover:text-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83]"
                      aria-label="ניקוי סינון קטגוריה"
                    >
                      ×
                    </button>
                  </p>
                ) : null}
              </div>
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
            <div ref={assignResultsRef} tabIndex={-1} className="focus:outline-none">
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
    </HomeSearchControlsContext.Provider>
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
      className="rounded-[1.75rem] border border-[#E8DDD0] bg-[#FFFEFA] px-5 py-7 shadow-[0_18px_42px_rgba(90,64,28,0.08)] sm:px-7"
    >
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <p className="text-xs font-bold text-[#0F766E]">
          {eyebrow}
        </p>
        <h2
          id="zero-search-loop-title"
          className="text-xl font-black leading-tight text-[#14231E] sm:text-2xl"
        >
          {headline}
        </h2>
        {contextLine ? (
          <p className="text-sm leading-7 text-[#5C6B64]">{contextLine}</p>
        ) : null}
        <p className="text-sm leading-7 text-[#4F5F58] sm:text-base">
          {supportingLine}
        </p>
        {openNowOnly ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onTurnOffOpenNow}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]"
            >
              כיבוי הסינון &quot;פתוחים עכשיו&quot;
            </button>
          </div>
        ) : null}
        <p className="rounded-2xl border border-[#DDE9DF] bg-[#F5FBF7] px-4 py-3 text-sm leading-7 text-[#4F5F58]">
          <span className="font-semibold text-[#0F766E]">בעל עסק?</span>{" "}
          ההופעה הבסיסית ב־BY+ היא בחינם. כל כרטיס עובר בדיקה ידנית לפני פרסום.
        </p>
        <p className="text-xs leading-6 text-[#6A766F]">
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
            className="inline-flex justify-center rounded-xl bg-[#0F8F83] px-3.5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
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
            className="inline-flex justify-center rounded-xl border border-[#DDE9DF] bg-[#F5FBF7] px-3.5 py-2.5 text-sm font-bold text-[#0F766E] transition hover:border-[#0F8F83] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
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
            className="inline-flex justify-center rounded-xl border border-[#D9CDBB] bg-[#FFFEFA] px-3.5 py-2.5 text-sm font-bold text-[#1F342E] transition hover:border-[#0F8F83] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] sm:py-2"
          >
            הצטרפות עסק בחינם
          </button>
        </div>
        {hasQuery ? (
          <p className="text-xs leading-6 text-[#6A766F]">
            החיפוש יעבור לטופס כדי שנדע מה חיפשתם.
          </p>
        ) : null}
      </div>
    </section>
  );
}
