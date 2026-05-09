"use client";

import { getBrowserSupabaseClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import PublishedBusinessCard from "@/components/home/published-business-card";
import SearchForm from "@/components/home/search-form";
import SpotlightBusinessCard from "@/components/home/spotlight-business-card";
import {
  buildSubmissionSuccessMessage,
  initialBusinessSubmissionFormState,
  isLikelyValidUrl,
  normalizeUrl,
  submissionCategories,
  type BusinessSubmissionFormState,
  type BusinessSubmissionInsert,
  type SubmissionCategory,
  type SubmissionServiceAreaType,
  type SubmissionServiceMode,
} from "@/lib/submissions";
import {
  countPublishedFounders,
  FOUNDER_QUOTA,
  type BusinessRow,
} from "@/lib/businesses";
import { compareBusinessesByAvailability } from "@/lib/availability";
import { getVisibleCategories } from "@/lib/categories";
import {
  ALL_NEIGHBORHOOD_VALUES,
  NEIGHBORHOOD_FIELD_HELPER,
  NEIGHBORHOOD_FIELD_LABEL,
  normalizeNeighborhood,
} from "@/lib/neighborhoods";
import { trackLaunchEvent } from "@/lib/launch-events";
import { trackFunnelEvent } from "@/lib/funnel-events";
import { trackSearchEvent } from "@/lib/search-events";
import {
  buildBusinessOwnerInviteShareUrl,
  buildBusinessPath,
} from "@/lib/share-links";
import { SERVICE_MODE_LABEL } from "@/lib/service-area";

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
  "לא אתר עירייה רשמי",
];

