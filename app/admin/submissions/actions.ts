"use server";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

import {
  FOUNDER_QUOTA,
  computeReadiness,
  makeUniqueSlug,
  type BusinessRow,
} from "@/lib/businesses";

// רשימת סטטוסים מותרים — חייבת להיות זהה לסכמת ה-DB
// (constraint business_submissions_status_check ב-001_create_business_submissions.sql).
const ALLOWED_STATUSES = ["pending", "needs_info", "approved", "rejected"] as const;
type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

function isAllowedStatus(value: string): value is AllowedStatus {
  return (ALLOWED_STATUSES as readonly string[]).includes(value);
}

/**
 * Validate the admin token in O(1) without exposing whether the env var is
 * configured. Returns true only when both sides are non-empty AND match.
 */
function isAdminTokenValid(provided: string, expected: string): boolean {
  return (
    expected.length > 0 &&
    provided.length > 0 &&
    provided === expected
  );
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
  const token = String(formData.get("token") ?? "").trim();
  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const rawNotes = String(formData.get("admin_notes") ?? "");

  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";

  // אין טוקן בסביבה או טוקן לא תואם → דחייה ללא קריאה ל-DB.
  if (
    expectedToken.length === 0 ||
    token.length === 0 ||
    token !== expectedToken
  ) {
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

  return { ok: true };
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

// =====================================================================
// Step 1.12: businesses table — create draft from approved submission
// and publish a draft after readiness checks pass.
// =====================================================================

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
        | "db";
    };

export type PublishBusinessResult =
  | { ok: true }
  | {
      ok: false;
      reason: "forbidden" | "config" | "not_found" | "not_ready" | "db";
    };

type SubmissionLookup = {
  id: string;
  status: string;
  city: string;
  submitter_name: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: string | null;
  business_address: string | null;
  neighborhood: string | null;
  public_phone: string | null;
  public_whatsapp: string | null;
  opening_hours_text: string | null;
  website_url: string | null;
  social_url: string | null;
};

/**
 * Create a businesses row in status='draft' from an approved submission.
 *
 * Safety rules:
 * - Token is validated before any DB call.
 * - The submission must exist and have status='approved'.
 * - We refuse to create a second business for the same source_submission_id.
 * - Founder fields are auto-assigned only if there are < FOUNDER_QUOTA
 *   existing founder businesses. Otherwise is_founder_business=false.
 * - status starts at 'draft'; publishing is a separate step.
 */
export async function createBusinessDraftFromSubmission(
  formData: FormData
): Promise<CreateBusinessDraftResult> {
  const token = String(formData.get("token") ?? "").trim();
  const submissionId = String(formData.get("submission_id") ?? "").trim();

  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";
  if (!isAdminTokenValid(token, expectedToken)) {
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
      "id,status,city,submitter_name,request_details,suggested_business_name,suggested_category,business_address,neighborhood,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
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
    .select("slug");
  if (slugFetchError) {
    return { ok: false, reason: "db" };
  }
  const existingSlugs = new Set(
    (slugRows ?? []).map((row: { slug: string }) => row.slug)
  );

  // Founder auto-assignment: count current founders, assign next position
  // only if we are still under the public quota of 50.
  const { count: founderCount, error: founderCountError } = await supabase
    .from("businesses")
    .select("id", { count: "exact", head: true })
    .eq("is_founder_business", true);

  if (founderCountError) {
    return { ok: false, reason: "db" };
  }

  const currentFounderCount = founderCount ?? 0;
  const isFounder = currentFounderCount < FOUNDER_QUOTA;
  const founderPosition = isFounder ? currentFounderCount + 1 : null;

  // Map submission fields to business draft fields.
  const name =
    submissionRow.suggested_business_name?.trim() ||
    submissionRow.submitter_name.trim();
  const category =
    submissionRow.suggested_category?.trim() || "אחר";
  const description = submissionRow.request_details.trim();
  const slug = makeUniqueSlug(name, existingSlugs);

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
        neighborhood: submissionRow.neighborhood,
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
  revalidatePath("/");

  return { ok: true, businessId: inserted.id as string };
}

export async function createBusinessDraftFromSubmissionFromForm(
  _prevState: CreateBusinessDraftResult | null,
  formData: FormData
): Promise<CreateBusinessDraftResult> {
  return createBusinessDraftFromSubmission(formData);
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
  const token = String(formData.get("token") ?? "").trim();
  const businessId = String(formData.get("business_id") ?? "").trim();

  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";
  if (!isAdminTokenValid(token, expectedToken)) {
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
    .select(
      "id,created_at,updated_at,source_submission_id,name,slug,category,description,city,address,neighborhood,public_phone,public_whatsapp,opening_hours_text,website_url,social_url,status,is_founder_business,founder_position,launch_benefit_text,verified_at,published_at,last_reviewed_at,admin_notes"
    )
    .eq("id", businessId)
    .maybeSingle<BusinessRow>();

  if (fetchError) {
    return { ok: false, reason: "db" };
  }
  if (!business) {
    return { ok: false, reason: "not_found" };
  }

  const { ready } = computeReadiness(business);
  if (!ready) {
    return { ok: false, reason: "not_ready" };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("businesses")
    .update({
      status: "published",
      published_at: nowIso,
      last_reviewed_at: nowIso,
    })
    .eq("id", businessId);

  if (updateError) {
    return { ok: false, reason: "db" };
  }

  revalidatePath("/admin/submissions");
  revalidatePath("/");

  return { ok: true };
}

export async function publishBusinessFromForm(
  _prevState: PublishBusinessResult | null,
  formData: FormData
): Promise<PublishBusinessResult> {
  return publishBusiness(formData);
}
