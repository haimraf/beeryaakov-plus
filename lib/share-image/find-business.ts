import { createClient } from "@supabase/supabase-js";

import { PUBLIC_BUSINESS_SELECT, type BusinessRow } from "@/lib/businesses";

// Unlike the page fetchers, these throw when the database can't answer. The
// share images are cached for long, so "no such business" and "couldn't ask"
// must stay different: only the first may be cached as a 404.

export async function findPublishedBusinessBySlug(
  slug: string
): Promise<BusinessRow | null> {
  return (await queryPublishedBusinesses("slug", slug))[0] ?? null;
}

/** Null when no business, or more than one, has exactly this name. */
export async function findOnlyPublishedBusinessByName(
  name: string
): Promise<BusinessRow | null> {
  const matches = await queryPublishedBusinesses("name", name);
  return matches.length === 1 ? matches[0] : null;
}

async function queryPublishedBusinesses(
  column: "slug" | "name",
  value: string
): Promise<BusinessRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    throw new Error("Share image: Supabase is not configured");
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase
    .from("businesses")
    .select(PUBLIC_BUSINESS_SELECT)
    .eq("status", "published")
    .eq(column, value)
    .limit(2);

  if (error) {
    throw new Error(`Share image: business lookup failed (${error.message})`);
  }
  return (data ?? []) as BusinessRow[];
}
