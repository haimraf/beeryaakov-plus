import { createClient } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";

import { enforcePublicCooldown } from "@/lib/public-rate-limit";
import {
  hasValidContact,
  isLikelyValidUrl,
  normalizeUrl,
  type BusinessSubmissionInsert,
  type SubmissionServiceAreaType,
  type SubmissionServiceMode,
} from "@/lib/submissions";
import { normalizeNeighborhood } from "@/lib/neighborhoods";
import { notifySubmissionByEmail } from "@/lib/submission-notification";

const THROTTLED_MESSAGE = "קיבלנו יותר מדי ניסיונות בזמן קצר. נסו שוב בעוד כמה דקות.";

const ALLOWED_SERVICE_AREA_TYPES: ReadonlyArray<SubmissionServiceAreaType> = [
  "local",
  "serves_beer_yaakov",
  "unknown",
];

const ALLOWED_SERVICE_MODES: ReadonlyArray<SubmissionServiceMode> = [
  "at_business",
  "by_appointment",
  "delivery",
  "home_visit",
  "online",
  "pickup",
  "nearby_location",
  "other",
];

function toNullableText(value: unknown): string | null {
  const trimmed = String(value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(request: Request) {
  const rateLimit = enforcePublicCooldown({
    scope: "public_submission",
    headers: request.headers,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json({ ok: false, reason: "throttled", message: THROTTLED_MESSAGE }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const honeypot = String((body as Record<string, unknown>).homepage_url ?? "").trim();
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const submitterTypeRaw = String((body as Record<string, unknown>).submitter_type ?? "").trim();
  const isBusinessSubmission = submitterTypeRaw === "business";
  if (submitterTypeRaw !== "business" && submitterTypeRaw !== "resident") {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const consentGiven = Boolean((body as Record<string, unknown>).consent_given);
  const contactInfo = String((body as Record<string, unknown>).contact_info ?? "").trim();
  if (!consentGiven || !hasValidContact(contactInfo)) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const websiteUrlRaw = String((body as Record<string, unknown>).website_url ?? "").trim();
  const socialUrlRaw = String((body as Record<string, unknown>).social_url ?? "").trim();
  if (!isLikelyValidUrl(websiteUrlRaw) || (isBusinessSubmission && !isLikelyValidUrl(socialUrlRaw))) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const serviceModeRaw = String((body as Record<string, unknown>).service_mode ?? "").trim();
  const serviceAreaTypeRaw = String((body as Record<string, unknown>).service_area_type ?? "").trim();

  const serviceMode = (ALLOWED_SERVICE_MODES as readonly string[]).includes(serviceModeRaw)
    ? (serviceModeRaw as SubmissionServiceMode)
    : "other";
  const serviceAreaType = (ALLOWED_SERVICE_AREA_TYPES as readonly string[]).includes(serviceAreaTypeRaw)
    ? (serviceAreaTypeRaw as SubmissionServiceAreaType)
    : "unknown";

  const effectiveServiceAreaType: SubmissionServiceAreaType =
    isBusinessSubmission && serviceMode === "nearby_location"
      ? "serves_beer_yaakov"
      : serviceAreaType;

  const suggestedBusinessName = toNullableText((body as Record<string, unknown>).suggested_business_name);
  const suggestedCategory = toNullableText((body as Record<string, unknown>).suggested_category);
  const requestDetails = String((body as Record<string, unknown>).request_details ?? "").trim();
  const businessAddress = toNullableText((body as Record<string, unknown>).business_address);
  const publicPhone = toNullableText((body as Record<string, unknown>).public_phone);
  const hasResidentBusinessClue =
    Boolean(suggestedBusinessName) ||
    Boolean(suggestedCategory) ||
    requestDetails.length > 0 ||
    Boolean(businessAddress) ||
    Boolean(publicPhone) ||
    websiteUrlRaw.length > 0;

  const submission: BusinessSubmissionInsert = {
    submitter_type: submitterTypeRaw,
    submitter_name: String((body as Record<string, unknown>).submitter_name ?? "").trim(),
    contact_info: contactInfo,
    request_details: requestDetails,
    suggested_business_name: suggestedBusinessName,
    suggested_category: suggestedCategory,
    city: "באר יעקב",
    status: "pending",
    source: "homepage",
    consent_given: consentGiven,
    business_address: businessAddress,
    neighborhood: isBusinessSubmission
      ? normalizeNeighborhood(String((body as Record<string, unknown>).neighborhood ?? ""))
      : null,
    public_phone: publicPhone,
    public_whatsapp: isBusinessSubmission ? toNullableText((body as Record<string, unknown>).public_whatsapp) : null,
    opening_hours_text: isBusinessSubmission ? toNullableText((body as Record<string, unknown>).opening_hours_text) : null,
    website_url: normalizeUrl(websiteUrlRaw),
    social_url: isBusinessSubmission ? normalizeUrl(socialUrlRaw) : null,
    service_area_type: isBusinessSubmission ? effectiveServiceAreaType : null,
    service_mode: isBusinessSubmission ? serviceMode : null,
    service_area_note: isBusinessSubmission
      ? toNullableText((body as Record<string, unknown>).service_area_note)
      : null,
  };

  if (
    !submission.submitter_name ||
    (isBusinessSubmission && !submission.request_details) ||
    (!isBusinessSubmission && !hasResidentBusinessClue)
  ) {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    return NextResponse.json({ ok: false, reason: "config" }, { status: 500 });
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from("business_submissions").insert([submission]);
  if (error) {
    return NextResponse.json({ ok: false, reason: "db" }, { status: 500 });
  }

  try {
    after(() =>
      notifySubmissionByEmail({
        submitterType: submitterTypeRaw,
        businessName: submission.suggested_business_name,
        category: submission.suggested_category,
      })
    );
  } catch {
    // The submission is already saved; notification scheduling is best-effort.
    console.warn("[submission-notification] could not schedule email notification");
  }

  return NextResponse.json({ ok: true });
}
