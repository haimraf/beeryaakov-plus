"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SearchForm from "@/components/home/search-form";
import SpotlightBusinessCard from "@/components/home/spotlight-business-card";
import PublicIcon from "@/components/shared/public-icon";
import TextHighlight from "@/components/shared/text-highlight";
import {
  countPublishedFounders,
  FOUNDER_QUOTA,
  type BusinessRow,
} from "@/lib/businesses";
import {
  compareBusinessesByAvailability,
  isBusinessOpenNow,
} from "@/lib/availability";
import {
  getVisibleCategories,
  normalizeBusinessCategoryName,
} from "@/lib/categories";
import { trackLaunchEvent } from "@/lib/launch-events";
import { trackFunnelEvent } from "@/lib/funnel-events";
import { trackSearchEvent } from "@/lib/search-events";
import {
  buildBusinessOwnerInviteShareUrl,
  buildBusinessPath,
} from "@/lib/share-links";

type Props = {
  publishedBusinesses: BusinessRow[];
};

// Fallback quick-search chips for the empty pre-launch state, when we have
// no real categories to show yet. Values are intentionally common queries
// that map to typical neighborhood needs.
const FALLBACK_QUICK_SUGGESTIONS = [
  "קפה",
  "טכנאי מזגנים",
  "מספרה",
  "אופטיקה",
];

const trustSignals = [
  "יוזמה פרטית ועצמאית",
  "נבדק ידנית",
  "מדריך מקומי עצמאי",
  "לעסקים ונותני שירותים: הופעה בסיסית ללא עלות",
];

const trustSignalIcons = ["map-pin", "shield-check", "sparkles"] as const;

const howItWorksSteps = [
  {
    title: "מגישים מועמדות",
    text: "עסק, נותן שירות או תושב ממליצים על עסק או בעל מקצוע מקומי שראוי להופיע במאגר.",
  },
  {
    title: "מסננים בקפידה",
    text: "מוודאים שהמידע אמיתי, ברור ורלוונטי לתושבי באר יעקב.",
  },
  {
    title: "מקבלים חותמת BY+",
    text: "עסקים ונותני שירותים שעברו בדיקה מקבלים נראות, פרטי קשר ונוכחות מקומית שאפשר לסמוך עליה.",
  },
];

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

type SearchableBusiness = {
  business: BusinessRow;
  haystack: string;
  normalizedCategory: string;
};

function buildSearchableBusiness(business: BusinessRow): SearchableBusiness {
  return {
    business,
    haystack: normalize(
      [
        business.name,
        business.description,
        business.address ?? "",
        business.neighborhood ?? "",
        business.category,
      ].join(" ")
    ),
    normalizedCategory: normalizeBusinessCategoryName(business.category),
  };
}

