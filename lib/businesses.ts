import { createClient } from "@supabase/supabase-js";

import {
  createBusinessSlug,
  createUniqueBusinessSlug,
} from "@/lib/slugs";
import type {
  AvailabilityMode,
  StructuredOpeningHours,
} from "@/lib/availability";
import {
  getCategoryNamesForPublicCategory,
  normalizeBusinessCategoryName,
} from "@/lib/categories";
import {
  computeCardCompleteness,
  type FieldState,
} from "@/lib/card-completeness";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import type { ServiceAreaType, ServiceMode } from "@/lib/service-area";

export type BusinessStatus =
  | "draft"
  | "published"
  | "archived"
  | "duplicate_merged";

export type BusinessRow = {
  id: string;
  created_at: string;
  updated_at: string;
  source_submission_id: string | null;
  name: string;
  slug: string;
  category: string;
  description: string;
  city: string;
  address: string | null;
  neighborhood: string | null;
  service_area_type: ServiceAreaType;
  service_mode: ServiceMode | null;
  service_area_note: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  opening_hours_text: string | null;
  availability_mode: AvailabilityMode;
  opening_hours_structured: StructuredOpeningHours | null;
  availability_note: string | null;
  timezone: string;
  website_url: string | null;
  ordering_url: string | null;
  social_url: string | null;
  status: BusinessStatus;
  is_founder_business: boolean;
  founder_position: number | null;
  launch_benefit_text: string | null;
  verified_at: string | null;
  published_at: string | null;
  last_reviewed_at: string | null;
  admin_notes: string | null;
  merge_target_business_id: string | null;
  duplicate_merged_at: string | null;
  duplicate_merge_note: string | null;
};

export type ReadinessChecks = {
  hasName: boolean;
  hasCategory: boolean;
  hasDescription: boolean;
  hasContact: boolean;
  hasLocation: boolean;
  hasHours: boolean;
};

export type ReadinessResult = {
  /** false only when a detail this kind of service needs is missing. */
  checks: ReadinessChecks;
  states: Record<keyof ReadinessChecks, FieldState>;
  ready: boolean;
};

export const READINESS_LABELS: Record<keyof ReadinessChecks, string> = {
  hasName: "שם העסק",
  hasCategory: "קטגוריה",
  hasDescription: "תיאור קצר",
  hasContact: "פרטי קשר",
  hasLocation: "אזור / כתובת",
  hasHours: "שעות פעילות / זמינות",
};

export const BUSINESS_STATUS_LABEL: Record<BusinessStatus, string> = {
  draft: "טיוטה",
  published: "פורסם",
  archived: "בארכיון",
  duplicate_merged: "כפילות מוזגה",
};

export const FOUNDER_QUOTA = 50;

/**
 * Stable color buckets for category-derived UI (avatar bg, gradient stripe).
 * The hash function below picks one bucket per category text — Hebrew or
 * Latin — so the same category always renders in the same color.
 */
export type CategoryAccent = {
  /** Tailwind background utility for the avatar circle. */
  avatarBg: string;
  /** Tailwind text utility paired with avatarBg for contrast. */
  avatarText: string;
  /** Tailwind class for a 1-line gradient stripe on top of the card. */
  gradientStripe: string;
};

const CATEGORY_ACCENTS: ReadonlyArray<CategoryAccent> = [
  {
    avatarBg: "bg-[#4F6FE8]",
    avatarText: "text-white",
    gradientStripe: "bg-gradient-to-l from-[#4F6FE8] via-[#8B5CF6] to-transparent",
  },
  {
    avatarBg: "bg-[#8B5CF6]",
    avatarText: "text-white",
    gradientStripe: "bg-gradient-to-l from-[#8B5CF6] via-[#EC4899] to-transparent",
  },
  {
    avatarBg: "bg-[#2DD4BF]",
    avatarText: "text-[#0D0E1A]",
    gradientStripe: "bg-gradient-to-l from-[#2DD4BF] via-[#06B6D4] to-transparent",
  },
  {
    avatarBg: "bg-[#FBBF24]",
    avatarText: "text-[#0D0E1A]",
    gradientStripe: "bg-gradient-to-l from-[#FBBF24] via-[#F97316] to-transparent",
  },
  {
    avatarBg: "bg-[#EC4899]",
    avatarText: "text-white",
    gradientStripe: "bg-gradient-to-l from-[#EC4899] via-[#8B5CF6] to-transparent",
  },
  {
    avatarBg: "bg-[#06B6D4]",
    avatarText: "text-white",
    gradientStripe: "bg-gradient-to-l from-[#06B6D4] via-[#4F6FE8] to-transparent",
  },
];

