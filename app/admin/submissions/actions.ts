"use server";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";

import {
  ADMIN_BUSINESS_SELECT,
  computeReadiness,
  makeSlug,
  makeUniqueSlug,
  type BusinessRow,
} from "@/lib/businesses";
import { getCategoryByName } from "@/lib/categories";
import { isValidBusinessSlug } from "@/lib/slugs";
import {
  normalizeAvailabilityMode,
  normalizeStructuredHours,
  type AvailabilityMode,
  type OpeningInterval,
  type StructuredOpeningHours,
  type WeekdayKey,
  WEEKDAYS,
} from "@/lib/availability";
import {
  normalizeServiceAreaType,
  normalizeServiceMode,
  type ServiceAreaType,
  type ServiceMode,
} from "@/lib/service-area";
import { normalizeNeighborhood } from "@/lib/neighborhoods";
import { buildBusinessShareImageBasePath } from "@/lib/share-links";
import {
  inferSubmissionCategory,
  findLikelyDuplicateBusinesses,
  type DuplicateMatchReason,
  isLikelyValidUrl,
  normalizeUrl,
} from "@/lib/submissions";
import {
  ADMIN_SESSION_COOKIE_NAME,
  isAdminSessionCookieValid,
} from "@/lib/admin-session";
import {
  buildIndexNowBusinessUrl,
  dedupeIndexNowUrls,
  hasPublicBusinessContentChanged,
  submitIndexNow,
} from "@/lib/indexnow";

// רשימת סטטוסים מותרים — חייבת להיות זהה לסכמת ה-DB
// (constraint business_submissions_status_check ב-001_create_business_submissions.sql).
const ALLOWED_STATUSES = ["pending", "needs_info", "approved", "rejected"] as const;
type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

function isAllowedStatus(value: string): value is AllowedStatus {
  return (ALLOWED_STATUSES as readonly string[]).includes(value);
}

async function hasAdminAccess(): Promise<boolean> {
  const cookieStore = await cookies();
  const providedToken =
    cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value.trim() ?? "";
  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";
  return isAdminSessionCookieValid(providedToken, expectedToken);
}

/**
 * Build a service-role Supabase client (bypasses RLS). Returns null when
 * either NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.
 * Caller must treat null as "config" failure and surface a safe message.
 */
function createServiceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    return null;
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Refresh the ISR caches for every public surface that may render a given
 * business. Called from admin actions that mutate visibility or content.
 *
 * `slug` triggers revalidation of the business detail + promo pages. Pass
 * `oldSlug` separately when a slug correction happens so the previous URL
 * (still served via business_slug_redirects) also re-renders.
 *
 * `category` is matched to a public category slug when possible. Unknown
 * category names are skipped because we can't safely guess a valid path.
 */
function revalidatePublicBusinessPaths(args: {
  slug?: string | null;
  oldSlug?: string | null;
  category?: string | null;
}): void {
  revalidatePath("/");
  revalidatePath("/businesses");

  const cleanSlug = args.slug?.trim();
  if (cleanSlug) {
    revalidatePath(`/business/${cleanSlug}`);
    revalidatePath(`/business/${cleanSlug}/promo`);
    revalidateShareImages(cleanSlug);
  }

  const cleanOldSlug = args.oldSlug?.trim();
  if (cleanOldSlug && cleanOldSlug !== cleanSlug) {
    revalidatePath(`/business/${cleanOldSlug}`);
    revalidatePath(`/business/${cleanOldSlug}/promo`);
    revalidateShareImages(cleanOldSlug);
  }

  const categoryName = args.category?.trim();
  if (categoryName) {
    const category = getCategoryByName(categoryName);
    if (category) {
      revalidatePath(`/category/${category.slug}`);
    }
  }
}


/** Clear the cached share images, so the next request draws the new content. */
function revalidateShareImages(slug: string): void {
  for (const format of ["og", "square", "story"] as const) {
    revalidatePath(buildBusinessShareImageBasePath(slug, format));
  }
}

/** Queue search-engine notification after the server action response is sent. */
function scheduleIndexNowBusinessUrls(slugs: ReadonlyArray<string>): void {
  const urls = dedupeIndexNowUrls(
    slugs.flatMap((slug) => {
      const url = buildIndexNowBusinessUrl(slug);
      return url ? [url] : [];
    })
  );

  if (urls.length === 0) {
    return;
  }

  try {
    after(() => submitIndexNow(urls));
  } catch {
    // Never let an optional indexing signal affect the successful admin action.
    console.warn("[IndexNow] submission could not be scheduled");
  }
}
export type UpdateSubmissionResult =
  | { ok: true }
  | { ok: false; reason: "forbidden" | "invalid" | "config" | "db" };

/**
 * מעדכן סטטוס/הערות עבור פנייה אחת ב-business_submissions.
 *
 * בטיחות:
 * - הטוקן נבדק קודם כל ולפני כל קריאה ל-DB.
 * - מתעדכנים רק status + admin_notes. updated_at מתעדכן על ידי טריגר ב-DB.
 * - שדות אחרים (submitter_*, contact_info, וכו') לא ניתנים לשינוי כאן.
 * - service role key נקרא רק בצד השרת ולעולם לא נחשף לקליינט.
 */