function filterSearchableBusinesses(
  items: SearchableBusiness[],
  query: string,
  selectedCategory: string
): BusinessRow[] {
  const q = normalize(query);
  const normalizedSelectedCategory =
    selectedCategory.length > 0
      ? normalizeBusinessCategoryName(selectedCategory)
      : "";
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

function getNewThisWeekBusinesses(items: BusinessRow[]): BusinessRow[] {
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
    .slice(0, 6);
}

function getBusinessFreshnessTimestamp(business: BusinessRow): number | null {
  const raw = business.published_at ?? business.updated_at;
  if (!raw) {
    return null;
  }
  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export default function HomeExperience({ publishedBusinesses }: Props) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  // Deferring the query lets the input update immediately while filtering
  // runs at lower priority — keystrokes feel snappy on older devices.
  const deferredQuery = useDeferredValue(query);
  const resultsRef = useRef<HTMLElement | null>(null);
  const assignResultsRef = (node: HTMLElement | null) => {
    resultsRef.current = node;
  };
  const lastTrackedSearchRef = useRef("");

  const visibleCategories = useMemo(
    () => getVisibleCategories(publishedBusinesses),
    [publishedBusinesses]
  );
  const sortedPublishedBusinesses = useMemo(
    () => [...publishedBusinesses].sort(compareBusinessesByAvailability),
    [publishedBusinesses]
  );
  // Build the per-business normalized haystack once per list — rebuilding it
  // on every keystroke is the main source of typing lag on older devices.
  const searchableBusinesses = useMemo(
    () => sortedPublishedBusinesses.map(buildSearchableBusiness),
    [sortedPublishedBusinesses]
  );
  const recentBusinesses = useMemo(
    () => sortedPublishedBusinesses.slice(0, 6),
    [sortedPublishedBusinesses]
  );
  const featuredBusiness = recentBusinesses[0] ?? null;
  const supportingBusinesses = recentBusinesses.slice(1);
  const newThisWeekBusinesses = useMemo(
    () => getNewThisWeekBusinesses(sortedPublishedBusinesses),
    [sortedPublishedBusinesses]
  );
  const hasPublishedBusinesses = publishedBusinesses.length > 0;
  const hasActiveFilters =
    query.trim().length > 0 || selectedCategory !== "" || openNowOnly;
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
  const publishedFounderCount = useMemo(
    () => countPublishedFounders(publishedBusinesses),
    [publishedBusinesses]
  );
  // Quick-search chips: prefer real categories (max 5). When the catalog is
  // empty (pre-launch), fall back to common queries so the user has hints.
  const quickSuggestions = useMemo<string[]>(
    () =>
      visibleCategories.length > 0
        ? visibleCategories.map((category) => category.name).slice(0, 5)
        : FALLBACK_QUICK_SUGGESTIONS,
    [visibleCategories]
  );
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
    <main id="main-content" className="min-h-screen bg-[radial-gradient(140%_130%_at_80%_0%,#142347_0%,#081122_48%,#050914_100%)] text-[#EEF0FF] transition-colors">
      <section className="relative overflow-hidden border-b border-[rgba(99,102,241,0.22)] bg-[linear-gradient(170deg,rgba(8,17,34,0.98),rgba(5,9,20,0.96))] transition-colors">
        {/*
          Decorative animated blobs in the hero background. Sit behind content
          (z-0) and use mix-blend-screen so they brighten without overpowering.
          `prefers-reduced-motion` (handled in globals.css) disables the pulse.
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-80 dark:opacity-100"
        >
          <div className="absolute -right-[10%] -top-[15%] h-80 w-80 rounded-full bg-[#4F6FE8] opacity-12 mix-blend-multiply blur-[120px] dark:opacity-20 dark:mix-blend-screen [animation:pulse_5s_ease-in-out_infinite]" />
          <div
            className="absolute -bottom-[20%] -left-[10%] h-[28rem] w-[28rem] rounded-full bg-[#2DD4BF] opacity-12 mix-blend-multiply blur-[120px] dark:opacity-15 dark:mix-blend-screen [animation:pulse_6s_ease-in-out_infinite]"
            style={{ animationDelay: "1.5s" }}
          />
          <div
            className="absolute left-[25%] top-[30%] h-72 w-72 rounded-full bg-[#8B5CF6] opacity-10 mix-blend-multiply blur-[120px] dark:opacity-15 dark:mix-blend-screen [animation:pulse_7s_ease-in-out_infinite]"
            style={{ animationDelay: "3s" }}
          />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center lg:py-14">
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="by-fade-up text-sm font-black text-[#4F6FE8]">
                BY+ | המדריך המקומי של באר יעקב
              </p>
              <p className="by-fade-up text-sm font-medium text-[#9DA3C8]">
                יוזמה פרטית ועצמאית, לא שירות עירוני
              </p>
              <h1 className="by-fade-up-2 max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#EEF0FF] sm:text-5xl">
                <TextHighlight>התשובה שלכם ב-10 שניות</TextHighlight>. בלי חפירות, בלי רעש.
              </h1>
              <p className="by-fade-up-2 max-w-xl text-base leading-7 text-[#9DA3C8] sm:text-lg">
                BY+ הוא הפורטל המקומי והעצמאי החדש של העיר. המטרה שלנו פשוטה:
                לאפשר לכם למצוא כל עסק, שירות או בעל מקצוע בבאר יעקב במהירות שיא.
              </p>
              <div className="by-fade-up-3 max-w-xl rounded-2xl border border-[rgba(45,212,191,0.24)] bg-[linear-gradient(130deg,rgba(45,212,191,0.10),rgba(79,111,232,0.08))] px-4 py-3 text-sm leading-7 text-[#C3C8E8] shadow-[0_18px_40px_rgba(13,17,42,0.38)] backdrop-blur">
                <span className="font-semibold text-[#2DD4BF]">
                  גדל בהדרגה:
                </span>{" "}
                קודם איכות, אחר כך כמות. עסקים ונותני שירותים מוצגים באתר רק לאחר בדיקה ואישור.
              </div>
            </div>

            <div className="by-fade-up-3 space-y-3 rounded-2xl border border-[rgba(99,102,241,0.22)] bg-[rgba(8,17,34,0.42)] p-3 backdrop-blur">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#94A3B8]">עקרונות המערכת</p>
              <ul className="flex flex-wrap gap-2 text-sm text-[#9DA3C8]" aria-label="עקרונות BY+">
                {trustSignals.map((signal) => (
                  <li
                    key={signal}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.26)] bg-[rgba(22,23,40,0.78)] px-3.5 py-2 shadow-[0_6px_20px_rgba(8,12,30,0.35)]"
                  >
                    <PublicIcon
                      name={getTrustSignalIcon(signal)}
                      className="h-3.5 w-3.5 text-[#2DD4BF]"
                    />
                    {signal}
                  </li>
                ))}
              </ul>
            </div>
            <div className="by-fade-up-3 grid grid-cols-[auto_1fr] items-center gap-3 rounded-2xl border border-[rgba(245,196,81,0.36)] bg-[linear-gradient(140deg,rgba(38,27,6,0.5),rgba(17,24,39,0.66))] px-4 py-3">
              <div className="flex items-center gap-1.5 rounded-xl border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-3 py-2 text-center">
                <PublicIcon name="award" className="h-4 w-4 text-[#F5C451]" />
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#D8C187]">
                  אבן דרך
                </p>
              </div>
              <p className="text-sm leading-6 text-[#C8CEDA]">
                <span className="font-semibold text-[#F5C451]">נבחרת המייסדים הראשונה הושלמה.</span>{" "}
                המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית.
              </p>
            </div>
          </div>

          <div className="by-fade-up-2 space-y-5 rounded-3xl border border-[rgba(99,102,241,0.42)] bg-[linear-gradient(155deg,rgba(13,22,43,0.9),rgba(18,30,58,0.84),rgba(9,13,31,0.92))] p-5 shadow-[0_30px_80px_rgba(5,9,20,0.62)] backdrop-blur-2xl">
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
                <span className="text-xs font-medium text-[#5B6080]">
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

      <section
        aria-labelledby="value-prop-title"
        className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 lg:py-8"
      >
        <div className="rounded-3xl border border-[rgba(45,212,191,0.32)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7),rgba(9,13,31,0.92))] p-6 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl sm:p-7">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
              למה BY+?
            </p>
            <h2
              id="value-prop-title"
              className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
            >
              מחפשים עסק, שירות או בעל מקצוע בבאר יעקב והסביבה?
            </h2>
            <p className="text-base leading-7 text-[#C8CEDA] sm:text-lg">
              פה תמצאו את התשובה: מסודרת, מאומתת, במקום אחד.
            </p>
            <p className="text-sm leading-7 text-[#9DA3C8] sm:text-base">
              יש מקומות שטובים לשיחה של הרגע. BY+ נבנה בשביל התשובה שנשארת:
              כרטיסים מסודרים, מידע שנבדק ידנית, וחיפוש שאפשר לחזור אליו גם מחר.
            </p>
          </div>
          <ul
            aria-label="המאפיינים של המדריך"
            className="mt-5 flex flex-wrap gap-2 border-t border-[rgba(99,108,200,0.18)] pt-4 text-xs font-semibold"
          >
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              מסודר לפי קטגוריות
            </li>
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              מאומת ע&quot;י הצוות
            </li>
            <li className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-[#5EEAD4]">
              עדכני
            </li>
          </ul>
        </div>
      </section>

      <LocalPulseSection
        publishedBusinesses={publishedBusinesses}
        publishedFounderCount={publishedFounderCount}
      />

      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 lg:py-10">
        {visibleCategories.length > 0 ? (
          <section className="space-y-5 rounded-3xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.78),rgba(18,30,58,0.64))] p-5 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl" aria-labelledby="categories-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#4F6FE8]">קטגוריות בעיר</p>
                <h2
                  id="categories-title"
                  className="text-xl font-black text-slate-950 dark:text-[#EEF0FF]"
                >
                  מה מחפשים היום?
                </h2>
              </div>

              {selectedCategory ? (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className="rounded-full px-2.5 py-1.5 text-sm font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-slate-50 dark:text-[#9DA3C8] dark:decoration-[rgba(99,108,200,0.45)] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#0D0E1A]"
                >
                  כל הקטגוריות
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {visibleCategories.map((category) => {
                const isActive = selectedCategory === category.name;
                return (
                  <Link
                    key={category.slug}
                    href={`/category/${category.slug}`}
                    className={`group rounded-2xl border px-3 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] ${isActive
                      ? "border-[#4F6FE8] bg-[linear-gradient(140deg,rgba(79,111,232,0.25),rgba(99,102,241,0.14))] text-[#EEF0FF]"
                      : "border-[rgba(99,108,200,0.25)] bg-[rgba(17,24,39,0.76)] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] transition group-hover:text-[#C7D2FE]">
                      <PublicIcon name="tags" className="h-3.5 w-3.5" />
                      קטגוריה
                    </span>
                    <span className="mt-0.5 block text-base">{category.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {hasPublishedBusinesses ? (
          <FounderMilestoneV2
            totalCount={publishedBusinesses.length}
            founderCount={publishedFounderCount}
          />
        ) : null}

        {!hasActiveFilters && newThisWeekBusinesses.length > 0 ? (
          <section
            className="space-y-3"
            aria-labelledby="new-this-week-title"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  עדכונים חיים
                </p>
                <h2
                  id="new-this-week-title"
                  className="text-xl font-semibold text-[#EEF0FF]"
                >
                  חדש השבוע ב־BY+
                </h2>
              </div>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {newThisWeekBusinesses.map((business) => (
                <li key={business.id}>
                  <NewThisWeekCard business={business} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section
          className="grid gap-4 rounded-2xl border border-[rgba(34,230,210,0.3)] bg-[linear-gradient(140deg,rgba(20,184,166,0.12),rgba(99,102,241,0.1))] p-5 shadow-[0_16px_40px_rgba(8,17,34,0.35)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="send-owner-title"
        >
          <div className="space-y-1">
            <h2
              id="send-owner-title"
              className="text-lg font-semibold text-[#EEF0FF]"
            >
              מכירים עסק או נותן שירות שחייבים להופיע כאן?
            </h2>
            <p className="text-sm leading-6 text-[#9DA3C8]">
              שלחו להם את BY+.{" "}
              <TextHighlight>ההופעה הבסיסית בחינם</TextHighlight> ונבדקת ידנית.
            </p>
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-bold text-[#A5F0E1]">
              <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
              עסק או נותן שירות שאושר מקבל גם ערכת פרסום מוכנה - טקסטים ונכסים לשיתוף.
            </p>
          </div>
          <a
            href={buildBusinessOwnerInviteShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackLaunchEvent({ eventName: "invite_business_click" });
              trackLaunchEvent({ eventName: "send_to_business_owner_click" });
            }}
            className="inline-flex w-full justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2"
          >
            שלחו את BY+ לעסק
          </a>
        </section>

        {hasActiveFilters ? (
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
                    <PublishedBusinessCard business={business} source="homepage" />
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

        {!hasActiveFilters && hasPublishedBusinesses ? (
          <LaunchTrustStrip count={publishedBusinesses.length} />
        ) : null}

        {!hasActiveFilters && hasPublishedBusinesses ? (
          <section
            className="space-y-4"
            aria-labelledby="recent-businesses-title"
          >
            <p className="text-sm font-semibold text-[#4F6FE8]">המאגר המקומי</p>
            <h2
              id="recent-businesses-title"
              className="text-xl font-semibold text-[#EEF0FF]"
            >
              העסקים המקומיים שכבר קיבלו חותמת BY+
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              מציגים טעימה מהעסקים ונותני השירותים שעלו ל־BY+. לרשימה המלאה, לחצו על &quot;לכל
              העסקים&quot;.
            </p>
            {featuredBusiness ? (
              <div className="space-y-4">
                <SpotlightBusinessCard business={featuredBusiness} />
                {supportingBusinesses.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.14em] text-[#94A3B8]">עוד עסקים שאושרו</p>
                    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {supportingBusinesses.map((business) => (
                        <li key={business.id}>
                          <PublishedBusinessCard business={business} source="homepage" />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {sortedPublishedBusinesses.length > recentBusinesses.length ? (
                  <div className="flex justify-center pt-2">
                    <Link
                      href="/businesses"
                      className="inline-flex rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
                    >
                      לכל העסקים שעלו ל־BY+
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {!hasPublishedBusinesses && !hasActiveFilters ? (
          <>
            <section
              className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)]"
              aria-labelledby="founder-offer-title"
            >
              <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[#4F6FE8]">
                    הצעת השקה לעסקים
                  </p>
                  <h2
                    id="founder-offer-title"
                    className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
                  >
                    50 עסקים בלבד יפתחו את נבחרת המייסדים
                  </h2>
                </div>
                <div className="space-y-3 text-base leading-7 text-[#9DA3C8]">
                  <p>
                    בתקופת ההשקה, 50 עסקים מקומיים שיעברו סינון ידני יקבלו
                    חותמת איכות BY+, עדיפות בהופעה ואפשרות להציע הטבת פתיחה
                    לתושבים.
                  </p>
                  <FounderProgressBanner
                    count={publishedFounderCount}
                    variant="inline"
                  />
                  <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                    הפרסום באתר יתבצע רק לאחר בדיקה ואישור.
                  </p>
                </div>
              </div>
            </section>

            <section
              id="how-it-works"
              className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)]"
              aria-labelledby="how-it-works-title"
            >
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#4F6FE8]">
                  תהליך ההצטרפות
                </p>
                <h2
                  id="how-it-works-title"
                  className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
                >
                  איך זה עובד?
                </h2>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {howItWorksSteps.map((step, index) => (
                  <article
                    key={step.title}
                    className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(79,111,232,0.16)] text-sm font-semibold text-[#EEF0FF]">
                      {index + 1}
                    </div>
                    <h3 className="text-lg font-semibold text-[#EEF0FF]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#9DA3C8]">
                      {step.text}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : null}

        <section
          id="join-byplus"
          className="grid gap-5 rounded-3xl border border-[rgba(45,212,191,0.28)] bg-[linear-gradient(140deg,rgba(20,184,166,0.12),rgba(99,102,241,0.1))] p-6 shadow-[0_16px_45px_rgba(8,17,34,0.35)] sm:grid-cols-[1fr_auto] sm:items-center"
          aria-labelledby="join-title"
        >
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              הצטרפות ל־BY+
            </p>
            <h2
              id="join-title"
              className="text-2xl font-black leading-tight text-[#EEF0FF]"
            >
              מכירים עסק, בעל מקצוע או נותן שירות שצריך להופיע כאן?
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base">
              המליצו או הגישו עסק, בעל מקצוע או נותן שירות לבדיקה. ההופעה הבסיסית בחינם,
              וכל פרט נבדק ידנית לפני פרסום.
            </p>
            <Link
              href="/tools"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#A7F3D0] transition hover:-translate-y-0.5 hover:border-[rgba(45,212,191,0.5)] hover:text-[#5EEAD4] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="sparkles" className="h-3.5 w-3.5" />
              <span>
                חדש: כלים קצרים לתושבים ולעסקים - צ׳קליסטים, מדריכים וערכת
                פרסום לעסק.
              </span>
            </Link>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/how-it-works"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                איך זה עובד?
              </Link>
              <Link
                href="/about"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                על המיזם
              </Link>
              <Link
                href="/join?source=health-fitness-invite"
                className="font-semibold text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF]"
              >
                כושר ותנועה
              </Link>
            </div>
          </div>

          <Link
            href="/join?source=homepage-cta"
            onClick={() =>
              trackFunnelEvent("submit_business_click", {
                source: "homepage",
              })
            }
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_26px_rgba(79,111,232,0.22)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(79,111,232,0.32)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] active:scale-95 sm:w-auto"
          >
            הגישו עסק / המלצה
          </Link>
        </section>
      </section>
    </main>
  );
}

function LocalPulseSection({
  publishedBusinesses,
  publishedFounderCount,
}: {
  publishedBusinesses: BusinessRow[];
  publishedFounderCount: number;
}) {
  const totalCount = publishedBusinesses.length;
  const safeFounderCount = Math.max(
    0,
    Math.min(publishedFounderCount, FOUNDER_QUOTA)
  );
  const founderRemaining = Math.max(0, FOUNDER_QUOTA - safeFounderCount);
  const founderCohortClosed = founderRemaining === 0;
  const founderCardEyebrow = founderCohortClosed
    ? "אבן דרך"
    : "נבחרת המייסדים";
  const founderCardTitle = founderCohortClosed
    ? "המחזור הראשון הושלם"
    : "נבחרת המייסדים";
  const founderCardCopy = founderCohortClosed
    ? "נבחרת המייסדים הראשונה הושלמה. המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית."
    : `${safeFounderCount}/${FOUNDER_QUOTA} מקומות נתפסו. עסקים ונותני שירותים מתאימים עדיין יכולים להצטרף בחינם לאחר בדיקה. נשארו עוד ${founderRemaining} מקומות לנבחרת המייסדים הראשונה.`;
  const founderCardCtaLabel = founderCohortClosed
    ? "הוספת עסק למאגר המקומי"
    : "הצטרפות לנבחרת";
  const founderCardCtaHref = founderCohortClosed
    ? "/join?source=local-pulse-directory"
    : "/join?source=local-pulse-founder";

  return (
    <section
      className="border-b border-[rgba(99,108,200,0.14)] bg-[#0D0E1A] px-4 py-8 transition-colors sm:px-8"
      aria-labelledby="local-pulse-title"
    >
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
            הדופק המקומי
          </p>
          <h2
            id="local-pulse-title"
            className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
          >
            הדופק המקומי של BY+
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8] sm:text-base">
            מה חדש, מה חסר, ומה כדאי לשלוח לעסק או לנותן השירות הבא, בלי רעש ובלי לחפש מחדש כל פעם.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#C8D0F2]">
                <PublicIcon name="layout-grid" className="h-3 w-3 text-[#9AA9FF]" />
                המאגר
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                {totalCount} עסקים ונותני שירותים כבר במאגר
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                מאגר מקומי שנבנה ידנית, כרטיס אחרי כרטיס, כדי שתושבים ימצאו תשובה מהר.
              </p>
            </div>
            <Link
              href="/businesses"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(99,102,241,0.32)] bg-[rgba(79,111,232,0.10)] px-3 py-1.5 text-xs font-semibold text-[#9AA9FF] transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="search" className="h-3.5 w-3.5" />
              לכל העסקים
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(245,196,81,0.34)] bg-[linear-gradient(150deg,rgba(38,27,6,0.55),rgba(17,24,39,0.72))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#F5C451]">
                <PublicIcon name="award" className="h-3 w-3" />
                {founderCardEyebrow}
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                {founderCardTitle}
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">{founderCardCopy}</p>
            </div>
            <Link
              href={founderCardCtaHref}
              onClick={() =>
                trackFunnelEvent("submit_business_click", {
                  source: "homepage",
                })
              }
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-3 py-1.5 text-xs font-semibold text-[#F5C451] transition hover:-translate-y-0.5 hover:bg-[rgba(245,196,81,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="plus-circle" className="h-3.5 w-3.5" />
              {founderCardCtaLabel}
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#C8D0F2]">
                <PublicIcon name="search" className="h-3 w-3 text-[#9AA9FF]" />
                חסר במאגר?
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                חסר במאגר?
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                חיפשתם עסק, נותן שירות או בעל מקצוע ולא מצאתם? שלחו לנו שם, תחום או קישור ונבדוק ידנית.
              </p>
            </div>
            <Link
              href="/join?source=local-pulse-missing"
              onClick={() =>
                trackFunnelEvent("submit_business_click", {
                  source: "homepage",
                })
              }
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(99,102,241,0.32)] bg-[rgba(79,111,232,0.10)] px-3 py-1.5 text-xs font-semibold text-[#9AA9FF] transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="send" className="h-3.5 w-3.5" />
              דווחו מה חסר
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[rgba(45,212,191,0.32)] bg-[linear-gradient(150deg,rgba(20,184,166,0.12),rgba(13,22,43,0.86))] p-4 shadow-[0_14px_40px_rgba(4,8,24,0.32)] backdrop-blur-xl">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.10)] px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#5EEAD4]">
                <PublicIcon name="send" className="h-3 w-3" />
                מכירים עסק או נותן שירות טוב?
              </span>
              <h3 className="text-base font-black leading-6 text-[#EEF0FF]">
                מכירים עסק או נותן שירות טוב?
              </h3>
              <p className="text-xs leading-6 text-[#9DA3C8]">
                פוסט נעלם. כרטיס BY+ נשאר. שלחו לבעל העסק או לנותן השירות הצטרפות בסיסית בחינם.
              </p>
            </div>
            <a
              href={buildBusinessOwnerInviteShareUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackLaunchEvent({ eventName: "invite_business_click" });
                trackLaunchEvent({ eventName: "send_to_business_owner_click" });
              }}
              className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
            >
              <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
              שלחו לעסק
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
function LaunchTrustStrip({ count }: { count: number }) {
  const safeCount = Math.max(0, count);
  const hasReachedMilestone = safeCount >= FOUNDER_QUOTA;
  const eyebrow = hasReachedMilestone ? "המאגר המקומי" : "נבחרת ההשקה";
  const title = hasReachedMilestone
    ? "היעד הראשון הושלם"
    : "נבחרת ההשקה של BY+";
  const body = hasReachedMilestone
    ? "המאגר המקומי כבר עומד על רגליו וממשיך לגדול. כל עסק או נותן שירות נבדק ידנית לפני פרסום, והכרטיס שלו מוכן לשיתוף בקבוצות מקומיות."
    : "העסקים ונותני השירותים הראשונים שעלו לבאר יעקב פלוס ועוזרים לבנות את המאגר המקומי. כל פרסום עובר בדיקה ידנית, והכרטיס מוכן לשיתוף בקבוצות מקומיות.";
  const trustBadgeLabel = hasReachedMilestone
    ? `${safeCount} עסקים כבר במאגר`
    : `${safeCount} מתוך ${FOUNDER_QUOTA} עסקים ראשונים`;
  return (
    <section
      aria-labelledby="launch-trust-title"
      className="rounded-3xl border border-[rgba(99,108,200,0.28)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7),rgba(9,13,31,0.94))] p-5 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
            {eyebrow}
          </p>
          <h2
            id="launch-trust-title"
            className="text-xl font-black leading-tight text-[#EEF0FF] sm:text-2xl"
          >
            {title}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#C8CEDA] sm:text-base">
            {body}
          </p>
          <ul
            aria-label="סימני אמון של נבחרת ההשקה"
            className="flex flex-wrap gap-2 pt-1"
          >
            <li>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.10)] px-2.5 py-1.5 text-xs font-bold text-[#5EEAD4] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                <PublicIcon name="award" className="h-3.5 w-3.5" />
                {trustBadgeLabel}
              </span>
            </li>
            <li>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1.5 text-xs font-bold text-[#C8D0F2] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                <PublicIcon name="shield-check" className="h-3.5 w-3.5 text-[#2DD4BF]" />
                נבדקו ידנית
              </span>
            </li>
            <li>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-2.5 py-1.5 text-xs font-bold text-[#C8D0F2] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                <PublicIcon name="send" className="h-3.5 w-3.5 text-[#9AA9FF]" />
                מוכנים לשיתוף
              </span>
            </li>
          </ul>
        </div>
        <Link
          href="/businesses"
          className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2"
        >
          לכל העסקים
        </Link>
      </div>
    </section>
  );
}

function NewThisWeekCard({ business }: { business: BusinessRow }) {
  return (
    <Link
      href={buildBusinessPath(business.slug)}
      onClick={() =>
        trackFunnelEvent("business_card_click", {
          business_slug: business.slug,
          business_name: business.name,
          category: business.category,
          source: "homepage",
        })
      }
      className="group block h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-slate-50 dark:border-[rgba(99,108,200,0.18)] dark:bg-[#161728] dark:shadow-[0_12px_30px_rgba(0,0,0,0.18)] dark:hover:border-[rgba(45,212,191,0.35)] dark:focus:ring-offset-[#0D0E1A]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-bold text-[#4F6FE8] dark:text-[#9AA9FF]">
            {business.category}
          </p>
          <h3 className="break-words text-base font-black leading-7 text-slate-950 transition group-hover:text-[#4F6FE8] dark:text-[#EEF0FF] dark:group-hover:text-[#2DD4BF]">
            {business.name}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(45,212,191,0.35)] bg-[radial-gradient(circle_at_30%_20%,rgba(45,212,191,0.22),rgba(79,111,232,0.12))] px-2.5 py-1 text-xs font-semibold text-[#2DD4BF]">
          <PublicIcon name="sparkles" className="h-3 w-3" />
          חדש
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500 dark:text-[#9DA3C8]">
        {business.description}
      </p>
    </Link>
  );
}

function getZeroStateSearchTerm(query: string, selectedCategory: string): string {
  return query.trim() || selectedCategory || "החיפוש הזה";
}

function getTrustSignalIcon(signal: string) {
  const index = trustSignals.indexOf(signal);
  return trustSignalIcons[index] ?? "shield-check";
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
  const eyebrow = openNowOnly ? "סינון פתוחים עכשיו" : "המאגר עוד נבנה";
  const headline = openNowOnly
    ? "לא מצאנו עסק פתוח עכשיו לפי שעות מובנות."
    : "לא מצאתם? זה בדיוק מה שאנחנו בונים.";
  const contextLine = openNowOnly
    ? "יכול להיות שיש עסקים שפועלים בתיאום מראש. נסו לכבות את הסינון או לשלוח לנו עסק חסר לבדיקה."
    : trimmedQuery
      ? `לא מצאנו עדיין עסק שמתאים ל"${trimmedQuery}".`
      : selectedCategory
        ? `לא מצאנו עדיין עסק בקטגוריה "${selectedCategory}".`
        : null;
  const supportingLine = openNowOnly
    ? "הסינון מבוסס על שעות שנבדקו והוזנו במערכת. מומלץ לוודא מול העסק לפני הגעה."
    : "שלחו לנו איזה עסק, נותן שירות או בעל מקצוע חסר ונבדוק ידנית אם מתאים למאגר.";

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
            המלצה על עסק חסר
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
      </div>
    </section>
  );
}

/**
 * Founder offer progress bar.
 *
 * - "default" variant renders a standalone banner card, used above the
 *   recently-published list once at least one founder business is live.
 * - "inline" variant renders a slim element used inside the pre-launch
 *   founder offer panel; in that state count is usually 0 and we frame
 *   it as an invitation to the founder cohort rather than a tense "0 / 50".
 */
function FounderProgressBanner({
  count,
  variant = "default",
}: {
  count: number;
  variant?: "default" | "inline";
}) {
  const safeCount = Math.max(0, Math.min(count, FOUNDER_QUOTA));
  const remaining = Math.max(0, FOUNDER_QUOTA - safeCount);
  const percent = Math.round((safeCount / FOUNDER_QUOTA) * 100);

  const headline =
    safeCount === 0
      ? `נבחרת המייסדים נפתחה: ${FOUNDER_QUOTA} מקומות בלבד`
      : `נבחרת המייסדים נפתחה. ${safeCount}/${FOUNDER_QUOTA} מקומות נתפסו`;
  const subline =
    safeCount === 0
      ? "העסקים הראשונים שיאושרו יקבלו חותמת איכות BY+ ונראות מייסדים."
      : remaining > 0
        ? `נשארו ${remaining} מקומות לנבחרת העוגן.`
        : "נבחרת המייסדים נסגרה.";

  if (variant === "inline") {
    return (
      <div
        className="by-founder-progress space-y-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-[rgba(251,191,36,0.25)] dark:bg-[rgba(251,191,36,0.06)]"
        aria-label="התקדמות נבחרת המייסדים"
      >
        <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="font-semibold text-[#FBBF24]">{headline}</span>
          <span className="text-xs text-slate-500 dark:text-[#9DA3C8]">{subline}</span>
        </div>
        <p className="text-xs leading-6 text-slate-500 dark:text-[#9DA3C8]">
          נבחרת המייסדים מוגבלת ל־50 עסקים ראשונים, אבל הופעה בסיסית ב־BY+ תישאר בחינם גם בהמשך.
        </p>
        <div
          aria-hidden="true"
          className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(251,191,36,0.15)]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#FBBF24] to-[#F97316] transition-[width] duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <section
      className="by-founder-progress rounded-3xl border border-[rgba(245,196,81,0.35)] bg-[linear-gradient(145deg,rgba(38,27,6,0.55),rgba(99,69,8,0.22),rgba(17,24,39,0.72))] p-5 shadow-[0_18px_42px_rgba(251,191,36,0.08)] backdrop-blur"
      aria-label="התקדמות נבחרת המייסדים"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-[#F5C451]">{headline}</p>
          <p className="text-xs text-[#9DA3C8]">{subline}</p>
          <p className="text-xs text-[#5B6080]">
            נבחרת המייסדים מוגבלת ל־50 עסקים ראשונים, אבל הופעה בסיסית ב־BY+ תישאר בחינם גם בהמשך.
          </p>
        </div>
        <div className="min-w-[84px] rounded-2xl border border-[rgba(245,196,81,0.45)] bg-[rgba(245,196,81,0.12)] px-3 py-2 text-center">
          <p className="text-xl font-black text-[#F5C451]">{safeCount}/50</p>
          <p className="text-[11px] text-[#D8C187]">מקומות נתפסו</p>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[rgba(251,191,36,0.15)]"
      >
        <div
          className="h-full rounded-full bg-gradient-to-l from-[#FBBF24] to-[#F97316] transition-[width] duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
  );
}

/**
 * V2 milestone block: a premium "local launch dashboard" card combining the
 * real database count with the founder cohort progress. Replaces the older
 * default-variant FounderProgressBanner on the homepage once businesses
 * exist in the catalog.
 */
function FounderMilestoneV2({
  totalCount,
  founderCount,
}: {
  totalCount: number;
  founderCount: number;
}) {
  const safeFounderCount = Math.max(
    0,
    Math.min(founderCount, FOUNDER_QUOTA)
  );
  const founderRemaining = Math.max(0, FOUNDER_QUOTA - safeFounderCount);
  const cohortClosed = founderRemaining === 0;
  const milestoneHeadline = cohortClosed
    ? "נבחרת המייסדים הראשונה הושלמה"
    : "נבחרת המייסדים נבנית עכשיו";
  const milestoneBody = cohortClosed
    ? `${safeFounderCount} עסקים ונותני שירותים הצטרפו למחזור הראשון של BY+. המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית.`
    : "המאגר המקומי ממשיך לקבל עסקים ונותני שירותים מתאימים לאחר בדיקה ידנית.";

  return (
    <section
      aria-labelledby="founder-milestone-v2-title"
      className="relative overflow-hidden rounded-3xl border border-[rgba(245,196,81,0.36)] bg-[linear-gradient(150deg,rgba(38,27,6,0.55),rgba(13,22,43,0.86),rgba(9,13,31,0.92))] p-5 shadow-[0_22px_60px_rgba(4,8,24,0.45)] backdrop-blur-xl sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#F5C451]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#4F6FE8]/10 blur-3xl"
      />

      <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#F5C451]">
            <PublicIcon name="award" className="h-3 w-3" />
            אבן דרך
          </span>
          <h2
            id="founder-milestone-v2-title"
            className="text-2xl font-black leading-tight text-[#EEF0FF] sm:text-3xl"
          >
            <TextHighlight>{totalCount}</TextHighlight> עסקים כבר במאגר המקומי
          </h2>
          <p className="text-sm font-semibold leading-7 text-[#F5C451] sm:text-base">
            {milestoneHeadline}
          </p>
          <p className="text-sm leading-7 text-[#C8CEDA] sm:text-base">
            {milestoneBody}
          </p>
          {cohortClosed ? (
            <p className="text-xs leading-6 text-[#9DA3C8]">
              בהמשך, ככל שהאתר יגדל, נבחן סבבים, קמפיינים או פעילויות ממוקדות לעסקים ונותני שירותים נוספים.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:min-w-[200px]">
          <div className="rounded-2xl border border-[rgba(245,196,81,0.45)] bg-[rgba(245,196,81,0.10)] p-4 text-center shadow-[0_14px_40px_rgba(245,196,81,0.08)]">
            <div className="flex items-center justify-center gap-2">
              <PublicIcon name="award" className="h-5 w-5 text-[#F5C451]" />
              <p className="text-3xl font-black leading-none text-[#F5C451]">
                {safeFounderCount}
              </p>
            </div>
            <p className="mt-2 text-[11px] font-semibold tracking-[0.14em] text-[#D8C187]">
              {cohortClosed ? "מחזור ראשון · הושלם" : "נבחרת המייסדים הראשונה"}
            </p>
          </div>

          <Link
            href="/join?source=founder-progress-v2"
            onClick={() =>
              trackFunnelEvent("submit_business_click", {
                source: "homepage",
              })
            }
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-4 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            <PublicIcon name="plus-circle" className="h-4 w-4" />
            הוספת עסק / המלצה
          </Link>

          <a
            href={buildBusinessOwnerInviteShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackLaunchEvent({ eventName: "invite_business_click" });
              trackLaunchEvent({ eventName: "send_to_business_owner_click" });
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3.5 py-2 text-xs font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
          >
            <PublicIcon name="whatsapp" className="h-3.5 w-3.5" />
            שלחו את BY+ לעסק
          </a>
        </div>
      </div>
    </section>
  );
}