export function getCategoryAccent(category: string): CategoryAccent {
  const text = category.trim();
  if (text.length === 0) {
    return CATEGORY_ACCENTS[0];
  }
  // Simple deterministic hash. Don't need cryptographic strength — we just
  // want the same category to land on the same bucket every render.
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return CATEGORY_ACCENTS[Math.abs(hash) % CATEGORY_ACCENTS.length];
}

/**
 * Best-effort first character of a business name, intended for the avatar
 * circle on the public card. Hebrew, Latin, digits all render fine.
 */
export function getBusinessInitial(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return "ב";
  }
  // Use Array.from to handle surrogate pairs / emoji gracefully.
  return Array.from(trimmed)[0];
}

const SHORT_NAME_SEPARATORS = [" - ", " — ", " – ", " | ", " · ", " : "];
const SHORT_NAME_MAX = 40;

/**
 * Brand-only version of the business name. Operators often register a name
 * like "Brand - long marketing tagline 🏋🏽"; that full string is fine on the
 * hero card but creates visual noise when repeated in FAQ questions or
 * breadcrumbs. Splits on common separators and falls back to a word-boundary
 * truncation when the name has no separator.
 */
export function getBusinessShortName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length === 0) return "";

  for (const sep of SHORT_NAME_SEPARATORS) {
    const idx = trimmed.indexOf(sep);
    if (idx > 0 && idx <= SHORT_NAME_MAX) {
      return trimmed.slice(0, idx).trim();
    }
  }

  if (trimmed.length <= SHORT_NAME_MAX) return trimmed;
  const truncated = trimmed.slice(0, SHORT_NAME_MAX);
  const lastSpace = truncated.lastIndexOf(" ");
  return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated).trim();
}

/**
 * Number of published founder businesses in a given list. Used by the
 * homepage to drive the "X / 50" counter on the founder offer banner.
 */
export function countPublishedFounders(items: ReadonlyArray<BusinessRow>): number {
  return items.reduce(
    (total, business) =>
      business.is_founder_business && business.status === "published"
        ? total + 1
        : total,
    0
  );
}

export type BusinessTrustBadge = {
  tone: "founder" | "curated";
  label: string;
  title: string;
};

/**
 * Public trust copy must be conservative: the public business query does not
 * expose submission.submitter_type, so non-founder rows are labeled as manually
 * reviewed/curated instead of implying owner approval or resident endorsement.
 */
export function getBusinessTrustBadge(
  business: Pick<BusinessRow, "is_founder_business" | "founder_position">
): BusinessTrustBadge {
  if (business.is_founder_business) {
    return {
      tone: "founder",
      label: business.founder_position
        ? `מייסד #${business.founder_position} · נבחרת BY+`
        : "מייסד · נבחרת BY+",
      title: business.founder_position
        ? `מספר ${business.founder_position} בנבחרת המייסדים של BY+`
        : "עסק שסומן ידנית כעסק מייסד של BY+",
    };
  }

  return {
    tone: "curated",
    label: "נבדק ידנית",
    title:
      "כרטיס שנבדק ונערך ידנית על ידי BY+. לא בהכרח הגשה רשמית של בעל העסק.",
  };
}

/**
 * Public trust subline shown under the trust card on a business page.
 *
 * Founder rows keep the founder-specific subline. Non-founder ("curated")
 * rows pick wording based on the original submitter when known:
 *   - "business" — the owner / business contact submitted, so we say the
 *     details were provided for review before publishing.
 *   - "resident" — submitted by a resident or via manual curation, so we
 *     stay explicit that this isn't necessarily an owner submission.
 * The public business query does not expose submitter_type today (RLS on
 * business_submissions blocks anon SELECT), so callers usually pass
 * undefined. In that case we fall back to a neutral line that is honest in
 * both directions — it does not falsely imply owner approval, and it does
 * not awkwardly disclaim "not necessarily from the owner" on rows that
 * actually came from an owner/business contact.
 */
