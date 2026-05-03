"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

// רשימת סטטוסים מותרים — חייבת להיות זהה לסכמת ה-DB
// (constraint business_submissions_status_check ב-001_create_business_submissions.sql).
const ALLOWED_STATUSES = ["pending", "needs_info", "approved", "rejected"] as const;
type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

function isAllowedStatus(value: string): value is AllowedStatus {
  return (ALLOWED_STATUSES as readonly string[]).includes(value);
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
