import { createClient } from "@supabase/supabase-js";

/**
 * Code-level fallback map for old slugs that should redirect to a current
 * canonical slug.
 *
 * Primary storage for slug redirects is the public.business_slug_redirects
 * table, populated by the admin slug-correction workflow. This static map
 * stays in place as a safety net for entries that pre-date the DB table
 * (PR #94) and for environments where the table is missing or unreadable.
 *
 * Conventions:
 * - Keys are the *old* slug exactly as it would appear in a URL path.
 * - Values are the *current* canonical slug stored in the businesses row.
 * - Both sides must be lowercase, hyphenated, URL-safe (see lib/slugs.ts).
 * - Do not chain entries — every value should be a final destination.
 * - Do not add a self-redirect (key === value).
 */
const STATIC_BUSINESS_SLUG_REDIRECTS: Readonly<Record<string, string>> = {
  "ktif-dnial": "katif-daniel",
  // Page URLs for these are redirected in next.config.ts. They are repeated
  // here for the share images, which were shared under the old slugs too.
  "btal-hhlkot-vknologih": "bat-el-hachlakot",
  "betal-hachlakot": "bat-el-hachlakot",
  "hpla-shl-hgt": "pele-hagat",
  "ailnit-hsrt-shiar-bliizr-vshizof-bhtzh": "ilanit-laser-tan",
  "dnh-khn-grshon-bniit-atrim-vdpi-nhith": "dana-cohen-websites",
  "nsaolm-shl-itzirh-btzba": "ns-paint-creation",
  "nopr-loi": "nofar-levi",
  "korin-alihv": "korin-eliyahu",
  "hmsprh-shl-dodshli": "dodsheli-barbershop",
};

function normalizeSlugInput(slug: string): string | null {
  if (typeof slug !== "string") {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

function resolveStaticBusinessSlugRedirect(slug: string): string | null {
  const target = STATIC_BUSINESS_SLUG_REDIRECTS[slug];
  if (!target || target === slug) {
    return null;
  }
  return target;
}

/**
 * Synchronous fallback resolver — checks only the static map. Used when a
 * non-async context (e.g. tests, debug tools) needs a best-effort lookup.
 * Production resolution should go through {@link resolveBusinessSlugRedirect}.
 */
export function resolveStaticSlugRedirect(slug: string): string | null {
  const normalized = normalizeSlugInput(slug);
  if (!normalized) return null;
  return resolveStaticBusinessSlugRedirect(normalized);
}

/**
 * Resolve an old slug to its current canonical slug.
 *
 * Resolution order:
 *   1. public.business_slug_redirects (admin-managed, DB-backed).
 *   2. STATIC_BUSINESS_SLUG_REDIRECTS (code-level fallback).
 *
 * Returns null when no redirect applies, when the resolved target equals
 * the input (defensive — no self-loop), or when the DB target's new_slug
 * is empty/invalid. The caller is responsible for verifying that the
 * resolved slug points at a currently published business before issuing a
 * redirect.
 */
export async function resolveBusinessSlugRedirect(
  slug: string
): Promise<string | null> {
  const normalized = normalizeSlugInput(slug);
  if (!normalized) return null;

  try {
    return await lookupBusinessSlugRedirect(normalized);
  } catch {
    return resolveStaticBusinessSlugRedirect(normalized);
  }
}

/**
 * Same resolution, but throws when the database can't answer. For callers
 * that cache the result for long and so must not take a failure for "no
 * redirect" (the share images).
 */
export async function lookupBusinessSlugRedirect(
  slug: string
): Promise<string | null> {
  const normalized = normalizeSlugInput(slug);
  if (!normalized) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (url && anonKey) {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("business_slug_redirects")
      .select("new_slug")
      .eq("old_slug", normalized)
      .maybeSingle<{ new_slug: string }>();

    if (error) {
      throw new Error(`Slug redirect lookup failed (${error.message})`);
    }
    if (data) {
      const target = data.new_slug?.trim().toLowerCase() ?? "";
      if (target.length > 0 && target !== normalized) {
        return target;
      }
    }
  }

  return resolveStaticBusinessSlugRedirect(normalized);
}