export function getPublicBusinessTrustSubline(
  business: Pick<BusinessRow, "is_founder_business" | "founder_position">,
  submitterType?: "business" | "resident" | null
): string {
  if (business.is_founder_business) {
    const founderLabel = business.founder_position
      ? `מייסד #${business.founder_position} · נבחרת BY+`
      : "מייסד · נבחרת BY+";
    return `${founderLabel} · נבדק ידנית`;
  }

  if (submitterType === "business") {
    return "נבדק ידנית ב־BY+ · הפרטים נמסרו לבדיקה לפני פרסום";
  }

  if (submitterType === "resident") {
    return "נבדק ידנית ב־BY+ · לא בהכרח הגשה מטעם בעל העסק";
  }

  return "נבדק ידנית ב־BY+ · הפרטים נבדקו לפני פרסום";
}

function nonEmpty(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Compute the readiness checklist for a business draft.
 * A business is "ready to publish" when no field is missing. A field that is
 * not relevant to how the service is given does not block publishing.
 */
export function computeReadiness(business: BusinessRow): ReadinessResult {
  const { location, hours } = computeCardCompleteness(business);
  const required = (value: string | null | undefined): FieldState =>
    nonEmpty(value) ? "present" : "missing";

  const states: ReadinessResult["states"] = {
    hasName: required(business.name),
    hasCategory: required(business.category),
    hasDescription: required(business.description),
    hasContact:
      nonEmpty(business.public_phone) || nonEmpty(business.public_whatsapp)
        ? "present"
        : "missing",
    hasLocation: location,
    hasHours: hours,
  };
  const checks: ReadinessChecks = {
    hasName: states.hasName !== "missing",
    hasCategory: states.hasCategory !== "missing",
    hasDescription: states.hasDescription !== "missing",
    hasContact: states.hasContact !== "missing",
    hasLocation: states.hasLocation !== "missing",
    hasHours: states.hasHours !== "missing",
  };

  return { checks, states, ready: Object.values(checks).every(Boolean) };
}

export function makeSlug(name: string): string {
  return createBusinessSlug(name);
}

/**
 * Pick a slug that does not collide with anything in `existingSlugs`.
 * If the base slug is taken, append a short random suffix and retry up to
 * 10 times. As a last resort, append a base36 timestamp.
 */
export function makeUniqueSlug(
  name: string,
  existingSlugs: ReadonlySet<string>
): string {
  return createUniqueBusinessSlug(name, existingSlugs);
}

export const PUBLIC_BUSINESS_SELECT =
  "id,created_at,updated_at,source_submission_id,name,slug,category,description,city,address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,availability_mode,opening_hours_structured,availability_note,timezone,website_url,ordering_url,social_url,status,is_founder_business,founder_position,launch_benefit_text,verified_at,published_at,last_reviewed_at";
export const ADMIN_BUSINESS_SELECT =
  `${PUBLIC_BUSINESS_SELECT},admin_notes,merge_target_business_id,duplicate_merged_at,duplicate_merge_note`;

/**
 * Server-only: fetch all currently published businesses for the public
 * homepage. Uses the anon key on purpose — the RLS policy already restricts
 * anon SELECT to status='published'. This keeps service role usage confined
 * to admin actions.
 *
 * Returns an empty array if Supabase config is missing, the table does not
 * yet exist, or any other read error occurs. The homepage gracefully renders
 * the pre-launch state in that case.
 */
export async function fetchPublishedBusinesses(): Promise<BusinessRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return [];
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("businesses")
    .select(PUBLIC_BUSINESS_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(200);

  if (error) {
    return [];
  }
  return (data ?? []) as BusinessRow[];
}

/**
 * Server-only: fetch a tiny founder-first sample of published businesses,
 * intended for the `/for-businesses` product-proof section. Unlike
 * fetchPublishedBusinesses() this caps the result at a handful of rows so
 * the landing page can stay cache-friendly and fast on cold loads.
 *
 * Falls back to an empty array on misconfig / DB error so the caller can
 * render the graceful "see the full directory" alternative.
 */
export async function fetchBusinessOwnerLandingExamples(
  limit: number = 3
): Promise<BusinessRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey || limit <= 0) {
    return [];
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("businesses")
    .select(PUBLIC_BUSINESS_SELECT)
    .eq("status", "published")
    .order("is_founder_business", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    return [];
  }
  return (data ?? []) as BusinessRow[];
}