const howItWorksSteps = [
  {
    title: "מגישים מועמדות",
    text: "עסק או תושב ממליצים על עסק מקומי שראוי להופיע בנבחרת.",
  },
  {
    title: "מסננים בקפידה",
    text: "מוודאים שהמידע אמיתי, ברור ורלוונטי לתושבי באר יעקב.",
  },
  {
    title: "מקבלים חותמת BY+",
    text: "עסקים שעברו בדיקה מקבלים נראות, פרטי קשר ונוכחות מקומית שאפשר לסמוך עליה.",
  },
];

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function applyFilters(
  items: BusinessRow[],
  query: string,
  selectedCategory: string
): BusinessRow[] {
  const q = normalize(query);
  return items.filter((business) => {
    const matchesCategory =
      selectedCategory === "" || business.category === selectedCategory;
    if (!q) {
      return matchesCategory;
    }
    const haystack = normalize(
      [
        business.name,
        business.description,
        business.address ?? "",
        business.neighborhood ?? "",
        business.category,
      ].join(" ")
    );
    return matchesCategory && haystack.includes(q);
  });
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
  const hasLeadCaptureConfig = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const intentHandledRef = useRef(false);
  const resultsRef = useRef<HTMLElement | null>(null);
  const assignResultsRef = (node: HTMLElement | null) => {
    resultsRef.current = node;
  };
  const [formData, setFormData] = useState<BusinessSubmissionFormState>(
    initialBusinessSubmissionFormState
  );
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [joinNotice, setJoinNotice] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const lastTrackedSearchRef = useRef("");

  const visibleCategories = useMemo(
    () => getVisibleCategories(publishedBusinesses),
    [publishedBusinesses]
  );
  const sortedPublishedBusinesses = useMemo(
    () => [...publishedBusinesses].sort(compareBusinessesByAvailability),
    [publishedBusinesses]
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
    query.trim().length > 0 || selectedCategory !== "";
  const filteredBusinesses = useMemo(
    () =>
      applyFilters(sortedPublishedBusinesses, query, selectedCategory),
    [sortedPublishedBusinesses, query, selectedCategory]
  );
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
  const isBusinessSubmission = formData.submitter_type === "business";
  const showBusinessServiceModeFields =
    isBusinessSubmission && formData.service_area_type === "serves_beer_yaakov";
  const submitterNameLabel = isBusinessSubmission ? "שם איש קשר" : "שם מלא";
  const submitterNamePlaceholder = isBusinessSubmission
    ? "שם האדם שנוכל לדבר איתו"
    : "שם מלא";
  const categoryLabel = isBusinessSubmission ? "קטגוריה" : "קטגוריה משוערת";
  const requestDetailsLabel = isBusinessSubmission
    ? "מה העסק עושה?"
    : "על איזה עסק, שירות או בעל מקצוע תרצו להמליץ?";
  const requestDetailsPlaceholder = isBusinessSubmission
    ? "ספרו בקצרה מה העסק מציע, למי השירות מתאים, ואיפה הוא ניתן."
    : "לדוגמה: מספרה, טכנאי מזגנים, חוג ילדים, קפה שכונתי...";
  const isOtherCategorySelected = formData.suggested_category === "אחר";
  const customCategoryLabel = isBusinessSubmission
    ? "כתבו קטגוריה מתאימה"
    : "איזו קטגוריה מתאימה לדעתכם?";
  const customCategoryPlaceholder = isBusinessSubmission
    ? "לדוגמה: חנות משקאות, קיוסק, סטודיו לעיצוב..."
    : "לדוגמה: חנות משקאות, קיוסק, שירות חדש בעיר...";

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

  useEffect(() => {
    if (intentHandledRef.current) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const intent = params.get("intent");
    const rawSlug = params.get("business");
    if (
      (intent !== "business-update" && intent !== "report-mistake") ||
      !rawSlug
    ) {
      return;
    }

    intentHandledRef.current = true;
    const decodedSlug = decodeURIComponent(rawSlug);
    const relatedBusiness = publishedBusinesses.find(
      (business) =>
        business.slug === decodedSlug ||
        encodeURIComponent(business.slug) === rawSlug
    );
    const businessName = relatedBusiness?.name ?? decodedSlug;
    const isUpdateIntent = intent === "business-update";

    window.setTimeout(() => {
      setSubmitted(false);
      setJoinNotice(null);
      setSuccessMessage("");
      setFormData((currentFormData) => ({
        ...currentFormData,
        submitter_type: isUpdateIntent ? "business" : "resident",
        suggested_business_name: isUpdateIntent ? businessName : "",
        request_details: isUpdateIntent
          ? `עדכון פרטים עבור: ${businessName} (${decodedSlug})`
          : `דיווח על טעות עבור: ${businessName} (${decodedSlug})`,
      }));
      document
        .getElementById("join-byplus")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("join-name")?.focus({ preventScroll: true });
    }, 80);
  }, [publishedBusinesses]);

  function updateFormData(nextFormData: Partial<BusinessSubmissionFormState>) {
    setFormData((currentFormData) => ({
      ...currentFormData,
      ...nextFormData,
    }));
  }

  function handleZeroSearchSuggestion() {
    const searchTerm = getZeroStateSearchTerm(query, selectedCategory);
    const suggestedCategory = findSuggestedCategoryForSearch(
      searchTerm,
      selectedCategory,
      visibleCategories
    );

    setSubmitted(false);
    setJoinNotice(null);
    setSuccessMessage("");
    setFormData((currentFormData) => ({
      ...currentFormData,
      submitter_type: "resident",
      suggested_category: suggestedCategory,
      custom_category: "",
      request_details: `חיפשתי: ${searchTerm}. אשמח להמליץ על עסק או שירות מתאים לנבחרת.`,
    }));

    window.setTimeout(() => {
      document
        .getElementById("join-byplus")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("join-request")?.focus({ preventScroll: true });
    }, 80);
  }

  function handleZeroSearchBusinessOwner() {
    const searchTerm = getZeroStateSearchTerm(query, selectedCategory);
    const suggestedCategory = findSuggestedCategoryForSearch(
      searchTerm,
      selectedCategory,
      visibleCategories
    );

    setSubmitted(false);
    setJoinNotice(null);
    setSuccessMessage("");
    setFormData((currentFormData) => ({
      ...currentFormData,
      submitter_type: "business",
      suggested_category: suggestedCategory,
      custom_category: "",
    }));

    window.setTimeout(() => {
      document
        .getElementById("join-byplus")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("join-name")?.focus({ preventScroll: true });
    }, 80);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setJoinNotice(null);

    trackFunnelEvent("submit_business_click", {
      source: "homepage",
    });

    // Honeypot: hidden field "homepage_url" that real users never see/fill.
    // Bots that auto-fill every field will populate it. We pretend the
    // submission succeeded so the bot doesn't retry, but we never write to
    // the DB. Costs ~5ms; cheapest spam protection that exists.
    const nativeFormData = new FormData(event.currentTarget);
    const honeypot = String(nativeFormData.get("homepage_url") ?? "").trim();
    if (honeypot.length > 0) {
      setSuccessMessage("תודה! קיבלנו את הפרטים. אם נצטרך מידע נוסף, נחזור אליכם.");
      setSubmitted(true);
      setFormData(initialBusinessSubmissionFormState);
      return;
    }

    if (!formData.consent_given) {
      setJoinNotice(
        "כדי לשלוח את הפרטים צריך לאשר שימוש בהם לצורך חזרה אליכם ובדיקת הפנייה."
      );
      return;
    }

    if (isBusinessSubmission) {
      if (!isLikelyValidUrl(formData.website_url)) {
        setJoinNotice(
          "כתובת אתר אינטרנט נראית לא תקינה. אפשר להשאיר ריק או לתקן ולנסות שוב."
        );
        return;
      }
      if (!isLikelyValidUrl(formData.social_url)) {
        setJoinNotice(
          "הקישור לפייסבוק / אינסטגרם נראה לא תקין. אפשר להשאיר ריק או לתקן ולנסות שוב."
        );
        return;
      }
    }

    setLoading(true);

    try {
      if (!hasLeadCaptureConfig) {
        setJoinNotice("משהו השתבש בשליחה. נסו שוב בעוד רגע.");
        return;
      }

      const supabase = getBrowserSupabaseClient();
      if (!supabase) {
        throw new Error("Missing Supabase public configuration.");
      }

      const nullableText = (value: string): string | null => {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : null;
      };
      const selectedCategory =
        formData.suggested_category === "אחר"
          ? formData.custom_category.trim()
          : formData.suggested_category;

      if (isOtherCategorySelected && selectedCategory.length === 0) {
        setJoinNotice("בחרתם “אחר” — כתבו לנו בקצרה איזו קטגוריה מתאימה.");
        return;
      }

      const submission: BusinessSubmissionInsert = {
        submitter_type: formData.submitter_type,
        submitter_name: formData.submitter_name.trim(),
        contact_info: formData.contact_info.trim(),
        request_details: formData.request_details.trim(),
        suggested_business_name: isBusinessSubmission
          ? formData.suggested_business_name.trim() || null
          : null,
        suggested_category: selectedCategory || null,
        city: "באר יעקב",
        status: "pending",
        source: "homepage",
        consent_given: formData.consent_given,
        business_address: isBusinessSubmission
          ? nullableText(formData.business_address)
          : null,
        neighborhood: isBusinessSubmission
          ? normalizeNeighborhood(formData.neighborhood)
          : null,
        public_phone: isBusinessSubmission
          ? nullableText(formData.public_phone)
          : null,
        public_whatsapp: isBusinessSubmission
          ? nullableText(formData.public_whatsapp)
          : null,
        opening_hours_text: isBusinessSubmission
          ? nullableText(formData.opening_hours_text)
          : null,
        website_url: isBusinessSubmission
          ? normalizeUrl(formData.website_url)
          : null,
        social_url: isBusinessSubmission
          ? normalizeUrl(formData.social_url)
          : null,
        service_area_type: isBusinessSubmission
          ? formData.service_area_type
          : null,
        service_mode:
          isBusinessSubmission &&
            formData.service_area_type === "serves_beer_yaakov"
            ? formData.service_mode || null
            : null,
        service_area_note:
          isBusinessSubmission &&
            formData.service_area_type === "serves_beer_yaakov"
            ? nullableText(formData.service_area_note)
            : null,
      };

      const { error } = await supabase
        .from("business_submissions")
        .insert([submission]);

      if (error) {
        throw error;
      }

      setSuccessMessage(buildSubmissionSuccessMessage(submission));
      setSubmitted(true);
      setFormData(initialBusinessSubmissionFormState);
    } catch (error) {
      console.error("Submission Error:", error);
      setJoinNotice("משהו השתבש בשליחה. נסו שוב בעוד רגע.");
    } finally {
      setLoading(false);
    }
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
                יוזמה פרטית ועצמאית, לא אתר עירייה רשמי
              </p>
              <h1 className="by-fade-up-2 max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#EEF0FF] sm:text-5xl">
                התשובה שלכם ב-10 שניות. בלי חפירות, בלי קבוצות.
              </h1>
              <p className="by-fade-up-2 max-w-xl text-base leading-7 text-[#9DA3C8] sm:text-lg">
                BY+ הוא הפורטל המקומי והעצמאי החדש של העיר. המטרה שלנו פשוטה:
                לאפשר לכם למצוא כל עסק, שירות או בעל מקצוע בבאר יעקב במהירות שיא.
              </p>
              <div className="by-fade-up-3 max-w-xl rounded-2xl border border-[rgba(45,212,191,0.24)] bg-[linear-gradient(130deg,rgba(45,212,191,0.10),rgba(79,111,232,0.08))] px-4 py-3 text-sm leading-7 text-[#C3C8E8] shadow-[0_18px_40px_rgba(13,17,42,0.38)] backdrop-blur">
                <span className="font-semibold text-[#2DD4BF]">
                  נפתח בהדרגה:
                </span>{" "}
                קודם איכות, אחר כך כמות. עסקים מוצגים באתר רק לאחר בדיקה ואישור.
              </div>
            </div>

            <div className="by-fade-up-3 space-y-3 rounded-2xl border border-[rgba(99,102,241,0.22)] bg-[rgba(8,17,34,0.42)] p-3 backdrop-blur">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#94A3B8]">עקרונות המערכת</p>
              <ul className="flex flex-wrap gap-2 text-sm text-[#9DA3C8]" aria-label="עקרונות BY+">
                {trustSignals.map((signal) => (
                  <li
                    key={signal}
                    className="rounded-full border border-[rgba(99,108,200,0.26)] bg-[rgba(22,23,40,0.78)] px-3.5 py-2 shadow-[0_6px_20px_rgba(8,12,30,0.35)]"
                  >
                    {signal}
                  </li>
                ))}
              </ul>
            </div>
            <div className="by-fade-up-3 grid grid-cols-[auto_1fr] items-center gap-3 rounded-2xl border border-[rgba(245,196,81,0.36)] bg-[linear-gradient(140deg,rgba(38,27,6,0.5),rgba(17,24,39,0.66))] px-4 py-3">
              <div className="rounded-xl border border-[rgba(245,196,81,0.4)] bg-[rgba(245,196,81,0.12)] px-3 py-2 text-center">
                <p className="text-xl font-black text-[#F5C451]">{publishedFounderCount}/{FOUNDER_QUOTA}</p>
                <p className="text-[11px] text-[#D8C187]">נבחרת המייסדים</p>
              </div>
              <p className="text-sm leading-6 text-[#C8CEDA]">
                התקדמות אמיתית של עסקים שאושרו ידנית. בלי נתונים מנופחים ובלי רעש.
              </p>
            </div>
          </div>

          <div className="by-fade-up-2 space-y-5 rounded-3xl border border-[rgba(99,102,241,0.42)] bg-[linear-gradient(155deg,rgba(13,22,43,0.9),rgba(18,30,58,0.84),rgba(9,13,31,0.92))] p-5 shadow-[0_30px_80px_rgba(5,9,20,0.62)] backdrop-blur-2xl">
            <div className="rounded-2xl border border-[rgba(34,230,210,0.26)] bg-[linear-gradient(140deg,rgba(20,184,166,0.1),rgba(99,102,241,0.1))] px-4 py-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#CCFFFA]">חיפוש מקומי חכם</p>
              <p className="mt-1 text-sm text-[#94A3B8]">התחילו מחיפוש — זו הדרך המהירה ביותר להגיע לעסק מתאים.</p>
            </div>
            <SearchForm
              query={query}
              selectedCategoryLabel={selectedCategory || undefined}
              openNowOnly={openNowOnly}
              resultCount={filteredBusinesses.length}
              showOpenNowFilter={false}
              onQueryChange={setQuery}
              onOpenNowOnlyChange={setOpenNowOnly}
              onClearFilters={() => {
                setQuery("");
                setSelectedCategory("");
                setOpenNowOnly(false);
              }}
            />

            {quickSuggestions.length > 0 ? (
              <div
                className="flex flex-wrap items-center gap-2.5 border-t border-[rgba(99,102,241,0.28)] pt-4"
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
                    className="rounded-full border border-[rgba(99,108,200,0.3)] bg-[rgba(28,30,51,0.78)] px-3.5 py-2 text-xs font-semibold text-[#9DA3C8] transition hover:-translate-y-0.5 hover:border-[#4F6FE8] hover:bg-[rgba(79,111,232,0.14)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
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
              מחפשים עסק או שירות בבאר יעקב והסביבה?
            </h2>
            <p className="text-base leading-7 text-[#C8CEDA] sm:text-lg">
              פה תמצאו את התשובה — מסודרת, מאומתת, במקום אחד.
            </p>
            <p className="text-sm leading-7 text-[#9DA3C8] sm:text-base">
              בלי לחכות לפוסט השבועי, בלי לגלול בקבוצות, בלי{" "}
              <span className="font-semibold text-[#C3C8E8]">
                &quot;מישהו מכיר?&quot;
              </span>
              .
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

      <CityPulseSection />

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
                  className="rounded-full px-3 py-2 text-sm font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-slate-50 dark:text-[#9DA3C8] dark:decoration-[rgba(99,108,200,0.45)] dark:hover:text-[#EEF0FF] dark:focus:ring-offset-[#0D0E1A]"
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
                    className={`group rounded-2xl border px-3 py-3 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] ${isActive
                      ? "border-[#4F6FE8] bg-[linear-gradient(140deg,rgba(79,111,232,0.25),rgba(99,102,241,0.14))] text-[#EEF0FF]"
                      : "border-[rgba(99,108,200,0.25)] bg-[rgba(17,24,39,0.76)] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="block text-[11px] text-[#94A3B8] transition group-hover:text-[#C7D2FE]">קטגוריה</span>
                    <span className="mt-0.5 block text-base">{category.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {hasPublishedBusinesses && publishedFounderCount > 0 ? (
          <FounderProgressBanner count={publishedFounderCount} />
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
              מכירים עסק שחייב להופיע כאן?
            </h2>
            <p className="text-sm leading-6 text-[#9DA3C8]">
              שלחו לו את BY+ — ההופעה הבסיסית בחינם ונבדקת ידנית.
            </p>
            <p className="text-xs leading-6 text-[#7C8499]">
              המאגר המקומי נבנה עכשיו — עסק שחסר כאן היום יכול להיות העסק שתושב יחפש מחר.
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
            className="inline-flex w-full justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-4 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2.5"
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
            <p className="text-sm font-semibold text-[#4F6FE8]">נבחרת המייסדים</p>
            <h2
              id="recent-businesses-title"
              className="text-xl font-semibold text-[#EEF0FF]"
            >
              העסקים המקומיים שכבר קיבלו חותמת BY+
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              מציגים טעימה מהעסקים שעלו ל־BY+. לרשימה המלאה — לחצו על &quot;לכל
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
                      className="inline-flex rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A]"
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
          className="grid gap-6 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-4 py-6 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:px-6 lg:grid-cols-[0.9fr_1.1fr]"
          aria-labelledby="join-title"
        >
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#4F6FE8]">
                נבחרת המייסדים נפתחה
              </p>
              <h2
                id="join-title"
                className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
              >
                מי ראוי להיכנס לנבחרת של באר יעקב?
              </h2>
              <p className="text-base leading-7 text-[#9DA3C8]">
                ההופעה הבסיסית ב־BY+ היא בחינם — לעסקים מקומיים, נותני שירותים
                ומקומות בבאר יעקב. כל בקשה עוברת בדיקה ידנית לפני פרסום, ואין
                דמי הצטרפות או דמי מנוי.
              </p>
              <p className="text-sm leading-7 text-[#9DA3C8]">
                כרטיס בסיסי כולל פרטי קשר, וואטסאפ ישיר, ניווט וקישור לשיתוף.{" "}
                <Link
                  href="/how-it-works"
                  className="font-semibold text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.45)] underline-offset-4 transition hover:text-[#5EEAD4]"
                >
                  איך זה עובד?
                </Link>
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4 text-sm leading-7 text-[#9DA3C8]">
              <p className="font-semibold text-[#EEF0FF]">תושבים?</p>
              <p>
                המליצו על עסק, שירות או בעל מקצוע שמגיע לו מקום בנבחרת המקומית.
                כל מועמדות עוברת בדיקה ידנית לפני שהיא מקבלת חותמת BY+.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-4">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label
                    className="block text-sm font-semibold text-[#EEF0FF]"
                    htmlFor="join-type"
                  >
                    איך נגדיר אתכם?
                  </label>
                  <select
                    id="join-type"
                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    value={formData.submitter_type}
                    onChange={(event) =>
                      updateFormData({
                        submitter_type: event.target
                          .value as BusinessSubmissionFormState["submitter_type"],
                        suggested_business_name:
                          event.target.value === "resident"
                            ? ""
                            : formData.suggested_business_name,
                      })
                    }
                  >
                    <option value="resident">תושב/ת</option>
                    <option value="business">בעל/ת עסק</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    className="block text-sm font-semibold text-[#EEF0FF]"
                    htmlFor="join-name"
                  >
                    {submitterNameLabel}
                  </label>
                  <input
                    id="join-name"
                    required
                    type="text"
                    value={formData.submitter_name}
                    onChange={(event) =>
                      updateFormData({ submitter_name: event.target.value })
                    }
                    placeholder={submitterNamePlaceholder}
                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                </div>

                {isBusinessSubmission ? (
                  <div className="space-y-2">
                    <label
                      className="block text-sm font-semibold text-[#EEF0FF]"
                      htmlFor="join-suggested-business"
                    >
                      שם העסק
                    </label>
                    <input
                      id="join-suggested-business"
                      required
                      type="text"
                      value={formData.suggested_business_name}
                      onChange={(event) =>
                        updateFormData({
                          suggested_business_name: event.target.value,
                        })
                      }
                      placeholder="שם העסק כפי שתרצו שיופיע בהמשך"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>
                ) : null}

                {!isBusinessSubmission ? (
                  <div className="space-y-2">
                    <label
                      className="block text-sm font-semibold text-[#EEF0FF]"
                      htmlFor="join-contact"
                    >
                      איך חוזרים אליכם?
                    </label>
                    <input
                      id="join-contact"
                      required
                      type="text"
                      value={formData.contact_info}
                      onChange={(event) =>
                        updateFormData({ contact_info: event.target.value })
                      }
                      placeholder="טלפון / וואטסאפ / אימייל"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>
                ) : null}

                {isBusinessSubmission ? (
                  <div className="space-y-2">
                    <label
                      className="block text-sm font-semibold text-[#EEF0FF]"
                      htmlFor="join-category"
                    >
                      {categoryLabel}
                    </label>
                    <select
                      id="join-category"
                      required
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      value={formData.suggested_category}
                      onChange={(event) =>
                        updateFormData({
                          suggested_category: event.target
                            .value as BusinessSubmissionFormState["suggested_category"],
                          custom_category:
                            event.target.value === "אחר"
                              ? formData.custom_category
                              : "",
                        })
                      }
                    >
                      <option value="">בחרו קטגוריה</option>
                      {submissionCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {isOtherCategorySelected ? (
                      <div className="space-y-2 rounded-2xl border border-[rgba(79,111,232,0.22)] bg-[#111220] p-3">
                        <label
                          className="block text-sm font-semibold text-[#EEF0FF]"
                          htmlFor="join-custom-category"
                        >
                          {customCategoryLabel}
                        </label>
                        <input
                          id="join-custom-category"
                          required
                          type="text"
                          value={formData.custom_category}
                          onChange={(event) =>
                            updateFormData({
                              custom_category: event.target.value,
                            })
                          }
                          placeholder={customCategoryPlaceholder}
                          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="space-y-2">
                  <label
                    className="block text-sm font-semibold text-[#EEF0FF]"
                    htmlFor="join-request"
                  >
                    {requestDetailsLabel}
                  </label>
                  <textarea
                    id="join-request"
                    required
                    value={formData.request_details}
                    onChange={(event) =>
                      updateFormData({ request_details: event.target.value })
                    }
                    placeholder={requestDetailsPlaceholder}
                    className="min-h-28 w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                </div>

                {!isBusinessSubmission ? (
                  <div className="space-y-2">
                    <label
                      className="block text-sm font-semibold text-[#EEF0FF]"
                      htmlFor="join-category"
                    >
                      {categoryLabel}
                    </label>
                    <select
                      id="join-category"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      value={formData.suggested_category}
                      onChange={(event) =>
                        updateFormData({
                          suggested_category: event.target
                            .value as BusinessSubmissionFormState["suggested_category"],
                          custom_category:
                            event.target.value === "אחר"
                              ? formData.custom_category
                              : "",
                        })
                      }
                    >
                      <option value="">בחרו קטגוריה אם מתאים</option>
                      {submissionCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    {isOtherCategorySelected ? (
                      <div className="space-y-2 rounded-2xl border border-[rgba(79,111,232,0.22)] bg-[#111220] p-3">
                        <label
                          className="block text-sm font-semibold text-[#EEF0FF]"
                          htmlFor="join-custom-category"
                        >
                          {customCategoryLabel}
                        </label>
                        <input
                          id="join-custom-category"
                          required
                          type="text"
                          value={formData.custom_category}
                          onChange={(event) =>
                            updateFormData({
                              custom_category: event.target.value,
                            })
                          }
                          placeholder={customCategoryPlaceholder}
                          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {isBusinessSubmission ? (
                  <div className="space-y-2">
                    <label
                      className="block text-sm font-semibold text-[#EEF0FF]"
                      htmlFor="join-contact"
                    >
                      איך חוזרים אליכם?
                    </label>
                    <input
                      id="join-contact"
                      required
                      type="text"
                      value={formData.contact_info}
                      onChange={(event) =>
                        updateFormData({ contact_info: event.target.value })
                      }
                      placeholder="טלפון / וואטסאפ / אימייל"
                      className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>
                ) : null}

                {isBusinessSubmission ? (
                  <section
                    aria-labelledby="business-optional-title"
                    className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-4"
                  >
                    <div className="space-y-1">
                      <h3
                        id="business-optional-title"
                        className="text-sm font-semibold text-[#EEF0FF]"
                      >
                        פרטים שיעזרו לנו לאשר מהר יותר
                      </h3>
                      <p className="text-xs leading-6 text-[#9DA3C8]">
                        לא חובה למלא הכול עכשיו. כל פרט שתוסיפו יקצר את זמן
                        הבדיקה.
                      </p>
                    </div>

                    <section
                      aria-labelledby="join-service-area-title"
                      className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-3"
                    >
                      <div className="space-y-1">
                        <h4
                          id="join-service-area-title"
                          className="text-sm font-semibold text-[#EEF0FF]"
                        >
                          איפה העסק נותן שירות?
                        </h4>
                        <p className="text-xs leading-6 text-[#9DA3C8]">
                          המידע יעבור לבדיקה לפני שיוצג באתר.
                        </p>
                      </div>

                      <fieldset className="space-y-2">
                        <legend className="sr-only">סוג מיקום / שירות</legend>
                        {[
                          {
                            value: "local",
                            label: "העסק נמצא בבאר יעקב",
                          },
                          {
                            value: "serves_beer_yaakov",
                            label:
                              "העסק לא נמצא בבאר יעקב, אבל נותן שירות לתושבי באר יעקב",
                          },
                          {
                            value: "unknown",
                            label: "לא בטוח / נבדוק יחד",
                          },
                        ].map((option) => (
                          <label
                            key={option.value}
                            className="flex items-start gap-3 rounded-xl border border-[rgba(99,108,200,0.2)] bg-[#111220] p-3 text-sm leading-6 text-[#C3C8E8]"
                          >
                            <input
                              type="radio"
                              name="service_area_type"
                              value={option.value}
                              checked={formData.service_area_type === option.value}
                              onChange={(event) => {
                                const nextType = event.target
                                  .value as SubmissionServiceAreaType;
                                updateFormData({
                                  service_area_type: nextType,
                                  service_mode:
                                    nextType === "serves_beer_yaakov"
                                      ? formData.service_mode
                                      : "",
                                  service_area_note:
                                    nextType === "serves_beer_yaakov"
                                      ? formData.service_area_note
                                      : "",
                                });
                              }}
                              className="mt-1 h-4 w-4 border-[rgba(99,108,200,0.45)] bg-[#1C1E33] accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </fieldset>

                      {showBusinessServiceModeFields ? (
                        <div className="space-y-3">
                          <label className="block space-y-2">
                            <span className="block text-sm font-medium text-[#EEF0FF]">
                              איך השירות ניתן לתושבי באר יעקב?
                            </span>
                            <select
                              value={formData.service_mode}
                              onChange={(event) =>
                                updateFormData({
                                  service_mode: event.target
                                    .value as SubmissionServiceMode | "",
                                })
                              }
                              className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            >
                              <option value="">בחרו אפשרות</option>
                              <option value="by_appointment">
                                {SERVICE_MODE_LABEL.by_appointment}
                              </option>
                              <option value="delivery">
                                {SERVICE_MODE_LABEL.delivery}
                              </option>
                              <option value="home_visit">
                                {SERVICE_MODE_LABEL.home_visit}
                              </option>
                              <option value="online">
                                {SERVICE_MODE_LABEL.online}
                              </option>
                              <option value="pickup">
                                {SERVICE_MODE_LABEL.pickup}
                              </option>
                              <option value="nearby_location">
                                {SERVICE_MODE_LABEL.nearby_location}
                              </option>
                              <option value="other">
                                {SERVICE_MODE_LABEL.other}
                              </option>
                            </select>
                          </label>

                          <div className="space-y-2">
                            <label
                              className="block text-sm font-medium text-[#EEF0FF]"
                              htmlFor="join-service-area-note"
                            >
                              הערה קצרה על השירות לאזור
                            </label>
                            <textarea
                              id="join-service-area-note"
                              value={formData.service_area_note}
                              onChange={(event) =>
                                updateFormData({
                                  service_area_note: event.target.value,
                                })
                              }
                              placeholder="לדוגמה: מקבלת לקוחות מבאר יעקב בתיאום מראש / משלוחים לבאר יעקב / מגיע עד בית הלקוח"
                              className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            />
                          </div>
                        </div>
                      ) : null}
                    </section>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-business-address"
                      >
                        כתובת העסק, אם יש
                      </label>
                      <input
                        id="join-business-address"
                        type="text"
                        value={formData.business_address}
                        onChange={(event) =>
                          updateFormData({
                            business_address: event.target.value,
                          })
                        }
                        placeholder="הרצל 12, באר יעקב"
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-neighborhood"
                      >
                        {NEIGHBORHOOD_FIELD_LABEL}
                      </label>
                      <p
                        id="join-neighborhood-helper"
                        className="text-xs leading-6 text-[#9DA3C8]"
                      >
                        {NEIGHBORHOOD_FIELD_HELPER}
                      </p>
                      <select
                        id="join-neighborhood"
                        value={formData.neighborhood}
                        onChange={(event) =>
                          updateFormData({ neighborhood: event.target.value })
                        }
                        aria-describedby="join-neighborhood-helper"
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      >
                        <option value="">בחרו אזור...</option>
                        {ALL_NEIGHBORHOOD_VALUES.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-public-phone"
                      >
                        טלפון לפרסום באתר
                      </label>
                      <input
                        id="join-public-phone"
                        type="tel"
                        value={formData.public_phone}
                        onChange={(event) =>
                          updateFormData({ public_phone: event.target.value })
                        }
                        placeholder="03-1234567 או 050-1234567"
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-public-whatsapp"
                      >
                        וואטסאפ לפרסום באתר
                      </label>
                      <input
                        id="join-public-whatsapp"
                        type="tel"
                        value={formData.public_whatsapp}
                        onChange={(event) =>
                          updateFormData({
                            public_whatsapp: event.target.value,
                          })
                        }
                        placeholder="050-1234567"
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-opening-hours"
                      >
                        שעות פעילות
                      </label>
                      <textarea
                        id="join-opening-hours"
                        value={formData.opening_hours_text}
                        onChange={(event) =>
                          updateFormData({
                            opening_hours_text: event.target.value,
                          })
                        }
                        placeholder="ראשון–חמישי 09:00–18:00, שישי 09:00–13:00"
                        className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-website"
                      >
                        אתר אינטרנט, אם יש
                      </label>
                      <input
                        id="join-website"
                        type="text"
                        inputMode="url"
                        autoComplete="url"
                        value={formData.website_url}
                        onChange={(event) =>
                          updateFormData({ website_url: event.target.value })
                        }
                        placeholder="example.co.il"
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-[#EEF0FF]"
                        htmlFor="join-social"
                      >
                        פייסבוק / אינסטגרם, אם יש
                      </label>
                      <input
                        id="join-social"
                        type="text"
                        inputMode="url"
                        autoComplete="url"
                        value={formData.social_url}
                        onChange={(event) =>
                          updateFormData({ social_url: event.target.value })
                        }
                        placeholder="facebook.com/... או instagram.com/..."
                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                      />
                    </div>
                  </section>
                ) : null}

                {/*
                  Honeypot field — visually hidden, not focusable, not announced
                  to assistive tech. Real users never see it. Bots that scrape
                  forms and auto-fill all fields will populate it; the submit
                  handler reads `homepage_url` and silently aborts when set.
                  Keep `tabIndex={-1}` and `autoComplete="off"` so accidental
                  password-managers don't fill it for legitimate visitors.
                */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="homepage_url">
                    Homepage URL (אל תמלאו)
                  </label>
                  <input
                    id="homepage_url"
                    name="homepage_url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    defaultValue=""
                  />
                </div>

                <label className="flex items-start gap-3 rounded-2xl border border-[rgba(99,108,200,0.25)] bg-[#111220] p-3 text-sm leading-7 text-[#9DA3C8]">
                  <input
                    required
                    type="checkbox"
                    checked={formData.consent_given}
                    onChange={(event) =>
                      updateFormData({ consent_given: event.target.checked })
                    }
                    className="mt-1 h-4 w-4 rounded border-[rgba(99,108,200,0.45)] bg-[#1C1E33] accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                  <span>
                    אני מאשר/ת שימוש בפרטים לצורך חזרה אליי ובדיקת הפנייה
                    במסגרת BY+.
                  </span>
                </label>

                <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-xs leading-6 text-[#9DA3C8]">
                  ההופעה הבסיסית ב־BY+ היא בחינם. הפרטים נבדקים ידנית לפני
                  פרסום, ולא יוצגו באתר בלי בדיקה ואישור.
                </p>

                <div className="flex justify-center pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex w-full min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-7 py-3 text-sm font-black text-white shadow-[0_12px_30px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:py-2.5 dark:focus:ring-offset-[#1C1E33]"
                  >
                    {loading
                      ? "שולחים..."
                      : isBusinessSubmission
                        ? "שלחו עסק לבדיקה"
                        : "שלחו המלצה לבדיקה"}
                  </button>
                </div>

                {joinNotice ? (
                  <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                    {joinNotice}
                  </p>
                ) : null}
              </form>
            ) : (
              <div className="space-y-3 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#2DD4BF] bg-[rgba(45,212,191,0.12)] text-3xl text-[#2DD4BF]">
                  ✓
                </div>
                <p
                  aria-live="polite"
                  className="mx-auto max-w-md text-base font-semibold leading-7 text-[#EEF0FF] sm:text-lg sm:leading-8"
                >
                  {successMessage}
                </p>
                <p className="mx-auto max-w-md text-xs leading-6 text-[#9DA3C8]">
                  הפרטים לא יפורסמו באתר לפני בדיקה ואישור.
                </p>
              </div>
            )}
          </div>
        </section>

        <section
          className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.18)]"
          aria-labelledby="about-project-title"
        >
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-semibold text-[#4F6FE8]">
              שכבת אמון
            </p>
            <h2
              id="about-project-title"
              className="text-2xl font-semibold text-[#EEF0FF]"
            >
              אודות המיזם
            </h2>
            <p className="text-base leading-8 text-[#9DA3C8]">
              BY+ / באר יעקב פלוס הוא מיזם טכנולוגי מקומי ועצמאי שנבנה כדי
              לעזור לתושבי באר יעקב למצוא עסקים, שירותים ובעלי מקצוע בצורה
              מהירה וברורה.
            </p>
            <p className="text-base leading-8 text-[#9DA3C8]">
              המיזם אינו אתר רשמי של העירייה. עסקים מוצגים רק לאחר בדיקה
              ואישור, כדי לשמור על נבחרת מקומית שימושית ואמינה.
            </p>
            <p className="text-base leading-8 text-[#9DA3C8]">
              המטרה פשוטה: לחזק את הכלכלה המקומית ולחסוך לתושבים את החיפוש
              האינסופי בקבוצות ובתגובות.
            </p>
            <p className="text-sm leading-7 text-[#5B6080]">
              נבנה על ידי Studio Haim.
            </p>
            <a
              href="/contact"
              className="inline-flex rounded-xl border border-[rgba(99,108,200,0.3)] px-4 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
            >
              יצירת קשר
            </a>
          </div>
        </section>
      </section>
    </main>
  );
}

function CityPulseSection() {
  return (
    <section
      className="border-b border-slate-200 bg-slate-50 px-4 py-6 transition-colors dark:border-[rgba(99,108,200,0.14)] dark:bg-[#0D0E1A] sm:px-8"
      aria-labelledby="city-pulse-title"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] transition-colors dark:border-[rgba(79,111,232,0.24)] dark:bg-gradient-to-l dark:from-[rgba(79,111,232,0.24)] dark:via-[#161728] dark:to-[rgba(45,212,191,0.14)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.22)] md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-2">
          <p className="text-sm font-black text-[#4F6FE8] dark:text-[#2DD4BF]">
            הדופק של באר יעקב
          </p>

          <h2
            id="city-pulse-title"
            className="text-2xl font-black leading-tight text-slate-950 dark:text-[#EEF0FF]"
          >
            בקרוב: עדכונים, המלצות והזדמנויות מקומיות במקום אחד
          </h2>

          <p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-[#C3C8E8]">
            BY+ נבנה לא רק כדי למצוא עסק ברגע האחרון, אלא גם כדי לעזור לתושבים
            לגלות מה קורה בעיר — עסקים חדשים, הטבות, המלצות ועדכונים מקומיים.
          </p>
        </div>

        <Link
          href="#join-byplus"
          className="inline-flex w-full justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-4 py-3 text-sm font-semibold text-[#0F766E] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-white dark:text-[#2DD4BF] dark:focus:ring-offset-[#161728] md:w-auto md:py-2.5"
        >
          המליצו על עסק מקומי
        </Link>
      </div>
    </section>
  );
}
function LaunchTrustStrip({ count }: { count: number }) {
  const safeCount = Math.max(0, count);
  return (
    <section
      aria-labelledby="launch-trust-title"
      className="rounded-3xl border border-[rgba(99,108,200,0.28)] bg-[linear-gradient(150deg,rgba(13,22,43,0.86),rgba(20,30,58,0.7),rgba(9,13,31,0.94))] p-5 shadow-[0_18px_55px_rgba(4,8,24,0.42)] backdrop-blur-xl sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
            נבחרת ההשקה
          </p>
          <h2
            id="launch-trust-title"
            className="text-xl font-black leading-tight text-[#EEF0FF] sm:text-2xl"
          >
            נבחרת ההשקה של BY+
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#C8CEDA] sm:text-base">
            העסקים הראשונים שעלו לבאר יעקב פלוס ועוזרים לבנות את המאגר המקומי.
            כל עסק נבדק ידנית לפני פרסום, והכרטיס שלו מוכן לשיתוף בקהילה.
          </p>
          <ul
            aria-label="סימני אמון של נבחרת ההשקה"
            className="flex flex-wrap gap-2 pt-1"
          >
            <li>
              <span className="inline-flex items-center rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.10)] px-3 py-2 text-xs font-bold text-[#5EEAD4] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                {safeCount} מתוך {FOUNDER_QUOTA} עסקים ראשונים
              </span>
            </li>
            <li>
              <span className="inline-flex items-center rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-3 py-2 text-xs font-bold text-[#C8D0F2] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                נבדקו ידנית
              </span>
            </li>
            <li>
              <span className="inline-flex items-center rounded-full border border-[rgba(99,108,200,0.32)] bg-[rgba(22,23,40,0.78)] px-3 py-2 text-xs font-bold text-[#C8D0F2] shadow-[0_6px_20px_rgba(8,12,30,0.35)]">
                מוכנים לשיתוף
              </span>
            </li>
          </ul>
        </div>
        <Link
          href="/businesses"
          className="inline-flex w-full items-center justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-5 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:w-auto sm:py-2.5"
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
        <span className="shrink-0 rounded-full border border-[rgba(45,212,191,0.35)] bg-[radial-gradient(circle_at_30%_20%,rgba(45,212,191,0.22),rgba(79,111,232,0.12))] px-2.5 py-1 text-xs font-semibold text-[#2DD4BF]">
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

function ZeroSearchLoop({
  query,
  selectedCategory,
  onRecommend,
  onBusinessOwner,
}: {
  query: string;
  selectedCategory: string;
  onRecommend: () => void;
  onBusinessOwner: () => void;
}) {
  const trimmedQuery = query.trim();
  const headline = trimmedQuery
    ? `לא מצאנו עדיין עסק שמתאים ל"${trimmedQuery}".`
    : selectedCategory
      ? `לא מצאנו עדיין עסק בקטגוריה "${selectedCategory}".`
      : "לא מצאנו עדיין עסק שמתאים לחיפוש הזה.";

  return (
    <section
      aria-labelledby="zero-search-loop-title"
      className="rounded-2xl border border-[rgba(99,102,241,0.3)] bg-[linear-gradient(145deg,rgba(13,22,43,0.82),rgba(18,30,58,0.72))] px-5 py-7 shadow-[0_22px_56px_rgba(2,6,20,0.35)] backdrop-blur-xl sm:px-7"
    >
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
          המאגר עוד נבנה
        </p>
        <h2
          id="zero-search-loop-title"
          className="text-xl font-semibold leading-tight text-[#EEF0FF] sm:text-2xl"
        >
          {headline}
        </h2>
        <p className="text-sm leading-7 text-[#C8D0F2] sm:text-base">
          מכירים עסק כזה בבאר יעקב? שלחו לו את BY+ או המליצו עליו — נבדוק ידנית.
        </p>
        <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
          <span className="font-semibold text-[#5EEAD4]">בעל עסק?</span>{" "}
          ההופעה הבסיסית ב־BY+ היא בחינם. כל כרטיס עובר בדיקה ידנית לפני פרסום.
        </p>
        <p className="text-xs leading-6 text-[#5B6080]">
          המאגר המקומי נבנה עכשיו — עסק שחסר כאן היום יכול להיות העסק שתושב יחפש מחר.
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
            className="inline-flex justify-center rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
          >
            המליצו על עסק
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
            className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.10)] px-4 py-3 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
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
            className="inline-flex justify-center rounded-xl border border-[rgba(99,108,200,0.36)] bg-[#1C1E33] px-4 py-3 text-sm font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] sm:py-2.5"
          >
            הצטרפות עסק בחינם
          </button>
        </div>
      </div>
    </section>
  );
}

function findSuggestedCategoryForSearch(
  searchTerm: string,
  selectedCategory: string,
  visibleCategories: ReturnType<typeof getVisibleCategories>
): SubmissionCategory | "" {
  const normalizedTerm = normalize(searchTerm);
  const candidates = selectedCategory
    ? visibleCategories.filter((category) => category.name === selectedCategory)
    : visibleCategories;

  const match = candidates.find((category) => {
    const normalizedCategory = normalize(category.name);
    return (
      normalizedCategory === normalizedTerm ||
      normalizedCategory.includes(normalizedTerm) ||
      normalizedTerm.includes(normalizedCategory)
    );
  });

  if (
    match &&
    (submissionCategories as readonly string[]).includes(match.name)
  ) {
    return match.name as SubmissionCategory;
  }

  return "";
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
            רק עסקים שעוברים סינון ידני מקבלים מקום בנבחרת.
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