export async function updateSubmission(
  formData: FormData
): Promise<UpdateSubmissionResult> {
  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const rawNotes = String(formData.get("admin_notes") ?? "");

  // אין טוקן בסביבה או טוקן לא תואם → דחייה ללא קריאה ל-DB.
  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (id.length === 0 || !isAllowedStatus(status)) {
    return { ok: false, reason: "invalid" };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return { ok: false, reason: "config" };
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // null אם הערה ריקה, אחרת הטקסט (trimmed).
  const notesValue = rawNotes.trim().length > 0 ? rawNotes.trim() : null;

  const { error } = await supabase
    .from("business_submissions")
    .update({ status, admin_notes: notesValue })
    .eq("id", id);

  if (error) {
    return { ok: false, reason: "db" };
  }

  // טוען את הדף מחדש כדי שהאדמין יראה את הסטטוס/הערה החדשים.
  revalidatePath("/admin/submissions");
  redirect(getAdminReturnPathFromFormData(formData));
}

/**
 * עטיפה לחתימה של React useActionState: (prevState, formData) -> newState.
 * הלוגיקה זהה ל-updateSubmission; ה-state הקודם לא בשימוש.
 */
export async function updateSubmissionFromForm(
  _prevState: UpdateSubmissionResult | null,
  formData: FormData
): Promise<UpdateSubmissionResult> {
  return updateSubmission(formData);
}

const ALLOWED_CORRECTION_STATUSES = [
  "open",
  "in_progress",
  "resolved",
  "rejected",
] as const;
type AllowedCorrectionStatus = (typeof ALLOWED_CORRECTION_STATUSES)[number];

function isAllowedCorrectionStatus(
  value: string
): value is AllowedCorrectionStatus {
  return (ALLOWED_CORRECTION_STATUSES as readonly string[]).includes(value);
}

function getSafeAdminReturnPath(rawReturnTo: string, fallback: string): string {
  const trimmed = rawReturnTo.trim();
  try {
    const url = new URL(trimmed, "https://admin.local");
    if (url.pathname !== "/admin/submissions") {
      return fallback;
    }
    url.searchParams.delete("token");
    const query = url.searchParams.toString();
    return `${url.pathname}${query ? `?${query}` : ""}${url.hash}`;
  } catch {
    return fallback;
  }
}

function getAdminReturnPathFromFormData(formData: FormData): string {
  return getSafeAdminReturnPath(
    String(formData.get("return_to") ?? ""),
    "/admin/submissions"
  );
}

export type UpdateCorrectionResult =
  | { ok: true }
  | { ok: false; reason: "forbidden" | "invalid" | "config" | "db" };

export async function updateCorrection(
  formData: FormData
): Promise<UpdateCorrectionResult> {
  const id = String(formData.get("correction_id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const rawNotes = String(formData.get("admin_notes") ?? "");

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (id.length === 0 || !isAllowedCorrectionStatus(status)) {
    return { ok: false, reason: "invalid" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const notesValue = rawNotes.trim().length > 0 ? rawNotes.trim() : null;
  const { error } = await supabase
    .from("business_corrections")
    .update({
      status,
      admin_notes: notesValue,
      resolved_at: status === "resolved" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, reason: "db" };
  }

  revalidatePath("/admin/submissions");
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function updateCorrectionFromForm(
  _prevState: UpdateCorrectionResult | null,
  formData: FormData
): Promise<UpdateCorrectionResult> {
  return updateCorrection(formData);
}

export type DeleteSubmissionResult =
  | { ok: true }
  | {
    ok: false;
    reason:
    | "forbidden"
    | "config"
    | "not_found"
    | "published_exists"
    | "db";
  };

/**
 * Hard-delete an admin submission from business_submissions.
 *
 * This is the "clean up test/noise" action for the admin panel:
 * - If the submission has draft/archived business rows, delete them too.
 * - If it has a published business, refuse so a live public listing is not
 *   removed by accident. The admin should unpublish/archive first.
 * - The action is service-role only and guarded by ADMIN_PANEL_TOKEN.
 */
export async function deleteSubmission(
  formData: FormData
): Promise<DeleteSubmissionResult> {
  const submissionId = String(formData.get("submission_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (submissionId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: linkedBusinesses, error: linkedFetchError } = await supabase
    .from("businesses")
    .select("id,status,slug")
    .eq("source_submission_id", submissionId);

  if (linkedFetchError) {
    return { ok: false, reason: "db" };
  }

  const hasPublishedBusiness = (linkedBusinesses ?? []).some(
    (business: { status: string }) => business.status === "published"
  );
  if (hasPublishedBusiness) {
    return { ok: false, reason: "published_exists" };
  }

  if ((linkedBusinesses ?? []).length > 0) {
    const { error: deleteBusinessesError } = await supabase
      .from("businesses")
      .delete()
      .eq("source_submission_id", submissionId)
      .neq("status", "published");

    if (deleteBusinessesError) {
      return { ok: false, reason: "db" };
    }
  }

  const { error: deleteSubmissionError, count } = await supabase
    .from("business_submissions")
    .delete({ count: "exact" })
    .eq("id", submissionId);

  if (deleteSubmissionError) {
    return { ok: false, reason: "db" };
  }
  if (count === 0) {
    return { ok: false, reason: "not_found" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({});
  for (const business of linkedBusinesses ?? []) {
    revalidatePublicBusinessPaths({ slug: business.slug });
  }
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function deleteSubmissionFromForm(
  _prevState: DeleteSubmissionResult | null,
  formData: FormData
): Promise<DeleteSubmissionResult> {
  return deleteSubmission(formData);
}

// =====================================================================
// Step 1.12: businesses table — create draft from approved submission
// and publish a draft after readiness checks pass.
// =====================================================================


export type DuplicateBusinessMatchPreview = {
  id: string;
  name: string;
  slug: string;
  status: string;
  reasons: DuplicateMatchReason[];
};

export type CreateBusinessDraftResult =
  | { ok: true; businessId: string }
  | {
      ok: false;
      reason:
        | "forbidden"
        | "config"
        | "not_found"
        | "not_approved"
        | "already_exists"
        | "possible_duplicate"
        | "db";
      matches?: DuplicateBusinessMatchPreview[];
    };

export type PublishBusinessResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "config" | "not_found" | "not_ready" | "wrong_state" | "db";
  };

type SubmissionLookup = {
  id: string;
  status: string;
  submitter_type: string;
  city: string;
  submitter_name: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: string | null;
  business_address: string | null;
  neighborhood: string | null;
  service_area_type: string | null;
  service_mode: string | null;
  service_area_note: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  opening_hours_text: string | null;
  website_url: string | null;
  social_url: string | null;
};

function mapSubmissionServiceFields(submission: SubmissionLookup): {
  service_area_type: ServiceAreaType;
  service_mode: ServiceMode | null;
} {
  const submissionMode = normalizeServiceMode(submission.service_mode);
  const serviceAreaType =
    submissionMode === "nearby_location"
      ? "serves_beer_yaakov"
      : normalizeServiceAreaType(submission.service_area_type);

  return {
    service_area_type: serviceAreaType,
    service_mode: submissionMode === "other" ? null : submissionMode,
  };
}

/**
 * Create a businesses row in status='draft' from an approved submission.
 *
 * Safety rules:
 * - Token is validated before any DB call.
 * - The submission must exist and have status='approved'.
 * - We refuse to create a second business for the same source_submission_id.
 * - The first Founder cohort is closed: new drafts are always regular
 *   curated businesses (is_founder_business=false, founder_position=null).
 *   Existing Founder rows #1–#50 remain untouched.
 * - status starts at 'draft'; publishing is a separate step.
 */
export async function createBusinessDraftFromSubmission(
  formData: FormData
): Promise<CreateBusinessDraftResult> {
  const submissionId = String(formData.get("submission_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (submissionId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  // Defense-in-depth: refuse if a business already references this submission.
  const { data: existingBusiness, error: existingError } = await supabase
    .from("businesses")
    .select("id")
    .eq("source_submission_id", submissionId)
    .maybeSingle();

  if (existingError) {
    return { ok: false, reason: "db" };
  }
  if (existingBusiness) {
    return { ok: false, reason: "already_exists" };
  }

  // Fetch the submission and verify it is approved.
  const { data: submissionRow, error: submissionError } = await supabase
    .from("business_submissions")
    .select(
      "id,status,submitter_type,city,submitter_name,request_details,suggested_business_name,suggested_category,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
    )
    .eq("id", submissionId)
    .maybeSingle<SubmissionLookup>();

  if (submissionError) {
    return { ok: false, reason: "db" };
  }
  if (!submissionRow) {
    return { ok: false, reason: "not_found" };
  }
  if (submissionRow.status !== "approved") {
    return { ok: false, reason: "not_approved" };
  }

  // Compute a unique slug. Pull every existing slug; the catalog is small
  // enough at MVP scale that this is fine.
  const { data: slugRows, error: slugFetchError } = await supabase
    .from("businesses")
    .select("id,name,slug,status,public_phone,public_whatsapp,website_url");
  if (slugFetchError) {
    return { ok: false, reason: "db" };
  }
  const allExistingBusinesses = (slugRows ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    public_phone: string | null;
    public_whatsapp: string | null;
    website_url: string | null;
  }>;
  const existingSlugs = new Set(
    allExistingBusinesses.map((business) => business.slug)
  );

  // The first Founder cohort (50/50) is closed. New drafts are created
  // as regular curated businesses; Founder #1–#50 stay as-is in the DB.
  const isFounder = false;
  const founderPosition: number | null = null;

  // Map submission fields to business draft fields.
  const name =
    submissionRow.suggested_business_name?.trim() ||
    submissionRow.submitter_name.trim();
  const category = inferSubmissionCategory({
    suggestedCategory: submissionRow.suggested_category,
    submitterName: submissionRow.submitter_name,
    businessName: submissionRow.suggested_business_name,
    details: submissionRow.request_details,
  });
  const description = submissionRow.request_details.trim();
  const slug = makeUniqueSlug(name, existingSlugs);
  const serviceFields = mapSubmissionServiceFields(submissionRow);
  const duplicateMatches = findLikelyDuplicateBusinesses(
    {
      name,
      slug,
      public_phone: submissionRow.public_phone,
      public_whatsapp: submissionRow.public_whatsapp,
      website_url: submissionRow.website_url,
    },
    allExistingBusinesses.filter(
      (business) => business.status !== "duplicate_merged"
    )
  );
  const ignoreDuplicateWarning = ["1", "true", "on"].includes(
    String(formData.get("ignore_duplicate_warning") ?? "").trim()
  );
  if (duplicateMatches.length > 0 && !ignoreDuplicateWarning) {
    return {
      ok: false,
      reason: "possible_duplicate",
      matches: duplicateMatches.slice(0, 5).map(({ business, reasons }) => ({
        id: business.id,
        name: business.name,
        slug: business.slug,
        status: business.status,
        reasons,
      })),
    };
  }


  const nowIso = new Date().toISOString();

  const { data: inserted, error: insertError } = await supabase
    .from("businesses")
    .insert([
      {
        source_submission_id: submissionRow.id,
        name,
        slug,
        category,
        description,
        city: submissionRow.city,
        address: submissionRow.business_address,
        // Map any legacy free-text neighborhood value to a canonical name
        // (or null) so drafts created from older submissions don't keep
        // bad data. The submission row itself is left untouched.
        neighborhood: normalizeNeighborhood(submissionRow.neighborhood),
        service_area_type: serviceFields.service_area_type,
        service_mode: serviceFields.service_mode,
        service_area_note: submissionRow.service_area_note,
        public_phone: submissionRow.public_phone,
        public_whatsapp: submissionRow.public_whatsapp,
        opening_hours_text: submissionRow.opening_hours_text,
        website_url: submissionRow.website_url,
        social_url: submissionRow.social_url,
        status: "draft",
        is_founder_business: isFounder,
        founder_position: founderPosition,
        verified_at: nowIso,
        last_reviewed_at: nowIso,
      },
    ])
    .select("id")
    .single();

  if (insertError || !inserted) {
    return { ok: false, reason: "db" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({});
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function createBusinessDraftFromSubmissionFromForm(
  _prevState: CreateBusinessDraftResult | null,
  formData: FormData
): Promise<CreateBusinessDraftResult> {
  return createBusinessDraftFromSubmission(formData);
}

const DUPLICATE_MERGE_FIELDS = [
  "description",
  "address",
  "neighborhood",
  "service_area_type",
  "service_mode",
  "service_area_note",
  "public_phone",
  "public_whatsapp",
  "opening_hours_text",
  "availability_mode",
  "opening_hours_structured",
  "availability_note",
  "website_url",
  "ordering_url",
  "social_url",
] as const;

type DuplicateMergeField = (typeof DUPLICATE_MERGE_FIELDS)[number];

export type DuplicateBusinessMergeResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "forbidden"
        | "invalid"
        | "confirmation_required"
        | "config"
        | "not_found"
        | "wrong_state"
        | "same_business"
        | "no_fields"
        | "db";
    };

function isDuplicateMergeField(value: string): value is DuplicateMergeField {
  return (DUPLICATE_MERGE_FIELDS as readonly string[]).includes(value);
}

function hasMergeableValue(value: unknown): boolean {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return value !== null && value !== undefined;
}

function hasTargetMergeableValue(
  field: DuplicateMergeField,
  value: unknown
): boolean {
  return field === "availability_mode" && value === "unknown"
    ? false
    : hasMergeableValue(value);
}
function getDuplicateMergeSourceValues(
  business: BusinessRow
): Partial<Record<DuplicateMergeField, unknown>> {
  const values: Partial<Record<DuplicateMergeField, unknown>> = {
    description: business.description,
    address: business.address,
    neighborhood: business.neighborhood,
    service_area_type: business.service_area_type,
    service_mode: business.service_mode,
    service_area_note: business.service_area_note,
    public_phone: business.public_phone,
    public_whatsapp: business.public_whatsapp,
    opening_hours_text: business.opening_hours_text,
    availability_note: business.availability_note,
    website_url: business.website_url,
    ordering_url: business.ordering_url,
    social_url: business.social_url,
  };

  if (business.availability_mode !== "unknown") {
    values.availability_mode = business.availability_mode;
  }
  if (business.opening_hours_structured !== null) {
    values.opening_hours_structured = business.opening_hours_structured;
  }

  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => hasMergeableValue(value))
  ) as Partial<Record<DuplicateMergeField, unknown>>;
}

/**
 * Merge a duplicate draft into an existing canonical business.
 *
 * The client only nominates source fields. The server re-reads source and
 * target, copies only selected non-empty source values, and relies on the
 * migration RPC for the transaction that updates target, marks source
 * duplicate_merged, and writes the audit entry together.
 */
export async function mergeDuplicateBusinessDraft(
  formData: FormData
): Promise<DuplicateBusinessMergeResult> {
  const sourceBusinessId = String(formData.get("source_business_id") ?? "").trim();
  const targetBusinessId = String(formData.get("target_business_id") ?? "").trim();
  const requestedFields = [...new Set(
    formData
      .getAll("merge_field")
      .map((value) => String(value).trim())
      .filter(isDuplicateMergeField)
  )];
  const adminNote = String(formData.get("merge_note") ?? "").trim().slice(0, 2000);
  const confirmedOverwrite = ["true", "1", "on"].includes(
    String(formData.get("confirm_overwrite") ?? "").trim()
  );

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }
  if (!sourceBusinessId || !targetBusinessId) {
    return { ok: false, reason: "not_found" };
  }
  if (sourceBusinessId === targetBusinessId) {
    return { ok: false, reason: "same_business" };
  }
  if (requestedFields.length === 0) {
    return { ok: false, reason: "no_fields" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const [sourceResult, targetResult] = await Promise.all([
    supabase
      .from("businesses")
      .select(ADMIN_BUSINESS_SELECT)
      .eq("id", sourceBusinessId)
      .maybeSingle<BusinessRow>(),
    supabase
      .from("businesses")
      .select(ADMIN_BUSINESS_SELECT)
      .eq("id", targetBusinessId)
      .maybeSingle<BusinessRow>(),
  ]);
  if (sourceResult.error || targetResult.error) {
    return { ok: false, reason: "db" };
  }
  if (!sourceResult.data || !targetResult.data) {
    return { ok: false, reason: "not_found" };
  }

  const source = sourceResult.data;
  const target = targetResult.data;
  if (source.status !== "draft" || target.status === "duplicate_merged") {
    return { ok: false, reason: "wrong_state" };
  }

  const sourceValues = getDuplicateMergeSourceValues(source);
  const selectedFields = requestedFields.filter((field) =>
    hasMergeableValue(sourceValues[field])
  );
  if (selectedFields.length === 0) {
    return { ok: false, reason: "no_fields" };
  }
  const overwritingFields = selectedFields.filter((field) =>
    hasTargetMergeableValue(field, target[field])
  );
  if (overwritingFields.length > 0 && !confirmedOverwrite) {
    return { ok: false, reason: "confirmation_required" };
  }

  const fieldUpdates = Object.fromEntries(
    selectedFields.map((field) => [field, sourceValues[field]])
  );
  const skippedExisting = Object.keys(sourceValues).filter((field) => {
    const candidate = field as DuplicateMergeField;
    return !selectedFields.includes(candidate) && hasTargetMergeableValue(candidate, target[candidate]);
  });
  const skippedByAdmin = Object.keys(sourceValues).filter((field) => {
    const candidate = field as DuplicateMergeField;
    return !selectedFields.includes(candidate) && !hasTargetMergeableValue(candidate, target[candidate]);
  });
  const fieldDecisions = {
    copied: selectedFields,
    skipped_existing: skippedExisting,
    skipped_by_admin: skippedByAdmin,
  };

  const { error: mergeError } = await supabase.rpc(
    "merge_duplicate_business_draft",
    {
      p_source_business_id: sourceBusinessId,
      p_target_business_id: targetBusinessId,
      p_field_updates: fieldUpdates,
      p_field_decisions: fieldDecisions,
      p_admin_note: adminNote || null,
    }
  );
  if (mergeError) {
    const code = (mergeError as { code?: string }).code;
    if (code === "P0002") return { ok: false, reason: "not_found" };
    if (code === "P0001") return { ok: false, reason: "wrong_state" };
    if (code === "22023") return { ok: false, reason: "invalid" };
    return { ok: false, reason: "db" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: target.slug,
    category: target.category,
  });
  if (target.status === "published") {
    scheduleIndexNowBusinessUrls([target.slug]);
  }
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function mergeDuplicateBusinessDraftFromForm(
  _prevState: DuplicateBusinessMergeResult | null,
  formData: FormData
): Promise<DuplicateBusinessMergeResult> {
  return mergeDuplicateBusinessDraft(formData);
}

/**
 * Publish a business draft. Only succeeds when:
 * - Token is valid.
 * - Business exists and is currently in status='draft'.
 * - Readiness checklist passes (all 6 fields present).
 *
 * Sets status='published', published_at=now(), last_reviewed_at=now().
 */
export async function publishBusiness(
  formData: FormData
): Promise<PublishBusinessResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  // Re-fetch the row to evaluate readiness against current DB state. Never
  // trust the client-supplied snapshot for the gating decision.
  const { data: business, error: fetchError } = await supabase
    .from("businesses")
    .select(ADMIN_BUSINESS_SELECT)
    .eq("id", businessId)
    .maybeSingle<BusinessRow>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }

  if (business.status !== "draft") {
    return { ok: false, reason: "wrong_state" };
  }

  const { ready } = computeReadiness(business);
  if (!ready) {
    return { ok: false, reason: "not_ready" };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError, count } = await supabase
    .from("businesses")
    .update(
      {
        status: "published",
        published_at: nowIso,
        last_reviewed_at: nowIso,
      },
      { count: "exact" }
    )
    .eq("id", businessId)
    .eq("status", "draft");

  if (updateError) {
    return { ok: false, reason: "db" };
  }
  if (count !== 1) {
    return { ok: false, reason: "wrong_state" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: business.slug,
    category: business.category,
  });
  // This action only accepts a draft, so every successful call makes the
  // canonical URL public, including publication after an earlier unpublish.
  scheduleIndexNowBusinessUrls([business.slug]);

  redirect(getAdminReturnPathFromFormData(formData));
}

export async function publishBusinessFromForm(
  _prevState: PublishBusinessResult | null,
  formData: FormData
): Promise<PublishBusinessResult> {
  return publishBusiness(formData);
}

// =====================================================================
// Step 1.13: edit / unpublish / archive / restore / delete a business.
//
// Each action validates the admin token before touching the DB. The
// service role client bypasses RLS, but only this server-side surface
// can reach it — there is no public path that exposes these actions.
//
// We re-fetch the row inside the action whenever the action is gated
// on current state (e.g. unpublish is only valid from 'published'),
// so the gate cannot be bypassed by stale UI snapshots.
// =====================================================================

export type UpdateBusinessResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "invalid" | "config" | "not_found" | "db";
  };

type BusinessEditableInput = {
  name: string;
  slug: string;
  category: string;
  description: string;
  address: string;
  neighborhood: string;
  service_area_type: ServiceAreaType;
  service_mode: ServiceMode | null;
  service_area_note: string;
  public_phone: string;
  public_whatsapp: string;
  opening_hours_text: string;
  availability_mode: AvailabilityMode;
  opening_hours_structured: StructuredOpeningHours | null;
  availability_note: string;
  timezone: string;
  website_url: string;
  ordering_url: string;
  social_url: string;
  launch_benefit_text: string;
  admin_notes: string;
};

/**
 * Edit the editable fields of a business.
 *
 * Does NOT change:
 * - id
 * - slug is editable only while status='draft'. Published/archived slugs stay stable.
 * - source_submission_id, city
 * - status (use unpublish/archive/restore/publish)
 * - founder_*, verified_at, published_at, last_reviewed_at, created_at
 *
 * Required fields: name, category, description (NOT NULL in DB).
 * URL fields are normalized (https:// added if missing) and lightly
 * validated; empty input becomes NULL.
 */
export async function updateBusiness(
  formData: FormData
): Promise<UpdateBusinessResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  // Pull every editable input via FormData, with sane defaults so we never
  // pass `undefined` to the DB.
  const input: BusinessEditableInput = {
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    category: String(formData.get("category") ?? ""),
    description: String(formData.get("description") ?? ""),
    address: String(formData.get("address") ?? ""),
    neighborhood: String(formData.get("neighborhood") ?? ""),
    service_area_type: normalizeServiceAreaType(
      String(formData.get("service_area_type") ?? "local")
    ),
    service_mode: normalizeServiceMode(formData.get("service_mode")),
    service_area_note: String(formData.get("service_area_note") ?? ""),
    public_phone: String(formData.get("public_phone") ?? ""),
    public_whatsapp: String(formData.get("public_whatsapp") ?? ""),
    opening_hours_text: String(formData.get("opening_hours_text") ?? ""),
    availability_mode: normalizeAvailabilityMode(
      String(formData.get("availability_mode") ?? "unknown")
    ),
    opening_hours_structured: buildStructuredHoursFromFormData(formData),
    availability_note: String(formData.get("availability_note") ?? ""),
    timezone: "Asia/Jerusalem",
    website_url: String(formData.get("website_url") ?? ""),
    ordering_url: String(formData.get("ordering_url") ?? ""),
    social_url: String(formData.get("social_url") ?? ""),
    launch_benefit_text: String(formData.get("launch_benefit_text") ?? ""),
    admin_notes: String(formData.get("admin_notes") ?? ""),
  };

  const trimmedName = input.name.trim();
  const trimmedCategory = input.category.trim();
  const trimmedDescription = input.description.trim();

  // Required fields. Empty here means the form was submitted incomplete.
  if (
    trimmedName.length === 0 ||
    trimmedCategory.length === 0 ||
    trimmedDescription.length === 0
  ) {
    return { ok: false, reason: "invalid" };
  }

  // Soft URL validation. Empty input is fine; bad input is rejected.
  if (
    !isLikelyValidUrl(input.website_url) ||
    !isLikelyValidUrl(input.ordering_url) ||
    !isLikelyValidUrl(input.social_url)
  ) {
    return { ok: false, reason: "invalid" };
  }

  if (
    input.availability_mode === "regular_hours" &&
    input.opening_hours_structured === null
  ) {
    return { ok: false, reason: "invalid" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: currentBusiness, error: currentBusinessError } = await supabase
    .from("businesses")
    .select(ADMIN_BUSINESS_SELECT)
    .eq("id", businessId)
    .maybeSingle<BusinessRow>();

  if (currentBusinessError) {
    return { ok: false, reason: "db" };
  }

  if (!currentBusiness) {
    return { ok: false, reason: "not_found" };
  }

  const requestedSlug =
    currentBusiness.status === "draft"
      ? makeSlug(input.slug.trim() || trimmedName)
      : currentBusiness.slug;

  if (requestedSlug.length === 0) {
    return { ok: false, reason: "invalid" };
  }

  const { data: slugRows, error: slugRowsError } = await supabase
    .from("businesses")
    .select("id,slug")
    .neq("id", businessId);

  if (slugRowsError) {
    return { ok: false, reason: "db" };
  }

  const existingSlugs = new Set(
    (slugRows ?? []).map((row: { slug: string }) => row.slug)
  );

  if (existingSlugs.has(requestedSlug)) {
    return { ok: false, reason: "invalid" };
  }

  // Helper: empty -> null, non-empty -> trimmed.
  const nullableText = (value: string): string | null => {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  const updatePayload = {
    name: trimmedName,
    slug: currentBusiness.status === "draft" ? requestedSlug : currentBusiness.slug,
    category: trimmedCategory,
    description: trimmedDescription,
    address: nullableText(input.address),
    neighborhood: normalizeNeighborhood(input.neighborhood),
    service_area_type: input.service_area_type,
    service_mode: input.service_mode,
    service_area_note: nullableText(input.service_area_note),
    public_phone: nullableText(input.public_phone),
    public_whatsapp: nullableText(input.public_whatsapp),
    opening_hours_text: nullableText(input.opening_hours_text),
    availability_mode: input.availability_mode,
    opening_hours_structured:
      input.availability_mode === "regular_hours"
        ? input.opening_hours_structured
        : null,
    availability_note: nullableText(input.availability_note),
    timezone: input.timezone,
    website_url: normalizeUrl(input.website_url),
    ordering_url: normalizeUrl(input.ordering_url),
    social_url: normalizeUrl(input.social_url),
    launch_benefit_text: nullableText(input.launch_benefit_text),
    admin_notes: nullableText(input.admin_notes),
    last_reviewed_at: new Date().toISOString(),
  };

  const { error, count } = await supabase
    .from("businesses")
    .update(updatePayload, { count: "exact" })
    .eq("id", businessId);

  if (error) {
    return { ok: false, reason: "db" };
  }
  if (count === 0) {
    return { ok: false, reason: "not_found" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: updatePayload.slug,
    oldSlug: currentBusiness.slug,
    category: updatePayload.category,
  });
  if (currentBusiness.category !== updatePayload.category) {
    revalidatePublicBusinessPaths({ category: currentBusiness.category });
  }
  if (
    currentBusiness.status === "published" &&
    hasPublicBusinessContentChanged(currentBusiness, updatePayload)
  ) {
    scheduleIndexNowBusinessUrls([updatePayload.slug]);
  }

  redirect(getAdminReturnPathFromFormData(formData));
}

function buildStructuredHoursFromFormData(
  formData: FormData
): StructuredOpeningHours | null {
  const json = formData.get("opening_hours_structured_json");
  if (typeof json === "string" && json.trim().length > 0) {
    return parseStructuredHoursJson(json);
  }

  // Legacy single-interval form fallback (kept for any caller that hasn't
  // migrated to the JSON editor yet).
  const result: StructuredOpeningHours = {};
  for (const { key } of WEEKDAYS) {
    const open = String(formData.get(`hours_${key}_open`) ?? "").trim();
    const close = String(formData.get(`hours_${key}_close`) ?? "").trim();

    if (open.length === 0 && close.length === 0) {
      result[key] = [];
      continue;
    }

    if (!isValidTime(open) || !isValidTime(close)) {
      return null;
    }

    result[key as WeekdayKey] = [[open, close]];
  }

  return normalizeStructuredHours(result);
}

function parseStructuredHoursJson(
  raw: string
): StructuredOpeningHours | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  // We re-validate here instead of leaning on normalizeStructuredHours,
  // because that helper silently drops malformed intervals — and we want
  // the admin to see "invalid" rather than lose data without warning.
  const result: StructuredOpeningHours = {};
  for (const { key } of WEEKDAYS) {
    const rawIntervals = (parsed as Record<string, unknown>)[key];
    if (rawIntervals === undefined || rawIntervals === null) {
      result[key] = [];
      continue;
    }
    if (!Array.isArray(rawIntervals)) {
      return null;
    }
    const intervals: OpeningInterval[] = [];
    for (const item of rawIntervals) {
      if (!Array.isArray(item) || item.length < 2) {
        return null;
      }
      const open = String(item[0] ?? "").trim();
      const close = String(item[1] ?? "").trim();
      if (!isValidTime(open) || !isValidTime(close)) {
        return null;
      }
      if (open === close) {
        return null;
      }
      intervals.push([open, close]);
    }
    if (!areIntervalsValid(intervals)) {
      return null;
    }
    result[key] = intervals;
  }

  return result;
}

function areIntervalsValid(
  intervals: ReadonlyArray<readonly [string, string]>
): boolean {
  const ranges: Array<Array<[number, number]>> = [];
  for (const [open, close] of intervals) {
    if (open === close) return false;
    ranges.push(intervalToMinuteRanges(open, close));
  }
  for (let i = 0; i < ranges.length; i += 1) {
    for (let j = i + 1; j < ranges.length; j += 1) {
      if (rangesOverlap(ranges[i], ranges[j])) return false;
    }
  }
  return true;
}

function intervalToMinuteRanges(
  open: string,
  close: string
): Array<[number, number]> {
  const o = timeStringToMinutes(open);
  const c = timeStringToMinutes(close);
  if (c > o) return [[o, c]];
  // Overnight wrap.
  return [
    [o, 1440],
    [0, c],
  ];
}

function rangesOverlap(
  a: ReadonlyArray<[number, number]>,
  b: ReadonlyArray<[number, number]>
): boolean {
  for (const [aStart, aEnd] of a) {
    for (const [bStart, bEnd] of b) {
      if (aStart < bEnd && bStart < aEnd) return true;
    }
  }
  return false;
}

function timeStringToMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function updateBusinessFromForm(
  _prevState: UpdateBusinessResult | null,
  formData: FormData
): Promise<UpdateBusinessResult> {
  return updateBusiness(formData);
}

export type UnpublishBusinessResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "config" | "not_found" | "wrong_state" | "db";
  };

/**
 * Move a business from 'published' back to 'draft'. We keep `published_at`
 * intact (history) but reset the status so the row immediately disappears
 * from the public homepage on the next render.
 */
export async function unpublishBusiness(
  formData: FormData
): Promise<UnpublishBusinessResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: business, error: fetchError } = await supabase
    .from("businesses")
    .select("status,slug,category")
    .eq("id", businessId)
    .maybeSingle<{ status: string; slug: string; category: string }>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }
  if (business.status !== "published") {
    return { ok: false, reason: "wrong_state" };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError, count } = await supabase
    .from("businesses")
    .update({ status: "draft", last_reviewed_at: nowIso }, { count: "exact" })
    .eq("id", businessId)
    .eq("status", "published");

  if (updateError) {
    return { ok: false, reason: "db" };
  }
  if (count !== 1) {
    return { ok: false, reason: "wrong_state" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: business.slug,
    category: business.category,
  });
  scheduleIndexNowBusinessUrls([business.slug]);

  redirect(getAdminReturnPathFromFormData(formData));
}

export async function unpublishBusinessFromForm(
  _prevState: UnpublishBusinessResult | null,
  formData: FormData
): Promise<UnpublishBusinessResult> {
  return unpublishBusiness(formData);
}

export type ArchiveBusinessResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "config" | "not_found" | "wrong_state" | "db";
  };

/**
 * Archive a business. Allowed from any state except 'archived' itself.
 * Hides it from the public homepage (RLS only allows reading 'published').
 */
export async function archiveBusiness(
  formData: FormData
): Promise<ArchiveBusinessResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: business, error: fetchError } = await supabase
    .from("businesses")
    .select("status,slug,category")
    .eq("id", businessId)
    .maybeSingle<{ status: string; slug: string; category: string }>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }
  if (business.status !== "draft" && business.status !== "published") {
    return { ok: false, reason: "wrong_state" };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError, count } = await supabase
    .from("businesses")
    .update({ status: "archived", last_reviewed_at: nowIso }, { count: "exact" })
    .eq("id", businessId)
    .eq("status", business.status);

  if (updateError) {
    return { ok: false, reason: "db" };
  }
  if (count !== 1) {
    return { ok: false, reason: "wrong_state" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: business.slug,
    category: business.category,
  });
  if (business.status === "published") {
    scheduleIndexNowBusinessUrls([business.slug]);
  }

  redirect(getAdminReturnPathFromFormData(formData));
}

export async function archiveBusinessFromForm(
  _prevState: ArchiveBusinessResult | null,
  formData: FormData
): Promise<ArchiveBusinessResult> {
  return archiveBusiness(formData);
}

export type RestoreBusinessResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "config" | "not_found" | "wrong_state" | "db";
  };

/**
 * Restore an archived business back to 'draft' so the admin can re-review,
 * edit and (if relevant) publish again.
 */
export async function restoreBusiness(
  formData: FormData
): Promise<RestoreBusinessResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: business, error: fetchError } = await supabase
    .from("businesses")
    .select("status,slug,category,merge_target_business_id")
    .eq("id", businessId)
    .maybeSingle<{ status: string; slug: string; category: string; merge_target_business_id: string | null }>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }
  if (business.status !== "archived" || business.merge_target_business_id !== null) {
    return { ok: false, reason: "wrong_state" };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError, count } = await supabase
    .from("businesses")
    .update({ status: "draft", last_reviewed_at: nowIso }, { count: "exact" })
    .eq("id", businessId)
    .eq("status", "archived")
    .is("merge_target_business_id", null);

  if (updateError) {
    return { ok: false, reason: "db" };
  }
  if (count !== 1) {
    return { ok: false, reason: "wrong_state" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({
    slug: business.slug,
    category: business.category,
  });
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function restoreBusinessFromForm(
  _prevState: RestoreBusinessResult | null,
  formData: FormData
): Promise<RestoreBusinessResult> {
  return restoreBusiness(formData);
}

export type DeleteBusinessDraftResult =
  | { ok: true }
  | {
    ok: false;
    reason: "forbidden" | "config" | "not_found" | "wrong_state" | "db";
  };

/**
 * Hard-delete a business row. Defensively allowed only when status='draft'
 * — published and archived rows have history we want to preserve. The
 * source_submission_id FK uses ON DELETE SET NULL so submissions stay safe.
 */
export async function deleteBusinessDraft(
  formData: FormData
): Promise<DeleteBusinessDraftResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  const { data: business, error: fetchError } = await supabase
    .from("businesses")
    .select("status,slug,merge_target_business_id")
    .eq("id", businessId)
    .maybeSingle<{
      status: string;
      slug: string;
      merge_target_business_id: string | null;
    }>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }
  if (business.status !== "draft" || business.merge_target_business_id !== null) {
    return { ok: false, reason: "wrong_state" };
  }

  const { error: deleteError, count } = await supabase
    .from("businesses")
    .delete({ count: "exact" })
    .eq("id", businessId)
    .eq("status", "draft")
    .is("merge_target_business_id", null);

  if (deleteError) {
    return { ok: false, reason: "db" };
  }
  if (count !== 1) {
    return { ok: false, reason: "wrong_state" };
  }

  revalidatePath("/admin/submissions");
  revalidatePublicBusinessPaths({ slug: business.slug });
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function deleteBusinessDraftFromForm(
  _prevState: DeleteBusinessDraftResult | null,
  formData: FormData
): Promise<DeleteBusinessDraftResult> {
  return deleteBusinessDraft(formData);
}

export type CorrectBusinessSlugResult =
  | { ok: true }
  | {
    ok: false;
    reason:
      | "forbidden"
      | "invalid"
      | "config"
      | "not_found"
      | "same_slug"
      | "missing_confirmation"
      | "duplicate"
      | "alias_in_use"
      | "db";
  };

/**
 * Admin slug correction for an already-saved business.
 *
 * Why a separate action: the main updateBusiness path locks `slug` after
 * publish on purpose, because changing a slug breaks already-shared links.
 * This action accepts that risk explicitly — the admin must check the
 * confirmation box — and *compensates* for it by inserting a row into
 * business_slug_redirects so the old URL keeps working.
 *
 * Safety:
 *   - Requires the admin token.
 *   - Requires an explicit `confirm` checkbox.
 *   - Validates the new slug format strictly (lowercase, latin, hyphenated).
 *   - Rejects when the requested slug equals the current slug.
 *   - Rejects when another business already uses the requested slug.
 *   - Rejects when the requested slug is already an old_slug in
 *     business_slug_redirects pointing at a *different* business (the admin
 *     must not steal someone else's alias).
 *   - Loop prevention: aliases that pointed at the old slug for this
 *     business are rewritten to point at the new slug; an alias keyed on
 *     the new slug owned by the same business is removed (now canonical).
 *
 * Atomicity:
 *   The slug rename + every alias write happen in a single Postgres
 *   transaction inside the `correct_business_slug` SQL function. Either
 *   all four writes commit, or none of them do. A mid-flight DB failure
 *   leaves /business/<old-slug> resolving exactly as it did before — no
 *   partially-broken state where the slug moves but the redirect is
 *   missing. The admin sees a `db` error and can simply retry.
 */
export async function correctBusinessSlug(
  formData: FormData
): Promise<CorrectBusinessSlugResult> {
  const businessId = String(formData.get("business_id") ?? "").trim();
  const rawNewSlug = String(formData.get("new_slug") ?? "");
  const confirm = String(formData.get("confirm") ?? "").trim();

  if (!(await hasAdminAccess())) {
    return { ok: false, reason: "forbidden" };
  }

  if (businessId.length === 0) {
    return { ok: false, reason: "not_found" };
  }

  if (confirm !== "on" && confirm !== "true" && confirm !== "1") {
    return { ok: false, reason: "missing_confirmation" };
  }

  const newSlug = rawNewSlug.trim().toLowerCase();
  if (!isValidBusinessSlug(newSlug)) {
    return { ok: false, reason: "invalid" };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { ok: false, reason: "config" };
  }

  // Pre-checks live in JS so the admin gets specific, translatable error
  // reasons. The RPC itself is the source of truth for atomicity — even
  // if a pre-check passes and a race lands first, the underlying UNIQUE
  // constraint on businesses.slug will still reject the collision.
  const { data: currentBusiness, error: currentBusinessError } = await supabase
    .from("businesses")
    .select("id,slug,category,status")
    .eq("id", businessId)
    .maybeSingle<{ id: string; slug: string; category: string; status: string }>();

  if (currentBusinessError) {
    return { ok: false, reason: "db" };
  }
  if (!currentBusiness) {
    return { ok: false, reason: "not_found" };
  }

  const oldSlug = currentBusiness.slug.trim().toLowerCase();
  if (newSlug === oldSlug) {
    return { ok: false, reason: "same_slug" };
  }

  // Reject if another business already uses the new slug.
  const { data: collidingBusiness, error: collisionError } = await supabase
    .from("businesses")
    .select("id")
    .eq("slug", newSlug)
    .neq("id", businessId)
    .maybeSingle<{ id: string }>();

  if (collisionError) {
    return { ok: false, reason: "db" };
  }
  if (collidingBusiness) {
    return { ok: false, reason: "duplicate" };
  }

  // If the new slug is already registered as an old_slug for a *different*
  // business, refuse — overwriting it would silently break that other
  // business's old URLs. (When the alias points at this same business the
  // RPC handles it; no pre-check needed.)
  const { data: foreignAlias, error: foreignAliasError } = await supabase
    .from("business_slug_redirects")
    .select("business_id")
    .eq("old_slug", newSlug)
    .neq("business_id", businessId)
    .maybeSingle<{ business_id: string }>();

  if (foreignAliasError) {
    return { ok: false, reason: "db" };
  }
  if (foreignAlias) {
    return { ok: false, reason: "alias_in_use" };
  }

  // Atomic write: rename + alias bookkeeping in a single transaction.
  const { error: rpcError } = await supabase.rpc("correct_business_slug", {
    p_business_id: businessId,
    p_old_slug: oldSlug,
    p_new_slug: newSlug,
  });

  if (rpcError) {
    // Map known Postgres error codes to translatable admin reasons so the
    // UI can show a specific message. Unique violation on businesses.slug
    // means a concurrent insert won the race; anything else surfaces as
    // a generic db error.
    const code = (rpcError as { code?: string }).code;
    if (code === "23505") {
      return { ok: false, reason: "duplicate" };
    }
    if (code === "P0002") {
      return { ok: false, reason: "not_found" };
    }
    return { ok: false, reason: "db" };
  }

  revalidatePath("/admin/submissions");
  if (currentBusiness.status === "published") {
    scheduleIndexNowBusinessUrls([oldSlug, newSlug]);
  }

  revalidatePublicBusinessPaths({
    slug: newSlug,
    oldSlug,
    category: currentBusiness.category,
  });
  redirect(getAdminReturnPathFromFormData(formData));
}

export async function correctBusinessSlugFromForm(
  _prevState: CorrectBusinessSlugResult | null,
  formData: FormData
): Promise<CorrectBusinessSlugResult> {
  return correctBusinessSlug(formData);
}