/**
 * Server-only: fetch a small set of related businesses for a single
 * business detail page.
 *
 * Trust rule:
 * Related businesses must stay in the same category. We prefer same
 * category + same neighborhood, then fall back to same category in any
 * area. We deliberately do NOT fall back to same neighborhood with a
 * different category, because that makes the public copy feel misleading.
 *
 * The current business is always excluded by id. Returns an empty array
 * on misconfig / DB error so the caller can simply hide the section.
 */
export async function fetchRelatedBusinesses({
  excludeId,
  category,
  neighborhood,
  limit = 4,
}: {
  excludeId: string;
  category: string;
  neighborhood: string | null;
  limit?: number;
}): Promise<BusinessRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const normalizedCategory = normalizeBusinessCategoryName(category);
  const categoryNames = getCategoryNamesForPublicCategory(category);
  const normalizedNeighborhood = getMeaningfulNeighborhood(neighborhood) ?? "";

  if (!url || !anonKey || categoryNames.length === 0) {
    return [];
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const collected: BusinessRow[] = [];
  const seen = new Set<string>([excludeId]);
  const fetchLimit = limit + 4;

  const absorb = (rows: ReadonlyArray<BusinessRow>) => {
    for (const row of rows) {
      if (collected.length >= limit) return;
      if (seen.has(row.id)) continue;

      // Defense-in-depth: never show a different category in this section,
      // even if a future query changes by mistake.
      if (normalizeBusinessCategoryName(row.category) !== normalizedCategory) continue;

      seen.add(row.id);
      collected.push(row);
    }
  };

  // 1. Same category + same neighborhood — strongest local relevance.
  if (normalizedNeighborhood.length > 0) {
    const { data } = await supabase
      .from("businesses")
      .select(PUBLIC_BUSINESS_SELECT)
      .eq("status", "published")
      .in("category", categoryNames)
      .eq("neighborhood", normalizedNeighborhood)
      .order("published_at", { ascending: false })
      .limit(fetchLimit);

    absorb((data ?? []) as BusinessRow[]);
  }

  // 2. Same category, any area — still relevant and honest.
  if (collected.length < limit) {
    const { data } = await supabase
      .from("businesses")
      .select(PUBLIC_BUSINESS_SELECT)
      .eq("status", "published")
      .in("category", categoryNames)
      .order("published_at", { ascending: false })
      .limit(fetchLimit);

    absorb((data ?? []) as BusinessRow[]);
  }

  return collected.slice(0, limit);
}

/**
 * Server-only: fetch a privacy-respecting view counter for a single
 * business over the last `days` days. Uses launch_events; never returns
 * personal data because the table itself doesn't store any.
 *
 * Returns 0 on misconfig / DB error so the UI can render gracefully.
 */
export async function fetchBusinessRecentViewCount(
  businessId: string,
  days: number = 7
): Promise<number> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return 0;
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const since = new Date(
    Date.now() - days * 24 * 60 * 60 * 1000
  ).toISOString();

  // count: 'exact' returns just the row count, head: true skips the
  // payload, so this is cheap on the wire and on Supabase's side.
  const { count } = await supabase
    .from("launch_events")
    .select("id", { count: "exact", head: true })
    .eq("event_name", "business_detail_view")
    .eq("business_id", businessId)
    .gte("created_at", since);

  return typeof count === "number" && Number.isFinite(count) ? count : 0;
}

/**
 * Server-only: fetch a single public business by slug.
 * Draft and archived rows are intentionally excluded so hidden businesses
 * cannot be opened directly by guessing a URL.
 */
export async function fetchPublishedBusinessBySlug(
  slug: string
): Promise<BusinessRow | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey || slug.trim().length === 0) {
    return null;
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("businesses")
    .select(PUBLIC_BUSINESS_SELECT)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    return null;
  }

  return (data ?? null) as BusinessRow | null;
}
