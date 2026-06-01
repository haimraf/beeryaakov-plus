import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import {
  buildBusinessesCsv,
  buildLaunchEventsCsv,
  buildSubmissionsCsv,
  CSV_ROW_LIMIT,
  type BusinessExportRow,
  type LaunchEventExportRow,
  type SubmissionExportRow,
} from "../export-utils";
import {
  ADMIN_SESSION_COOKIE_NAME,
  isAdminSessionCookieValid,
} from "@/lib/admin-session";

const EXPORT_KIND_VALUES = [
  "submissions",
  "businesses",
  "launch-events",
] as const;
type ExportKind = (typeof EXPORT_KIND_VALUES)[number];

const ANALYTICS_RANGE_VALUES = ["7d", "30d", "all"] as const;
type AnalyticsRangeValue = (typeof ANALYTICS_RANGE_VALUES)[number];

const DEFAULT_ANALYTICS_RANGE: AnalyticsRangeValue = "7d";

function isExportKind(value: string): value is ExportKind {
  return (EXPORT_KIND_VALUES as readonly string[]).includes(value);
}

function isAnalyticsRangeValue(value: string): value is AnalyticsRangeValue {
  return (ANALYTICS_RANGE_VALUES as readonly string[]).includes(value);
}

function getAnalyticsRangeStartIso(range: AnalyticsRangeValue): string | null {
  if (range === "all") {
    return null;
  }

  const days = range === "30d" ? 30 : 7;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function getCsvFilename(kind: ExportKind): string {
  const dateSuffix = new Date().toISOString().slice(0, 10);
  return `by-plus-${kind}-${dateSuffix}.csv`;
}

function noStoreText(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const adminSessionToken =
    (await cookies()).get(ADMIN_SESSION_COOKIE_NAME)?.value.trim() ?? "";
  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";
  if (!isAdminSessionCookieValid(adminSessionToken, expectedToken)) {
    return noStoreText(403, "Forbidden");
  }

  const rawKind = url.searchParams.get("kind")?.trim() ?? "";
  if (!isExportKind(rawKind)) {
    return noStoreText(400, "Invalid export type");
  }

  const rawRange =
    url.searchParams.get("range")?.trim() ?? DEFAULT_ANALYTICS_RANGE;
  const analyticsRange = isAnalyticsRangeValue(rawRange)
    ? rawRange
    : DEFAULT_ANALYTICS_RANGE;
  const analyticsRangeStartIso = getAnalyticsRangeStartIso(analyticsRange);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return noStoreText(500, "Export unavailable");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let csv: string;
  if (rawKind === "submissions") {
    const { data, error } = await supabase
      .from("business_submissions")
      .select(
        "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
      )
      .order("created_at", { ascending: false })
      .limit(CSV_ROW_LIMIT);
    if (error) {
      return noStoreText(500, "Export unavailable");
    }
    csv = buildSubmissionsCsv((data ?? []) as SubmissionExportRow[]);
  } else if (rawKind === "businesses") {
    const { data, error } = await supabase
      .from("businesses")
      .select(
        "id,created_at,updated_at,status,name,slug,category,city,neighborhood,address,public_phone,public_whatsapp,website_url,social_url,is_founder_business,founder_position,verified_at,published_at,last_reviewed_at"
      )
      .limit(CSV_ROW_LIMIT);
    if (error) {
      return noStoreText(500, "Export unavailable");
    }
    csv = buildBusinessesCsv((data ?? []) as BusinessExportRow[]);
  } else {
    let query = supabase
      .from("launch_events")
      .select(
        "id,created_at,event_name,business_id,business_slug,category,source,ref"
      )
      .order("created_at", { ascending: false })
      .limit(CSV_ROW_LIMIT);
    if (analyticsRangeStartIso) {
      query = query.gte("created_at", analyticsRangeStartIso);
    }
    const { data, error } = await query;
    if (error) {
      return noStoreText(500, "Export unavailable");
    }
    csv = buildLaunchEventsCsv((data ?? []) as LaunchEventExportRow[]);
  }

  return new Response(csv, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${getCsvFilename(rawKind)}"`,
      "Content-Type": "text/csv; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
