import { createClient } from "@supabase/supabase-js";

type SearchEventInput = {
  query: string;
  selectedCategory?: string | null;
  resultCount: number;
};

function normalizeSearchValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function trackSearchEvent(input: SearchEventInput): void {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey || typeof window === "undefined") {
    return;
  }

  const query = input.query.trim();
  const selectedCategory = input.selectedCategory?.trim() || null;
  if (query.length === 0 && !selectedCategory) {
    return;
  }

  const ref = new URLSearchParams(window.location.search).get("ref");
  const normalizedQuery = query.length > 0 ? normalizeSearchValue(query) : null;
  const resultCount = Math.max(0, input.resultCount);

  const payload = {
    query: query || null,
    normalized_query: normalizedQuery,
    selected_category: selectedCategory,
    result_count: resultCount,
    has_results: resultCount > 0,
    source: "public_site",
    ref,
    metadata: {
      event_version: "v1",
    },
  };

  const send = async () => {
    try {
      const supabase = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.from("search_events").insert([payload]);
      if (error && process.env.NODE_ENV === "development") {
        console.warn("Search event was not saved:", error.message);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.warn("Search event failed:", error);
      }
    }
  };

  void send();
}
