"use server";

import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";

import { enforcePublicCooldown } from "@/lib/public-rate-limit";

export type MistakeType =
  | "phone"
  | "whatsapp"
  | "address"
  | "hours"
  | "closed_permanently"
  | "wrong_category"
  | "description"
  | "other";

const ALLOWED_MISTAKE_TYPES: ReadonlyArray<MistakeType> = [
  "phone",
  "whatsapp",
  "address",
  "hours",
  "closed_permanently",
  "wrong_category",
  "description",
  "other",
];

function isAllowedMistakeType(value: string): value is MistakeType {
  return (ALLOWED_MISTAKE_TYPES as readonly string[]).includes(value);
}

export type SubmitCorrectionResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "config" | "db" | "throttled" };

const DETAILS_MAX_LEN = 1000;
const CONTACT_MAX_LEN = 200;

/**
 * Server action that records a visitor-submitted correction for a single
 * business. Anonymous-friendly: uses the public anon key + the RLS policy
 * defined in supabase/sql/011_create_business_corrections.sql.
 *
 * We never echo back the inputs — the client form clears itself on success.
 * If anything fails we return a structured `reason` that maps to a user
 * message; we deliberately don't surface raw DB errors.
 */
export async function submitBusinessCorrection(
  _prev: SubmitCorrectionResult | null,
  formData: FormData
): Promise<SubmitCorrectionResult> {
  const requestHeaders = await headers();
  const rateLimit = enforcePublicCooldown({
    scope: "public_correction",
    headers: requestHeaders,
  });

  if (!rateLimit.allowed) {
    return { ok: false, reason: "throttled" };
  }

  const slug = String(formData.get("business_slug") ?? "").trim();
  const businessIdRaw = String(formData.get("business_id") ?? "").trim();
  const businessId = businessIdRaw.length > 0 ? businessIdRaw : null;
  const mistakeTypeRaw = String(formData.get("mistake_type") ?? "").trim();
  const detailsRaw = String(formData.get("details") ?? "").trim();
  const contactRaw = String(formData.get("contact_info") ?? "").trim();

  if (slug.length === 0) {
    return { ok: false, reason: "invalid" };
  }
  if (!isAllowedMistakeType(mistakeTypeRaw)) {
    return { ok: false, reason: "invalid" };
  }
  if (detailsRaw.length > DETAILS_MAX_LEN) {
    return { ok: false, reason: "invalid" };
  }
  if (contactRaw.length > CONTACT_MAX_LEN) {
    return { ok: false, reason: "invalid" };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return { ok: false, reason: "config" };
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from("business_corrections").insert([
    {
      business_id: businessId,
      business_slug: slug,
      mistake_type: mistakeTypeRaw,
      details: detailsRaw.length > 0 ? detailsRaw : null,
      contact_info: contactRaw.length > 0 ? contactRaw : null,
      status: "open",
    },
  ]);

  if (error) {
    return { ok: false, reason: "db" };
  }

  return { ok: true };
}
