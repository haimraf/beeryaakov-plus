import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import BusinessEditForm from "@/components/admin/business-edit-form";
import CorrectSlugForm from "@/components/admin/correct-slug-form";
import CorrectionManagementForm from "@/components/admin/correction-management-form";
import CopyVerificationMessageButton from "@/components/admin/copy-verification-message-button";
import {
  ArchiveBusinessForm,
  DeleteBusinessDraftForm,
  RestoreBusinessForm,
  UnpublishBusinessForm,
} from "@/components/admin/business-lifecycle-forms";
import AdminAnalyticsRefresh from "@/components/admin/admin-analytics-refresh";
import CreateBusinessDraftForm from "@/components/admin/create-business-draft-form";
import DuplicateBusinessMergeForm from "@/components/admin/duplicate-business-merge-form";
import DeleteSubmissionForm from "@/components/admin/delete-submission-form";
import LiveSubmissionsList, {
  type LiveSubmissionItem,
} from "@/components/admin/live-submissions-list";
import PublishBusinessForm from "@/components/admin/publish-business-form";
import SubmissionManagementForm from "@/components/admin/submission-management-form";
import {
  BUSINESS_STATUS_LABEL,
  FOUNDER_QUOTA,
  ADMIN_BUSINESS_SELECT,
  computeReadiness,
  READINESS_LABELS,
  type BusinessRow,
  type BusinessStatus,
  type ReadinessChecks,
} from "@/lib/businesses";
import {
  AVAILABILITY_MODE_LABEL,
  getBusinessAvailability,
  hasAnyStructuredHours,
} from "@/lib/availability";
import {
  PUBLIC_CATEGORIES,
  getCategoryByName,
  getVisibleCategories,
  normalizeBusinessCategoryName,
} from "@/lib/categories";
import {
  computeCardCompleteness,
  hasNoCustomerArrival,
  needsServiceArea,
} from "@/lib/card-completeness";
import { buildBusinessLocationQuery } from "@/lib/navigation-links";
import { getMeaningfulNeighborhood } from "@/lib/neighborhoods";
import {
  SERVICE_AREA_TYPE_LABEL,
  SERVICE_MODE_LABEL,
  normalizeServiceAreaType,
  normalizeServiceMode,
} from "@/lib/service-area";
import {
  hasEnoughDigits,
  hasValidContact,
  isLikelyValidUrl,
  submissionServiceModeOptions,
} from "@/lib/submissions";
import { buildBusinessPath, buildBusinessUrl } from "@/lib/share-links";
import {
  ADMIN_SESSION_COOKIE_NAME,
  isAdminSessionCookieValid,
} from "@/lib/admin-session";
import { CSV_ROW_LIMIT } from "./export-utils";

// אדמין — לעולם לא לשמור בקאש, צריך לבדוק טוקן בכל בקשה.
export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = {
  status?: string | string[];
  q?: string | string[];
  range?: string | string[];
  view?: string | string[];
  limit?: string | string[];
  debug?: string | string[];
};

type SubmitterType = "resident" | "business";
type SubmissionStatus = "pending" | "needs_info" | "approved" | "rejected";

const SUBMISSION_FILTER_VALUES = [
  "all",
  "pending",
  "needs_info",
  "approved",
  "rejected",
] as const;
type SubmissionFilterValue = (typeof SUBMISSION_FILTER_VALUES)[number];

function isSubmissionFilterValue(value: string): value is SubmissionFilterValue {
  return (SUBMISSION_FILTER_VALUES as readonly string[]).includes(value);
}

const SUBMISSION_FILTER_LABEL: Record<SubmissionFilterValue, string> = {
  all: "הכל",
  pending: "ממתינות",
  needs_info: "צריכות השלמה",
  approved: "אושרו",
  rejected: "נדחו",
};

const ANALYTICS_RANGE_VALUES = ["7d", "30d", "all"] as const;
type AnalyticsRangeValue = (typeof ANALYTICS_RANGE_VALUES)[number];

const DEFAULT_ANALYTICS_RANGE: AnalyticsRangeValue = "7d";
const SMART_GROWTH_EVENT_LIMIT = 250;

const ADMIN_VIEW_VALUES = ["overview", "analytics", "reports", "health"] as const;
type AdminView = (typeof ADMIN_VIEW_VALUES)[number];

const DEFAULT_ADMIN_VIEW: AdminView = "overview";

const SUBMISSION_RENDER_LIMIT_VALUES = [50, 200] as const;
type SubmissionRenderLimit = (typeof SUBMISSION_RENDER_LIMIT_VALUES)[number];

const DEFAULT_SUBMISSION_RENDER_LIMIT: SubmissionRenderLimit = 50;

type AdminPerfTiming = {
  label: string;
  durationMs: number;
};

function roundPerfDuration(durationMs: number): number {
  return Math.round(durationMs * 10) / 10;
}

function measurePerfSync<T>(
  timings: AdminPerfTiming[] | null,
  label: string,
  task: () => T
): T {
  if (!timings) {
    return task();
  }

  const startedAt = performance.now();
  try {
    return task();
  } finally {
    timings.push({
      label,
      durationMs: roundPerfDuration(performance.now() - startedAt),
    });
  }
}

async function measurePerfAsync<T>(
  timings: AdminPerfTiming[] | null,
  label: string,
  task: () => PromiseLike<T>
): Promise<T> {
  if (!timings) {
    return task();
  }

  const startedAt = performance.now();
  try {
    return await task();
  } finally {
    timings.push({
      label,
      durationMs: roundPerfDuration(performance.now() - startedAt),
    });
  }
}

const ANALYTICS_RANGE_LABEL: Record<AnalyticsRangeValue, string> = {
  "7d": "7 ימים",
  "30d": "30 ימים",
  all: "הכל",
};

function isAnalyticsRangeValue(value: string): value is AnalyticsRangeValue {
  return (ANALYTICS_RANGE_VALUES as readonly string[]).includes(value);
}

function isAdminView(value: string): value is AdminView {
  return (ADMIN_VIEW_VALUES as readonly string[]).includes(value);
}

function isSubmissionRenderLimit(value: string): value is `${SubmissionRenderLimit}` {
  return SUBMISSION_RENDER_LIMIT_VALUES.some((limit) => `${limit}` === value);
}

type SubmissionRow = {
  id: string;
  created_at: string;
  updated_at: string;
  status: string;
  submitter_type: string;
  submitter_name: string;
  contact_info: string;
  request_details: string;
  suggested_business_name: string | null;
  suggested_category: string | null;
  city: string;
  source: string;
  consent_given: boolean;
  admin_notes: string | null;
  // Step 1.11: optional business details (nullable, business-only).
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

type BusinessCorrectionRow = {
  id: string;
  created_at: string;
  business_id: string | null;
  business_slug: string;
  mistake_type: string;
  details: string | null;
  contact_info: string | null;
  status: string;
  admin_notes: string | null;
  resolved_at: string | null;
};

type DemandSourceRow = Pick<
  SubmissionRow,
  | "status"
  | "created_at"
  | "request_details"
  | "suggested_business_name"
  | "suggested_category"
>;

type DemandGroup = {
  key: string;
  label: string;
  count: number;
  latestCreatedAt: string;
  category: string | null;
  statusCounts: Record<string, number>;
};

type LaunchEventRow = {
  id: string;
  created_at: string;
  event_name: string;
  business_id: string | null;
  business_slug: string | null;
  category: string | null;
  source: string | null;
  ref: string | null;
  metadata: Record<string, unknown> | null;
};

type SearchEventRow = {
  id: string;
  created_at: string;
  query: string | null;
  normalized_query: string | null;
  selected_category: string | null;
  result_count: number;
  has_results: boolean;
  source: string | null;
  ref: string | null;
  metadata: Record<string, unknown> | null;
};

type TopBusinessAction = {
  key: string;
  name: string;
  slug: string | null;
  category: string | null;
  views: number;
  actions: number;
  whatsapp: number;
  phone: number;
  navigation: number;
  shares: number;
};

type CategoryCoverage = {
  name: string;
  businessCount: number;
  demandCount: number;
  gap: "healthy" | "demand_gap" | "empty";
};

type BusinessHealthIssue = {
  label: string;
  count: number;
  businesses: BusinessRow[];
};

type FoundersStats = {
  publishedCount: number;
  remaining: number;
  list: BusinessRow[];
  draftCandidates: BusinessRow[];
};

type ResponseTimeStats = {
  sampleSize: number;
  medianHours: number | null;
  averageHours: number | null;
  pendingOver7Days: number;
  oldestPendingIso: string | null;
};

type WoWMetric = {
  label: string;
  current: number;
  previous: number;
  delta: number | null;
};

type SubmissionSourceBucket = {
  label: string;
  count: number;
};

type NeighborhoodCoverageRow = {
  label: string;
  count: number;
  isFallback: boolean;
};

type StaleReviewRow = {
  business: BusinessRow;
  daysSince: number | null;
};

type DashboardActionItem = {
  label: string;
  count: number;
  description: string;
  href: string;
  tone: "amber" | "indigo" | "teal" | "rose";
};

type SmartGrowthInsight = {
  title: string;
  evidence: string;
  recommendation: string;
  tone: "amber" | "indigo" | "teal" | "rose";
};

const SUBMITTER_TYPE_LABEL: Record<SubmitterType, string> = {
  resident: "תושב/ת",
  business: "בעל/ת עסק",
};

const STATUS_LABEL: Record<SubmissionStatus, string> = {
  pending: "ממתין",
  needs_info: "צריך השלמה",
  approved: "אושר",
  rejected: "נדחה",
};

const STATUS_BADGE: Record<SubmissionStatus, string> = {
  pending:
    "border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] text-[#FBBF24]",
  needs_info:
    "border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.12)] text-[#9AA9FF]",
  approved:
    "border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] text-[#2DD4BF]",
  rejected:
    "border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.12)] text-[#FCA5A5]",
};

const CORRECTION_STATUS_LABEL: Record<string, string> = {
  open: "צריך בדיקה",
  in_progress: "בטיפול",
  resolved: "טופל",
  rejected: "נדחה",
};

const CORRECTION_STATUS_BADGE: Record<string, string> = {
  open: "border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] text-[#FBBF24]",
  in_progress:
    "border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.12)] text-[#9AA9FF]",
  resolved:
    "border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] text-[#2DD4BF]",
  rejected:
    "border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.12)] text-[#FCA5A5]",
};

const CORRECTION_TYPE_LABEL: Record<string, string> = {
  phone: "טלפון לא נכון",
  whatsapp: "וואטסאפ לא נכון",
  address: "כתובת או אזור",
  hours: "שעות פעילות",
  closed_permanently: "העסק סגור לצמיתות",
  wrong_category: "קטגוריה לא נכונה",
  description: "תיאור לא מדויק",
  other: "אחר",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function getAnalyticsRangeStartIso(range: AnalyticsRangeValue): string | null {
  if (range === "all") {
    return null;
  }

  const days = range === "30d" ? 30 : 7;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function buildAdminHref({
  statusFilter,
  query,
  analyticsRange,
  view = DEFAULT_ADMIN_VIEW,
  submissionLimit = DEFAULT_SUBMISSION_RENDER_LIMIT,
  debugPerf = false,
}: {
  statusFilter: SubmissionFilterValue;
  query: string;
  analyticsRange: AnalyticsRangeValue;
  view?: AdminView;
  submissionLimit?: SubmissionRenderLimit;
  debugPerf?: boolean;
}): string {
  const params = new URLSearchParams();
  params.set("range", analyticsRange);
  if (debugPerf) {
    params.set("debug", "perf");
  }
  if (view !== DEFAULT_ADMIN_VIEW) {
    params.set("view", view);
  }
  if (submissionLimit !== DEFAULT_SUBMISSION_RENDER_LIMIT) {
    params.set("limit", `${submissionLimit}`);
  }
  if (statusFilter !== "all") {
    params.set("status", statusFilter);
  }
  if (query.length > 0) {
    params.set("q", query);
  }
  return `/admin/submissions?${params.toString()}`;
}

type AdminExportKind = "submissions" | "businesses" | "launch-events";

function buildAdminExportHref({
  kind,
  analyticsRange,
}: {
  kind: AdminExportKind;
  analyticsRange: AnalyticsRangeValue;
}): string {
  const params = new URLSearchParams();
  params.set("kind", kind);
  if (kind === "launch-events") {
    params.set("range", analyticsRange);
  }
  return `/admin/submissions/export?${params.toString()}`;
}

type PagedQuery<T> = {
  range(
    from: number,
    to: number
  ): PromiseLike<{
    data: T[] | null;
    error: { message: string } | null;
  }>;
};

async function fetchPagedRows<T>(
  buildQuery: () => PagedQuery<T>,
  maxRows = 20000
): Promise<T[]> {
  const pageSize = 1000;
  const rows: T[] = [];

  for (let from = 0; from < maxRows; from += pageSize) {
    const to = Math.min(from + pageSize - 1, maxRows - 1);
    const { data, error } = await buildQuery().range(from, to);
    if (error || !data || data.length === 0) {
      break;
    }

    rows.push(...data);
    if (data.length < pageSize) {
      break;
    }
  }

  return rows;
}

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const rawStatus =
    typeof params.status === "string" ? params.status.trim() : "all";
  const statusFilter: SubmissionFilterValue = isSubmissionFilterValue(rawStatus)
    ? rawStatus
    : "all";
  const queryParam =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const rawRange =
    typeof params.range === "string" ? params.range.trim() : DEFAULT_ANALYTICS_RANGE;
  const analyticsRange: AnalyticsRangeValue = isAnalyticsRangeValue(rawRange)
    ? rawRange
    : DEFAULT_ANALYTICS_RANGE;
  const rawView =
    typeof params.view === "string" ? params.view.trim() : DEFAULT_ADMIN_VIEW;
  const adminView: AdminView = isAdminView(rawView)
    ? rawView
    : DEFAULT_ADMIN_VIEW;
  const rawLimit =
    typeof params.limit === "string"
      ? params.limit.trim()
      : `${DEFAULT_SUBMISSION_RENDER_LIMIT}`;
  const submissionRenderLimit: SubmissionRenderLimit =
    isSubmissionRenderLimit(rawLimit)
      ? (Number(rawLimit) as SubmissionRenderLimit)
      : DEFAULT_SUBMISSION_RENDER_LIMIT;
  const debugPerf =
    typeof params.debug === "string" && params.debug.trim() === "perf";
  const perfTimings = debugPerf ? [] as AdminPerfTiming[] : null;
  const analyticsRangeStartIso = getAnalyticsRangeStartIso(analyticsRange);
  const { expectedToken, supabaseUrl, serviceRoleKey } = measurePerfSync(
    perfTimings,
    "token/config validation",
    () => ({
      expectedToken: process.env.ADMIN_PANEL_TOKEN?.trim() ?? "",
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
    })
  );
  const loadedAt = new Date().toISOString();
  const adminSessionToken =
    (await cookies()).get(ADMIN_SESSION_COOKIE_NAME)?.value.trim() ?? "";

  // טוקן חייב להיות מוגדר בסביבה ולהתאים בדיוק לערך שנשלח. אחרת — אין גישה,
  // לא טוענים נתונים, ולא חושפים אם הסיבה היא טוקן חסר/חסום או הגדרה חסרה.
  const hasAccess = isAdminSessionCookieValid(
    adminSessionToken,
    expectedToken
  );

  if (!hasAccess) {
    return (
      <Shell>
        <AccessDenied />
      </Shell>
    );
  }

  if (!supabaseUrl || !serviceRoleKey) {
    return (
      <Shell>
        <MissingConfig />
      </Shell>
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const shouldLoadExpandedAnalytics = adminView !== DEFAULT_ADMIN_VIEW;
  const shouldLoadReportSubmissions = adminView !== DEFAULT_ADMIN_VIEW;

  // Start independent admin reads eagerly so Supabase/network wait overlaps.
  // The diagnostics keep per-query labels for before/after comparison.
  const submissionStatusRowsPromise = measurePerfAsync(
    perfTimings,
    "submission status/count fetch",
    () =>
      supabase
        .from("business_submissions")
        .select("status,created_at,request_details,suggested_business_name,suggested_category")
        .limit(2000)
  );

  const businessRowsPromise = measurePerfAsync(
    perfTimings,
    "businesses fetch",
    () =>
      supabase
        .from("businesses")
        .select(ADMIN_BUSINESS_SELECT)
        .limit(2000)
  );

  const correctionRowsPromise = measurePerfAsync(
    perfTimings,
    "corrections fetch",
    () =>
      supabase
        .from("business_corrections")
        .select(
          "id,created_at,business_id,business_slug,mistake_type,details,contact_info,status,admin_notes,resolved_at"
        )
        .order("created_at", { ascending: false })
        .limit(200)
  );

  const analyticsRowsPromise = measurePerfAsync(
    perfTimings,
    "launch/search analytics fetch",
    () =>
      Promise.all([
        shouldLoadExpandedAnalytics
          ? fetchPagedRows<LaunchEventRow>(() => {
              let query = supabase
                .from("launch_events")
                .select(
                  "id,created_at,event_name,business_id,business_slug,category,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (analyticsRangeStartIso) {
                query = query.gte("created_at", analyticsRangeStartIso);
              }
              return query;
            })
          : (async () => {
              let query = supabase
                .from("launch_events")
                .select(
                  "id,created_at,event_name,business_id,business_slug,category,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (analyticsRangeStartIso) {
                query = query.gte("created_at", analyticsRangeStartIso);
              }
              const { data } = await query.limit(SMART_GROWTH_EVENT_LIMIT);
              return (data ?? []) as LaunchEventRow[];
            })(),
        shouldLoadExpandedAnalytics
          ? fetchPagedRows<SearchEventRow>(() => {
              let query = supabase
                .from("search_events")
                .select(
                  "id,created_at,query,normalized_query,selected_category,result_count,has_results,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (analyticsRangeStartIso) {
                query = query.gte("created_at", analyticsRangeStartIso);
              }
              return query;
            })
          : (async () => {
              let query = supabase
                .from("search_events")
                .select(
                  "id,created_at,query,normalized_query,selected_category,result_count,has_results,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (analyticsRangeStartIso) {
                query = query.gte("created_at", analyticsRangeStartIso);
              }
              const { data } = await query.limit(SMART_GROWTH_EVENT_LIMIT);
              return (data ?? []) as SearchEventRow[];
            })(),
      ])
  );

  const reportSubmissionsPromise = shouldLoadReportSubmissions
    ? measurePerfAsync(
      perfTimings,
      "report submissions fetch",
      () =>
        supabase
          .from("business_submissions")
          .select(
            "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
          )
          .order("created_at", { ascending: false })
          .limit(2000)
      )
    : Promise.resolve({ data: [] as SubmissionRow[] | null });

  // SQL filter is status-only. Free-text search is handled client-side
  // by LiveSubmissionsList so typing in the search box doesn't hit the
  // server on every keystroke. The default first render is intentionally
  // slim (50 cards), with an explicit admin query toggle for the larger
  // 200-card working set when needed.
  let submissionsQuery = supabase
    .from("business_submissions")
    .select(
      "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
    )
    .order("created_at", { ascending: false })
    .limit(submissionRenderLimit);
  if (statusFilter !== "all") {
    submissionsQuery = submissionsQuery.eq("status", statusFilter);
  }

  const mainSubmissionsPromise = measurePerfAsync(
    perfTimings,
    "main submissions fetch",
    () => submissionsQuery
  );

  const [
    { data: submissionStatusRows },
    { data: businessRows },
    { data: correctionRows, error: correctionRowsError },
    [launchEventRows, searchEventRows],
    latestSubmissionRows,
    { data, error },
  ] = await measurePerfAsync(perfTimings, "parallel dashboard fetch wait", () =>
    Promise.all([
      submissionStatusRowsPromise,
      businessRowsPromise,
      correctionRowsPromise,
      analyticsRowsPromise,
      reportSubmissionsPromise,
      mainSubmissionsPromise,
    ])
  );

  if (error) {
    return (
      <Shell>
        <FetchError />
      </Shell>
    );
  }

  const submissionTotals = countByStatus(
    (submissionStatusRows ?? []) as Array<{ status: string }>
  );
  const totalSubmissions = (submissionStatusRows ?? []).length;
  const demandGroups = buildDemandGroups(
    (submissionStatusRows ?? []) as DemandSourceRow[]
  );

  const allBusinesses = (businessRows ?? []) as BusinessRow[];
  const businessTotals = countByStatus(allBusinesses);
  const totalBusinesses = allBusinesses.length;
  const businessById = new Map(allBusinesses.map((business) => [business.id, business]));
  const businessBySlug = new Map(
    allBusinesses.map((business) => [business.slug, business])
  );

  const corrections = correctionRowsError
    ? []
    : ((correctionRows ?? []) as BusinessCorrectionRow[]);
  const openCorrectionCount = countOpenCorrections(corrections);

  const launchEvents = launchEventRows.filter(
    (event) => typeof event.event_name === "string"
  );
  const searchEvents = searchEventRows.filter(
    (event) =>
      typeof event.result_count === "number" &&
      (Boolean(event.query?.trim()) || Boolean(event.selected_category?.trim()))
  );
  const allSubmissions = (latestSubmissionRows.data ?? []) as SubmissionRow[];
  const submissions = (data ?? []) as SubmissionRow[];

  // ADMIN_BUSINESS_SELECT includes source_submission_id, so the per-card
  // submission business map can be derived from the already fetched businesses.
  const businessBySubmissionId = measurePerfSync(
    perfTimings,
    "business-by-submission fetch removed (derived from businesses fetch)",
    () =>
      new Map(
        allBusinesses
          .filter((row) => row.source_submission_id !== null)
          .map((row) => [row.source_submission_id as string, row])
      )
  );

  return (
    <Shell>
      <CountersStrip
        submissionTotals={submissionTotals}
        totalSubmissions={totalSubmissions}
        businessTotals={businessTotals}
        totalBusinesses={totalBusinesses}
      />

      {openCorrectionCount > 0 ? (
        <CorrectionsAttentionCard openCount={openCorrectionCount} />
      ) : null}

      <ControlCenter
        submissions={allSubmissions}
        businesses={allBusinesses}
        launchEvents={launchEvents}
        searchEvents={searchEvents}
        demandGroups={demandGroups}
        loadedAt={loadedAt}
        analyticsRange={analyticsRange}
        statusFilter={statusFilter}
        query={queryParam}
        openCorrectionCount={openCorrectionCount}
        pendingSubmissionCount={submissionTotals.pending ?? 0}
        view={adminView}
        submissionLimit={submissionRenderLimit}
        debugPerf={debugPerf}
        perfTimings={perfTimings}
      />

      <CorrectionsInbox
        corrections={corrections}
        businessById={businessById}
        businessBySlug={businessBySlug}
      />

      <DemandCounterSection groups={demandGroups} />

      <FilterStrip
        active={statusFilter}
        query={queryParam}
        analyticsRange={analyticsRange}
        view={adminView}
        submissionLimit={submissionRenderLimit}
        debugPerf={debugPerf}
      />

      <SubmissionsRenderLimitToggle
        statusFilter={statusFilter}
        query={queryParam}
        analyticsRange={analyticsRange}
        view={adminView}
        active={submissionRenderLimit}
        debugPerf={debugPerf}
      />

      {submissions.length === 0 ? (
        <EmptyState filter={statusFilter} />
      ) : (
        (() => {
          const liveItems: LiveSubmissionItem[] = submissions.map(
            (submission) => ({
              id: submission.id,
              searchKey: buildSubmissionSearchKey(submission),
              node: (
                <SubmissionCard
                  submission={submission}
                  businesses={allBusinesses}
                  business={
                    businessBySubmissionId.get(submission.id) ?? null
                  }
                />
              ),
            })
          );
          const clearHref = buildAdminHref({
            statusFilter,
            query: "",
            analyticsRange,
            view: adminView,
            submissionLimit: submissionRenderLimit,
            debugPerf,
          });
          return (
            <LiveSubmissionsList
              items={liveItems}
              initialQuery={queryParam}
              clearHref={clearHref}
              statusLabel={SUBMISSION_FILTER_LABEL[statusFilter]}
            />
          );
        })()
      )}
    </Shell>
  );
}

/**
 * Lowercased haystack the client live-filter searches against. Folds the
 * fields we want to search on into a single string so the per-keystroke
 * filter stays cheap (one substring check per row).
 */
function buildSubmissionSearchKey(submission: SubmissionRow): string {
  return [
    submission.submitter_name,
    submission.contact_info,
    submission.suggested_business_name,
    submission.suggested_category,
    submission.request_details,
    submission.neighborhood,
    submission.business_address,
    submission.public_phone,
    submission.public_whatsapp,
    submission.website_url,
    submission.social_url,
  ]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join(" ")
    .toLowerCase();
}

function countByStatus(rows: ReadonlyArray<{ status: string }>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
}

function ControlCenter({
  submissions,
  businesses,
  launchEvents,
  searchEvents,
  demandGroups,
  loadedAt,
  analyticsRange,
  statusFilter,
  query,
  openCorrectionCount,
  pendingSubmissionCount,
  view,
  submissionLimit,
  debugPerf,
  perfTimings,
}: {
  submissions: SubmissionRow[];
  businesses: BusinessRow[];
  launchEvents: LaunchEventRow[];
  searchEvents: SearchEventRow[];
  demandGroups: DemandGroup[];
  loadedAt: string;
  analyticsRange: AnalyticsRangeValue;
  statusFilter: SubmissionFilterValue;
  query: string;
  openCorrectionCount: number;
  pendingSubmissionCount: number;
  view: AdminView;
  submissionLimit: SubmissionRenderLimit;
  debugPerf: boolean;
  perfTimings: AdminPerfTiming[] | null;
}) {
  const {
    recentSubmissions,
    readyDrafts,
    incompleteDrafts,
    draftPreviewRows,
    eventTotals,
    cardViews,
    detailViews,
    totalViews,
    topBusinesses,
    topSearches,
    zeroResultSearches,
    smartGrowthInsights,
    categoryCoverage,
    healthIssues,
    attentionItems,
    actionItems,
    outreachTargets,
    weeklyReport,
    monthlyReport,
    foundersStats,
    responseTimeStats,
    wowMetrics,
    sourceBreakdown,
    neighborhoodCoverage,
    staleReviews,
    submissionsCsvHref,
    businessesCsvHref,
    launchEventsCsvHref,
  } = measurePerfSync(perfTimings, "derived dashboard calculations", () => {
    const recentSubmissions = submissions.slice(0, 5);
    const draftRows = businesses.filter((business) => business.status === "draft");
    const readyDrafts: BusinessRow[] = [];
    const incompleteDrafts: BusinessRow[] = [];
    for (const business of draftRows) {
      if (computeReadiness(business).ready) {
        readyDrafts.push(business);
      } else {
        incompleteDrafts.push(business);
      }
    }
    const hotDemandGroups = demandGroups.filter((group) => group.count >= 3);
    const draftPreviewRows = [
      ...readyDrafts.slice(0, 3).map((business) => ({ business, ready: true })),
      ...incompleteDrafts
        .slice(0, 3)
        .map((business) => ({ business, ready: false })),
    ].slice(0, 5);
    const eventTotals = countEvents(launchEvents);
    const cardViews = eventTotals.business_card_view ?? 0;
    const detailViews = eventTotals.business_detail_view ?? 0;
    const totalViews = cardViews + detailViews;
    const topBusinesses = buildTopBusinessActions(launchEvents, businesses);
    const topSearches = buildTopSearches(searchEvents);
    const zeroResultSearches = buildZeroResultSearches(searchEvents);
    const smartGrowthInsights = buildSmartGrowthInsights({
      businesses,
      launchEvents,
      searchEvents,
    });
    const categoryCoverage = buildCategoryCoverage(businesses, demandGroups);
    const healthIssues = buildBusinessHealthIssues(businesses);
    const attentionItems = buildAttentionItems({
      businesses,
      readyDrafts,
      pendingSubmissionCount,
      hotDemandGroups,
    });
    const actionItems = buildDashboardActionItems({
      analyticsRange,
      openCorrectionCount,
      pendingCount: pendingSubmissionCount,
      readyDraftCount: readyDrafts.length,
      hotDemandCount: hotDemandGroups.length,
      view,
      submissionLimit,
      debugPerf,
    });
    const outreachTargets = hotDemandGroups.slice(0, 6);
    const weeklyReport = buildWeeklyReport({
      submissions,
      businesses,
      launchEvents,
      searchEvents,
      demandGroups,
    });
    const monthlyReport = buildMonthlyReport({
      submissions,
      businesses,
      launchEvents,
      searchEvents,
      demandGroups,
    });
    const foundersStats = buildFoundersStats(businesses);
    const responseTimeStats = buildResponseTimeStats(submissions);
    const wowMetrics = buildWoWMetrics({
      submissions,
      launchEvents,
      searchEvents,
      businesses,
    });
    const sourceBreakdown = buildSubmissionSourceBreakdown(submissions);
    const neighborhoodCoverage = buildNeighborhoodCoverage(businesses);
    const staleReviews = buildStaleReviews(businesses);
    const submissionsCsvHref = buildAdminExportHref({
      kind: "submissions",
      analyticsRange,
    });
    const businessesCsvHref = buildAdminExportHref({
      kind: "businesses",
      analyticsRange,
    });
    const launchEventsCsvHref = buildAdminExportHref({
      kind: "launch-events",
      analyticsRange,
    });

    return {
      recentSubmissions,
      readyDrafts,
      incompleteDrafts,
      draftPreviewRows,
      eventTotals,
      cardViews,
      detailViews,
      totalViews,
      topBusinesses,
      topSearches,
      zeroResultSearches,
      smartGrowthInsights,
      categoryCoverage,
      healthIssues,
      attentionItems,
      actionItems,
      outreachTargets,
      weeklyReport,
      monthlyReport,
      foundersStats,
      responseTimeStats,
      wowMetrics,
      sourceBreakdown,
      neighborhoodCoverage,
      staleReviews,
      submissionsCsvHref,
      businessesCsvHref,
      launchEventsCsvHref,
    };
  });
  const diagnosticsTimings = perfTimings ?? [];

  return (
    <section aria-labelledby="control-center-title" className="mb-6 space-y-4">
      {debugPerf ? (
        <AdminPerfDiagnostics
          timings={diagnosticsTimings}
          view={view}
          analyticsRange={analyticsRange}
          submissionLimit={submissionLimit}
        />
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#4F6FE8]">מרכז שליטה</p>
          <h2 id="control-center-title" className="text-2xl font-semibold text-[#EEF0FF]">
            מה קרה, מה חסר, ולמי לפנות עכשיו
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AnalyticsRangeTabs
            active={analyticsRange}
            statusFilter={statusFilter}
            query={query}
            view={view}
            submissionLimit={submissionLimit}
            debugPerf={debugPerf}
          />
          <AdminAnalyticsRefresh loadedAt={loadedAt} />
        </div>
      </div>

      <AdminDashboardViewTabs
        active={view}
        statusFilter={statusFilter}
        query={query}
        analyticsRange={analyticsRange}
        submissionLimit={submissionLimit}
        debugPerf={debugPerf}
      />

      <section
        aria-labelledby="attention-title"
        className="overflow-hidden rounded-2xl border border-[rgba(251,191,36,0.35)] bg-[radial-gradient(circle_at_92%_18%,rgba(251,191,36,0.22),transparent_34%),linear-gradient(135deg,rgba(251,191,36,0.12),rgba(79,111,232,0.09))] p-4 shadow-[0_18px_50px_rgba(251,191,36,0.08)]"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#FBBF24]">שים לב</p>
            <h3 id="attention-title" className="text-lg font-semibold text-[#EEF0FF]">
              דברים חדשים שדורשים מבט
            </h3>
          </div>
          <span className="rounded-full border border-[rgba(251,191,36,0.45)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-xs font-bold text-[#FBBF24]">
            {attentionItems.filter((item) => item.count > 0).length} פעילים
          </span>
        </div>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {attentionItems.map((item) => (
            <article
              key={item.label}
              className={`rounded-xl border p-3 backdrop-blur ${
                item.count > 0
                  ? "border-[rgba(238,240,255,0.12)] bg-[rgba(13,14,26,0.58)]"
                  : "border-[rgba(99,108,200,0.12)] bg-[rgba(13,14,26,0.32)]"
              }`}
            >
              <p
                className={`text-2xl font-bold ${
                  item.count > 0 ? item.toneClass : "text-[#5B6080]"
                }`}
              >
                {item.count}
              </p>
              <h4 className="mt-1 text-sm font-semibold text-[#EEF0FF]">
                {item.label}
              </h4>
              <p className="mt-1 text-xs leading-6 text-[#C3C8E8]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <DashboardPanel title="מה לעשות עכשיו">
        <ActionPlanList items={actionItems} />
      </DashboardPanel>

      <DashboardPanel title="מה BY+ למד השבוע?">
        <SmartGrowthInsightsPanel insights={smartGrowthInsights} />
      </DashboardPanel>

      {view === "reports" ? (
        <div className="grid gap-4 xl:grid-cols-3">
        <DashboardPanel title="נבחרת המייסדים">
          <FoundersPanel stats={foundersStats} />
        </DashboardPanel>

        <DashboardPanel title="גיל פניות וזמן תגובה">
          <ResponseTimePanel stats={responseTimeStats} />
        </DashboardPanel>

        <DashboardPanel title="שבוע מול שבוע">
          <WoWPanel metrics={wowMetrics} />
        </DashboardPanel>
        </div>
      ) : null}

      {view === "reports" ? (
        <div className="grid gap-4 xl:grid-cols-3">
        <DashboardPanel title="פניות חדשות">
          {recentSubmissions.length > 0 ? (
            <ul className="space-y-2">
              {recentSubmissions.map((submission) => (
                <li
                  key={submission.id}
                  className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-words text-sm font-semibold text-[#EEF0FF]">
                      {submission.suggested_business_name?.trim() ||
                        submission.submitter_name}
                    </p>
                    <span className="shrink-0 text-xs text-[#5B6080]">
                      {STATUS_LABEL[submission.status as SubmissionStatus] ??
                        submission.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9DA3C8]">
                    {submission.suggested_category || "ללא קטגוריה"} ·{" "}
                    {formatDate(submission.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyDashboardText text="אין פניות להצגה כרגע." />
          )}
        </DashboardPanel>

        <DashboardPanel title="טיוטות: פרטים מלאים/חסרים">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <MetricTile label="פרטים מלאים" value={readyDrafts.length} tone="teal" />
            <MetricTile label="חסר מידע" value={incompleteDrafts.length} tone="amber" />
          </div>
          <ul className="mt-3 space-y-2">
            {draftPreviewRows.map(({ business, ready }) => (
              <li key={business.id} className="text-xs leading-6 text-[#9DA3C8]">
                <span className="font-semibold text-[#EEF0FF]">{business.name}</span>
                {" · "}
                {ready ? "פרטים מלאים" : "חסר מידע"}
              </li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel title="קליקים ושיתופים">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <MetricTile label="צפיות" value={totalViews} tone="indigo" />
            <MetricTile label="וואטסאפ" value={eventTotals.whatsapp_click ?? 0} tone="teal" />
            <MetricTile label="חיוג" value={eventTotals.phone_click ?? 0} tone="muted" />
            <MetricTile
              label="ניווט"
              value={(eventTotals.waze_click ?? 0) + (eventTotals.google_maps_click ?? 0)}
              tone="amber"
            />
            <MetricTile label="שיתופים" value={eventTotals.share_business_click ?? 0} tone="indigo" />
            <MetricTile label="לבעלי עסקים" value={eventTotals.send_to_business_owner_click ?? 0} tone="teal" />
          </div>
          <p className="mt-2 text-xs leading-6 text-[#9DA3C8]">
            {cardViews} צפיות כרטיס · {detailViews} צפיות עמוד עסק
          </p>
        </DashboardPanel>
        </div>
      ) : null}

      {view === "health" ? (
        <div className="grid gap-4 xl:grid-cols-3">
        <DashboardPanel title="עסקים מובילים לפי פעולה">
          {topBusinesses.length > 0 ? (
            <ol className="space-y-2">
              {topBusinesses.slice(0, 6).map((business, index) => {
                const ratioLabel = formatPercent(
                  business.actions,
                  business.views
                );
                const ratioTone =
                  business.views >= 5 && business.actions === 0
                    ? "text-[#FCA5A5]"
                    : "text-[#9DA3C8]";
                return (
                  <li
                    key={business.key}
                    className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] p-3 text-xs leading-6"
                  >
                    <p className="font-semibold text-[#EEF0FF]">
                      {index + 1}. {business.name}
                    </p>
                    <p className="text-[#9DA3C8]">
                      פעולות: {business.actions} · צפיות: {business.views} · שיתופים: {business.shares}
                    </p>
                    <p className={ratioTone}>יחס המרה: {ratioLabel}</p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <EmptyDashboardText text="אין עדיין מספיק אירועי שימוש." />
          )}
        </DashboardPanel>

        <DashboardPanel title="כיסוי קטגוריות">
          <ul className="space-y-2">
            {categoryCoverage.slice(0, 8).map((category) => (
              <li
                key={category.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[#EEF0FF]">{category.name}</span>
                <span className={category.gap === "demand_gap" ? "text-[#FBBF24]" : "text-[#9DA3C8]"}>
                  {category.businessCount} עסקים · {category.demandCount} ביקושים
                </span>
              </li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel title="בריאות SEO/תוכן">
          <ul className="space-y-2">
            {healthIssues.map((issue) => (
              <li
                key={issue.label}
                className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] p-3 text-xs leading-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#EEF0FF]">{issue.label}</span>
                  <span className={issue.count > 0 ? "text-[#FBBF24]" : "text-[#2DD4BF]"}>
                    {issue.count}
                  </span>
                </div>
                {issue.businesses.length > 0 ? (
                  <p className="mt-1 text-[#9DA3C8]">
                    {issue.businesses.slice(0, 3).map((business) => business.name).join(" · ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </DashboardPanel>
        </div>
      ) : null}

      {view === "health" ? (
        <div className="grid gap-4 xl:grid-cols-3">
        <DashboardPanel title="פילוח מקור פנייה">
          <SubmissionSourcesPanel buckets={sourceBreakdown} />
        </DashboardPanel>

        <DashboardPanel title="כיסוי לפי שכונה">
          <NeighborhoodCoveragePanel rows={neighborhoodCoverage} />
        </DashboardPanel>

        <DashboardPanel title="עסקים ללא סקירה (60 ימים+)">
          <StaleReviewsPanel rows={staleReviews} />
        </DashboardPanel>
        </div>
      ) : null}

      {view === "analytics" ? (
        <div className="grid gap-4 xl:grid-cols-3">
          <DashboardPanel title="מקורות הגעה">
            <TrafficSourcesList events={launchEvents} />
          </DashboardPanel>

          <DashboardPanel title="חיפושים באתר">
            <SearchIntelligenceList
              topSearches={topSearches}
              zeroResultSearches={zeroResultSearches}
            />
          </DashboardPanel>

          <DashboardPanel title="עסקים שכדאי לפנות אליהם עכשיו">
            {outreachTargets.length > 0 ? (
              <ul className="space-y-2">
                {outreachTargets.map((group) => (
                  <li
                    key={group.key}
                    className="rounded-xl border border-[rgba(251,191,36,0.22)] bg-[rgba(251,191,36,0.07)] p-3 text-xs leading-6"
                  >
                    <p className="font-semibold text-[#EEF0FF]">{group.label}</p>
                    <p className="text-[#FBBF24]">
                      {group.count} ביקושים{group.category ? ` · ${group.category}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyDashboardText text="אין כרגע ביקוש חוזר ברמת 3+." />
            )}
            <div className="mt-3 rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] p-3 text-xs leading-6 text-[#9DA3C8]">
              <p className="font-semibold text-[#EEF0FF]">P2 בהמשך</p>
              <p>QR להדפסה, דוחות אוטומטיים וערכות שיתוף מתקדמות יתווספו אחרי אישור שלב Business Toolkit.</p>
            </div>
          </DashboardPanel>
        </div>
      ) : null}

      {view === "reports" ? (
        <div className="grid gap-4 xl:grid-cols-3">
          <DashboardPanel title="דוח שבועי מהיר">
            <textarea
              readOnly
              value={weeklyReport}
              className="min-h-48 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-xs leading-6 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            />
          </DashboardPanel>

          <DashboardPanel title="דוח חודשי מהיר">
            <textarea
              readOnly
              value={monthlyReport}
              className="min-h-48 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-xs leading-6 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            />
          </DashboardPanel>
        </div>
      ) : null}

      {view === "reports" ? (
        <DashboardPanel title="ייצוא CSV (עד 500 שורות אחרונות)">
          <ExportCsvPanel
            submissionsHref={submissionsCsvHref}
            businessesHref={businessesCsvHref}
            launchEventsHref={launchEventsCsvHref}
            submissionsCount={submissions.length}
            businessesCount={businesses.length}
            launchEventsCount={launchEvents.length}
          />
        </DashboardPanel>
      ) : null}
    </section>
  );
}

function AdminPerfDiagnostics({
  timings,
  view,
  analyticsRange,
  submissionLimit,
}: {
  timings: ReadonlyArray<AdminPerfTiming>;
  view: AdminView;
  analyticsRange: AnalyticsRangeValue;
  submissionLimit: SubmissionRenderLimit;
}) {
  return (
    <section
      aria-label="Admin performance diagnostics"
      className="rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[rgba(45,212,191,0.08)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase text-[#2DD4BF]">
            Performance diagnostics
          </p>
          <h2 className="text-base font-semibold text-[#EEF0FF]">
            Server timing snapshot
          </h2>
        </div>
        <p className="text-xs leading-6 text-[#C3C8E8]">
          view {view} / range {analyticsRange} / limit {submissionLimit}
        </p>
      </div>
      <dl className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {timings.map((timing) => (
          <div
            key={timing.label}
            className="rounded-xl border border-[rgba(238,240,255,0.12)] bg-[#111220] px-3 py-2"
          >
            <dt className="text-xs leading-5 text-[#9DA3C8]">
              {timing.label}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#EEF0FF]">
              {timing.durationMs.toFixed(1)} ms
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function DashboardPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4">
      <h3 className="mb-3 text-sm font-semibold text-[#EEF0FF]">{title}</h3>
      {children}
    </section>
  );
}

function AnalyticsRangeTabs({
  active,
  statusFilter,
  query,
  view,
  submissionLimit,
  debugPerf,
}: {
  active: AnalyticsRangeValue;
  statusFilter: SubmissionFilterValue;
  query: string;
  view: AdminView;
  submissionLimit: SubmissionRenderLimit;
  debugPerf: boolean;
}) {
  const buildHref = (range: AnalyticsRangeValue): string =>
    buildAdminHref({
      statusFilter,
      query,
      analyticsRange: range,
      view,
      submissionLimit,
      debugPerf,
    });

  return (
    <nav
      aria-label="טווח מדדי שימוש"
      className="flex flex-wrap gap-1 rounded-full border border-[rgba(99,108,200,0.22)] bg-[#111220] p-1"
    >
      {ANALYTICS_RANGE_VALUES.map((range) => {
        const isActive = range === active;
        return (
          <a
            key={range}
            href={buildHref(range)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${
              isActive
                ? "bg-[#4F6FE8] text-white"
                : "text-[#9DA3C8] hover:bg-[rgba(99,108,200,0.16)] hover:text-[#EEF0FF]"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {ANALYTICS_RANGE_LABEL[range]}
          </a>
        );
      })}
    </nav>
  );
}

const ADMIN_VIEW_LABEL: Record<AdminView, string> = {
  overview: "סקירה",
  analytics: "אנליטיקה",
  reports: "דוחות",
  health: "בריאות",
};

function AdminDashboardViewTabs({
  active,
  statusFilter,
  query,
  analyticsRange,
  submissionLimit,
  debugPerf,
}: {
  active: AdminView;
  statusFilter: SubmissionFilterValue;
  query: string;
  analyticsRange: AnalyticsRangeValue;
  submissionLimit: SubmissionRenderLimit;
  debugPerf: boolean;
}) {
  return (
    <nav
      aria-label="תצוגת לוח ניהול"
      className="flex flex-wrap gap-2"
    >
      {ADMIN_VIEW_VALUES.map((view) => {
        const isActive = view === active;
        return (
          <a
            key={view}
            href={buildAdminHref({
              statusFilter,
              query,
              analyticsRange,
              view,
              submissionLimit,
              debugPerf,
            })}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${
              isActive
                ? "border-[#2DD4BF] bg-[rgba(45,212,191,0.12)] text-[#EEF0FF]"
                : "border-[rgba(99,108,200,0.25)] bg-[#161728] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {ADMIN_VIEW_LABEL[view]}
          </a>
        );
      })}
    </nav>
  );
}

function ActionPlanList({ items }: { items: ReadonlyArray<DashboardActionItem> }) {
  const toneClasses: Record<DashboardActionItem["tone"], string> = {
    amber: "border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] text-[#FBBF24]",
    indigo: "border-[rgba(79,111,232,0.28)] bg-[rgba(79,111,232,0.08)] text-[#9AA9FF]",
    teal: "border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)] text-[#2DD4BF]",
    rose: "border-[rgba(239,68,68,0.28)] bg-[rgba(239,68,68,0.08)] text-[#FCA5A5]",
  };

  return (
    <ol className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item, index) => (
        <li key={item.label}>
          <a
            href={item.href}
            className={`block h-full rounded-xl border p-3 transition hover:border-[rgba(238,240,255,0.22)] hover:bg-[#1C1E33] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${toneClasses[item.tone]}`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold text-[#9DA3C8]">
                {index + 1}
              </p>
              <p className="text-2xl font-bold">{item.count}</p>
            </div>
            <h4 className="mt-1 text-sm font-semibold text-[#EEF0FF]">
              {item.label}
            </h4>
            <p className="mt-1 text-xs leading-6 text-[#C3C8E8]">
              {item.description}
            </p>
          </a>
        </li>
      ))}
    </ol>
  );
}

function EmptyDashboardText({ text }: { text: string }) {
  return <p className="text-xs leading-6 text-[#9DA3C8]">{text}</p>;
}

function SmartGrowthInsightsPanel({
  insights,
}: {
  insights: ReadonlyArray<SmartGrowthInsight>;
}) {
  if (insights.length === 0) {
    return (
      <EmptyDashboardText text="עדיין אין מספיק נתוני שימוש מהשבוע האחרון כדי להציע כיווני צמיחה מבוססים." />
    );
  }

  const toneClasses: Record<SmartGrowthInsight["tone"], string> = {
    amber: "border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)]",
    indigo: "border-[rgba(79,111,232,0.28)] bg-[rgba(79,111,232,0.08)]",
    teal: "border-[rgba(45,212,191,0.28)] bg-[rgba(45,212,191,0.08)]",
    rose: "border-[rgba(239,68,68,0.28)] bg-[rgba(239,68,68,0.08)]",
  };

  return (
    <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
      {insights.map((insight) => (
        <article
          key={insight.title}
          className={`rounded-xl border p-3 text-xs leading-6 ${toneClasses[insight.tone]}`}
        >
          <h4 className="text-sm font-semibold text-[#EEF0FF]">
            {insight.title}
          </h4>
          <p className="mt-1 text-[#C3C8E8]">{insight.evidence}</p>
          <p className="mt-2 font-semibold text-[#EEF0FF]">
            {insight.recommendation}
          </p>
        </article>
      ))}
    </div>
  );
}

function MetricTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "amber" | "indigo" | "teal" | "muted";
}) {
  const toneClasses: Record<typeof tone, string> = {
    amber: "text-[#FBBF24]",
    indigo: "text-[#9AA9FF]",
    teal: "text-[#2DD4BF]",
    muted: "text-[#9DA3C8]",
  };
  return (
    <div className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] p-3">
      <p className={`text-lg font-bold ${toneClasses[tone]}`}>{value}</p>
      <p className="mt-1 leading-5 text-[#9DA3C8]">{label}</p>
    </div>
  );
}

function FoundersPanel({ stats }: { stats: FoundersStats }) {
  const percent = Math.min(
    100,
    Math.round((stats.publishedCount / FOUNDER_QUOTA) * 100)
  );
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <MetricTile
          label="פורסמו"
          value={stats.publishedCount}
          tone="amber"
        />
        <MetricTile label="נשארו" value={stats.remaining} tone="teal" />
      </div>
      <div className="space-y-1">
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0D0E1A]">
          <div
            className="h-full bg-gradient-to-l from-[#FBBF24] via-[#F97316] to-[#EC4899]"
            style={{ width: `${percent}%` }}
            aria-hidden="true"
          />
        </div>
        <p className="text-xs text-[#9DA3C8]">
          {stats.publishedCount} / {FOUNDER_QUOTA} ({percent}%)
        </p>
      </div>
      {stats.list.length > 0 ? (
        <ol className="space-y-1 text-xs leading-6">
          {stats.list.slice(0, 5).map((business) => (
            <li key={business.id} className="text-[#9DA3C8]">
              <span className="font-semibold text-[#EEF0FF]">
                {business.founder_position
                  ? `#${business.founder_position}`
                  : "—"}
              </span>{" "}
              · {business.name}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyDashboardText text="עדיין אין עסקי מייסדים שפורסמו." />
      )}
      {stats.draftCandidates.length > 0 ? (
        <p className="text-xs text-[#FBBF24]">
          {stats.draftCandidates.length} טיוטות עם סימון מייסד ממתינות לפרסום.
        </p>
      ) : null}
    </div>
  );
}

function ResponseTimePanel({ stats }: { stats: ResponseTimeStats }) {
  const oldestLabel = stats.oldestPendingIso
    ? formatDate(stats.oldestPendingIso)
    : "—";
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <MetricTile
          label="חציון לטיפול"
          value={stats.medianHours !== null ? Math.round(stats.medianHours) : 0}
          tone="indigo"
        />
        <MetricTile
          label='ממתינות 7 ימים+'
          value={stats.pendingOver7Days}
          tone={stats.pendingOver7Days > 0 ? "amber" : "muted"}
        />
      </div>
      <ul className="space-y-1 text-xs leading-6 text-[#9DA3C8]">
        <li>
          <span className="font-semibold text-[#EEF0FF]">חציון:</span>{" "}
          {formatHoursLabel(stats.medianHours)} ({stats.sampleSize} פניות
          מטופלות)
        </li>
        <li>
          <span className="font-semibold text-[#EEF0FF]">ממוצע:</span>{" "}
          {formatHoursLabel(stats.averageHours)}
        </li>
        <li>
          <span className="font-semibold text-[#EEF0FF]">ממתינה הכי ישנה:</span>{" "}
          {oldestLabel}
        </li>
      </ul>
    </div>
  );
}

function WoWPanel({ metrics }: { metrics: ReadonlyArray<WoWMetric> }) {
  if (metrics.length === 0) {
    return <EmptyDashboardText text="אין עדיין נתונים להשוואה." />;
  }
  return (
    <ul className="space-y-2 text-xs leading-6">
      {metrics.map((metric) => {
        const delta = formatDelta(metric.delta);
        return (
          <li
            key={metric.label}
            className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#EEF0FF]">
                {metric.label}
              </span>
              <span className={`font-bold ${delta.toneClass}`}>
                {delta.text}
              </span>
            </div>
            <p className="text-[#9DA3C8]">
              שבוע נוכחי: {metric.current} · קודם: {metric.previous}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function SubmissionSourcesPanel({
  buckets,
}: {
  buckets: ReadonlyArray<SubmissionSourceBucket>;
}) {
  if (buckets.length === 0) {
    return <EmptyDashboardText text="אין עדיין פניות במערכת." />;
  }
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  return (
    <ul className="space-y-2">
      {buckets.slice(0, 8).map((bucket) => (
        <li
          key={bucket.label}
          className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-xs"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-[#EEF0FF]">{bucket.label}</span>
            <span className="text-[#9DA3C8]">
              {bucket.count} ({formatPercent(bucket.count, total)})
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function NeighborhoodCoveragePanel({
  rows,
}: {
  rows: ReadonlyArray<NeighborhoodCoverageRow>;
}) {
  if (rows.length === 0) {
    return <EmptyDashboardText text="עדיין אין עסקים מפורסמים עם שכונה." />;
  }
  return (
    <ul className="space-y-2">
      {rows.slice(0, 10).map((row) => (
        <li
          key={row.label}
          className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs ${
            row.isFallback
              ? "border-[rgba(251,191,36,0.22)] bg-[rgba(251,191,36,0.07)]"
              : "border-[rgba(99,108,200,0.16)] bg-[#111220]"
          }`}
        >
          <span className="font-semibold text-[#EEF0FF]">{row.label}</span>
          <span className={row.isFallback ? "text-[#FBBF24]" : "text-[#9DA3C8]"}>
            {row.count}
          </span>
        </li>
      ))}
    </ul>
  );
}

function StaleReviewsPanel({
  rows,
}: {
  rows: ReadonlyArray<StaleReviewRow>;
}) {
  if (rows.length === 0) {
    return <EmptyDashboardText text="כל העסקים נסקרו לאחרונה." />;
  }
  return (
    <ul className="space-y-2">
      {rows.slice(0, 6).map((row) => (
        <li
          key={row.business.id}
          className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-xs leading-6"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-[#EEF0FF]">
              {row.business.name}
            </span>
            <span className="text-[#FBBF24]">
              {row.daysSince === null
                ? "לא נסקר מעולם"
                : `${row.daysSince} ימים`}
            </span>
          </div>
          <p className="text-[#9DA3C8]">{row.business.category}</p>
        </li>
      ))}
    </ul>
  );
}

function ExportCsvPanel({
  submissionsHref,
  businessesHref,
  launchEventsHref,
  submissionsCount,
  businessesCount,
  launchEventsCount,
}: {
  submissionsHref: string;
  businessesHref: string;
  launchEventsHref: string;
  submissionsCount: number;
  businessesCount: number;
  launchEventsCount: number;
}) {
  const dateSuffix = new Date().toISOString().slice(0, 10);
  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-4 py-2 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]";
  return (
    <div className="space-y-3">
      <p className="text-xs leading-6 text-[#9DA3C8]">
        הורדה מקומית של הנתונים. הקובץ נוצר בצד השרת ומכיל BOM ל-Excel. לייצוא
        מלא ללא הגבלת שורות, השתמשו ב-Supabase SQL Editor.
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href={submissionsHref}
          download={`by-plus-submissions-${dateSuffix}.csv`}
          className={buttonClass}
        >
          פניות ({Math.min(submissionsCount, CSV_ROW_LIMIT)})
        </a>
        <a
          href={businessesHref}
          download={`by-plus-businesses-${dateSuffix}.csv`}
          className={buttonClass}
        >
          עסקים ({Math.min(businessesCount, CSV_ROW_LIMIT)})
        </a>
        <a
          href={launchEventsHref}
          download={`by-plus-launch-events-${dateSuffix}.csv`}
          className={buttonClass}
        >
          אירועי השקה ({Math.min(launchEventsCount, CSV_ROW_LIMIT)})
        </a>
      </div>
    </div>
  );
}

function buildAttentionItems({
  businesses,
  readyDrafts,
  pendingSubmissionCount,
  hotDemandGroups,
}: {
  businesses: ReadonlyArray<BusinessRow>;
  readyDrafts: ReadonlyArray<BusinessRow>;
  pendingSubmissionCount: number;
  hotDemandGroups: ReadonlyArray<DemandGroup>;
}) {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const newPublishedBusinesses = businesses.filter(
    (business) =>
      business.status === "published" &&
      (isAfterTimestamp(business.published_at, since) ||
        isAfterTimestamp(business.updated_at, since))
  );
  return [
    {
      label: "עסקים חדשים/מעודכנים",
      count: newPublishedBusinesses.length,
      description: "כדאי לשתף, לבדוק נראות ולוודא שהכרטיס נראה חד.",
      toneClass: "text-[#2DD4BF]",
    },
    {
      label: "עסקים ממתינים",
      count: pendingSubmissionCount,
      description: "פניות במצב ממתין שדורשות סינון או חזרה לפונה.",
      toneClass: "text-[#9AA9FF]",
    },
    {
      label: "טיוטות עם פרטים מלאים",
      count: readyDrafts.length,
      description: "אין פרטים חסרים. ההחלטה אם לפרסם נשארת ידנית.",
      toneClass: "text-[#FBBF24]",
    },
    {
      label: "ביקושים חמים",
      count: hotDemandGroups.length,
      description: "קבוצות ביקוש עם 3+ פניות, מתאים לפנייה יזומה.",
      toneClass: "text-[#FCA5A5]",
    },
  ];
}

function buildDashboardActionItems({
  analyticsRange,
  openCorrectionCount,
  pendingCount,
  readyDraftCount,
  hotDemandCount,
  view,
  submissionLimit,
  debugPerf,
}: {
  analyticsRange: AnalyticsRangeValue;
  openCorrectionCount: number;
  pendingCount: number;
  readyDraftCount: number;
  hotDemandCount: number;
  view: AdminView;
  submissionLimit: SubmissionRenderLimit;
  debugPerf: boolean;
}): DashboardActionItem[] {
  return [
    {
      label: "תיקונים פתוחים",
      count: openCorrectionCount,
      description: "דיווחי טעות מהציבור. זה הדבר הראשון שמחליש אמון אם נשאר פתוח.",
      href: "#admin-corrections-inbox",
      tone: openCorrectionCount > 0 ? "rose" : "teal",
    },
    {
      label: "פניות ממתינות",
      count: pendingCount,
      description: "עסקים או תושבים שעדיין לא קיבלו החלטה. מתאים לסבב טיפול קצר.",
      href: buildAdminHref({
        statusFilter: "pending",
        query: "",
        analyticsRange,
        view,
        submissionLimit,
        debugPerf,
      }),
      tone: pendingCount > 0 ? "amber" : "teal",
    },
    {
      label: "טיוטות עם פרטים מלאים",
      count: readyDraftCount,
      description: "אין פרטים חסרים. זה לא אומר שהעסק מתאים לאתר, וההחלטה ידנית.",
      href: "#control-center-title",
      tone: readyDraftCount > 0 ? "indigo" : "teal",
    },
    {
      label: "ביקושים חמים",
      count: hotDemandCount,
      description: "בקשות חוזרות מאותו סוג. כאן נמצאות הזדמנויות גיוס העסק הבא.",
      href: "#repeat-demand-title",
      tone: hotDemandCount > 0 ? "amber" : "teal",
    },
  ];
}

function buildSmartGrowthInsights({
  businesses,
  launchEvents,
  searchEvents,
}: {
  businesses: ReadonlyArray<BusinessRow>;
  launchEvents: ReadonlyArray<LaunchEventRow>;
  searchEvents: ReadonlyArray<SearchEventRow>;
}): SmartGrowthInsight[] {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentLaunchEvents = launchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const recentSearchEvents = searchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const recentBusinessActions = buildTopBusinessActions(
    recentLaunchEvents,
    businesses
  );
  const knownBusinessNames = new Set(
    businesses
      .map((business) => normalizeSmartGrowthSearchLabel(business.name))
      .filter((name) => name.length > 0)
  );
  const recentTopSearches = buildTopSearches(recentSearchEvents).filter(
    (search) =>
      isMeaningfulSmartGrowthSearchLabel(search.label, knownBusinessNames)
  );
  const recentZeroResultSearches = buildZeroResultSearches(
    recentSearchEvents
  ).filter((search) =>
    isMeaningfulSmartGrowthSearchLabel(search.label, knownBusinessNames)
  );
  const insights: SmartGrowthInsight[] = [];

  const repeatedZeroSearch = recentZeroResultSearches.find(
    (search) => search.count >= 2
  );
  if (repeatedZeroSearch) {
    const repeatedZeroCategory = getSmartGrowthSearchCategoryLabel(
      repeatedZeroSearch.label
    );
    insights.push({
      title: "יש ביקוש שלא מקבל מענה",
      evidence: repeatedZeroCategory
        ? `קטגוריית ${repeatedZeroCategory} הופיעה ${repeatedZeroSearch.count} פעמים בלי תוצאות.`
        : `החיפוש "${repeatedZeroSearch.label}" חזר ${repeatedZeroSearch.count} פעמים בלי תוצאות${
            repeatedZeroSearch.category
              ? ` בקטגוריית ${repeatedZeroSearch.category}`
              : ""
          }.`,
      recommendation: "כדאי לגייס עוד בעלי מקצוע או כרטיסים רלוונטיים לנושא הזה.",
      tone: "amber",
    });
  }

  const repeatedSearch = recentTopSearches.find(
    (search) => search.count >= 3 && search.zeroCount < search.count
  );
  if (repeatedSearch) {
    const repeatedSearchCategory = getSmartGrowthSearchCategoryLabel(
      repeatedSearch.label
    );
    insights.push({
      title: "נושא אחד מושך תשומת לב",
      evidence: repeatedSearchCategory
        ? `קטגוריית ${repeatedSearchCategory} מושכת עניין השבוע (${repeatedSearch.count} חיפושים).`
        : `החיפוש "${repeatedSearch.label}" הופיע ${repeatedSearch.count} פעמים השבוע.`,
      recommendation:
        "כדאי לבדוק אם הכיסוי בתחום הזה מספיק, ואם לא לגייס עוד עסקים מתאימים.",
      tone: "indigo",
    });
  }

  const lowActionBusiness = [...recentBusinessActions]
    .filter((business) => business.views >= 5)
    .sort((a, b) => {
      const aRatio = a.views > 0 ? a.actions / a.views : 0;
      const bRatio = b.views > 0 ? b.actions / b.views : 0;
      return aRatio - bRatio || b.views - a.views;
    })
    .find(
      (business) =>
        business.views > 0 && business.actions / business.views <= 0.2
    );
  if (lowActionBusiness) {
    insights.push({
      title: "יש כרטיס שנראה, אבל פחות מפעיל",
      evidence: `${lowActionBusiness.name} קיבל ${lowActionBusiness.views} צפיות ורק ${lowActionBusiness.actions} פעולות (${formatPercent(
        lowActionBusiness.actions,
        lowActionBusiness.views
      )}).`,
      recommendation: "כדאי לשפר תיאור, CTA או וואטסאפ לפני שמגבירים הפצה.",
      tone: "rose",
    });
  }

  const highActionBusiness = [...recentBusinessActions]
    .filter((business) => business.views >= 3 && business.actions >= 2)
    .sort((a, b) => {
      const aRatio = a.views > 0 ? a.actions / a.views : 0;
      const bRatio = b.views > 0 ? b.actions / b.views : 0;
      return bRatio - aRatio || b.actions - a.actions;
    })
    .find(
      (business) =>
        business.views > 0 && business.actions / business.views >= 0.5
    );
  if (highActionBusiness) {
    insights.push({
      title: "יש עסק שכבר ממיר יפה",
      evidence: `${highActionBusiness.name} יצר ${highActionBusiness.actions} פעולות מתוך ${highActionBusiness.views} צפיות (${formatPercent(
        highActionBusiness.actions,
        highActionBusiness.views
      )}).`,
      recommendation: "כדאי לבקש מבעל העסק לשתף את הכרטיס לקהל שלו.",
      tone: "teal",
    });
  }

  const publishedBusinesses = businesses.filter(
    (business) => business.status === "published"
  );
  const missingWhatsappBusinesses = publishedBusinesses.filter(
    (business) => !business.public_whatsapp?.trim()
  );
  const missingStructuredHoursBusinesses = publishedBusinesses.filter(
    (business) =>
      business.availability_mode === "regular_hours" &&
      !hasAnyStructuredHours(business.opening_hours_structured)
  );
  const missingWhatsappCount = missingWhatsappBusinesses.length;
  const missingStructuredHoursCount =
    missingStructuredHoursBusinesses.length;
  if (missingWhatsappCount > 0 || missingStructuredHoursCount > 0) {
    const evidenceParts = [
      missingWhatsappCount > 0
        ? `${missingWhatsappCount} בלי וואטסאפ${formatSmartGrowthMissingExamples(
            missingWhatsappBusinesses
          )}`
        : null,
      missingStructuredHoursCount > 0
        ? `${missingStructuredHoursCount} בלי שעות מובנות${formatSmartGrowthMissingExamples(
            missingStructuredHoursBusinesses
          )}`
        : null,
    ].filter((part): part is string => part !== null);
    insights.push({
      title: "יש עדיין חיכוך בסיסי בכרטיסים",
      evidence: `מבין העסקים המפורסמים: ${evidenceParts.join(" · ")}.`,
      recommendation: "כדאי להשלים פרטי פעולה שימושיים כדי להגדיל סיכוי לפנייה.",
      tone: "amber",
    });
  }

  return insights.slice(0, 5);
}

const SMART_GROWTH_NOISE_LABELS = new Set(["test", "טסט", "בדיקה"]);

function isMeaningfulSmartGrowthSearchLabel(
  label: string,
  knownBusinessNames: ReadonlySet<string>
): boolean {
  const normalizedLabel = normalizeSmartGrowthSearchLabel(label);
  if (!normalizedLabel) {
    return false;
  }

  if (SMART_GROWTH_NOISE_LABELS.has(normalizedLabel)) {
    return false;
  }

  const compactLabel = normalizedLabel.replace(/\s+/g, "");
  if (new Set(compactLabel).size === 1 && compactLabel.length >= 2) {
    return false;
  }

  if (compactLabel.length < 3) {
    return knownBusinessNames.has(normalizedLabel);
  }

  return true;
}

function normalizeSmartGrowthSearchLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/^קטגוריה:\s*/u, "")
    .replace(/[.,;:!?'"׳״()[\]{}\-–—_/\\]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSmartGrowthSearchCategoryLabel(label: string): string | null {
  const normalizedLabel = normalizeSmartGrowthSearchLabel(label);
  return getCategoryByName(normalizedLabel)?.name ?? null;
}

function formatSmartGrowthMissingExamples(
  businesses: ReadonlyArray<BusinessRow>
): string {
  const names = businesses
    .map((business) => business.name.trim())
    .filter((name) => name.length > 0)
    .slice(0, 3);
  return names.length > 0 ? ` — למשל: ${names.join(", ")}` : "";
}

function countEvents(events: ReadonlyArray<LaunchEventRow>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const event of events) {
    counts[event.event_name] = (counts[event.event_name] ?? 0) + 1;
  }
  return counts;
}

function buildTopBusinessActions(
  events: ReadonlyArray<LaunchEventRow>,
  businesses: ReadonlyArray<BusinessRow>
): TopBusinessAction[] {
  const businessBySlug = new Map(businesses.map((business) => [business.slug, business]));
  const businessById = new Map(businesses.map((business) => [business.id, business]));
  const groups = new Map<string, TopBusinessAction>();

  for (const event of events) {
    const business =
      (event.business_id ? businessById.get(event.business_id) : undefined) ??
      (event.business_slug ? businessBySlug.get(event.business_slug) : undefined);
    const key = business?.slug ?? event.business_slug ?? event.business_id;
    if (!key) {
      continue;
    }
    const row =
      groups.get(key) ??
      {
        key,
        name: business?.name ?? event.business_slug ?? "עסק ללא שם",
        slug: business?.slug ?? event.business_slug,
        category: business?.category ?? event.category,
        views: 0,
        actions: 0,
        whatsapp: 0,
        phone: 0,
        navigation: 0,
        shares: 0,
      };

    if (event.event_name === "business_detail_view" || event.event_name === "business_card_view") {
      row.views += 1;
    }
    if (isActionEvent(event.event_name)) {
      row.actions += 1;
    }
    if (event.event_name === "whatsapp_click") {
      row.whatsapp += 1;
    }
    if (event.event_name === "phone_click") {
      row.phone += 1;
    }
    if (event.event_name === "waze_click" || event.event_name === "google_maps_click") {
      row.navigation += 1;
    }
    if (event.event_name === "share_business_click") {
      row.shares += 1;
    }
    groups.set(key, row);
  }

  return [...groups.values()]
    .filter((row) => row.actions > 0 || row.views > 0)
    .sort((a, b) => b.actions - a.actions || b.views - a.views);
}

function isActionEvent(eventName: string): boolean {
  return [
    "whatsapp_click",
    "phone_click",
    "waze_click",
    "google_maps_click",
    "website_click",
    "social_click",
    "share_business_click",
    "update_business_click",
    "report_mistake_click",
  ].includes(eventName);
}

function buildCategoryCoverage(
  businesses: ReadonlyArray<BusinessRow>,
  demandGroups: ReadonlyArray<DemandGroup>
): CategoryCoverage[] {
  const published = businesses.filter((business) => business.status === "published");
  const visibleCategories = getVisibleCategories(published);
  const businessCounts = new Map(
    visibleCategories.map((category) => [category.name, category.count])
  );
  const demandCounts = new Map<string, number>();
  for (const group of demandGroups) {
    if (!group.category) {
      continue;
    }
    const category = normalizeBusinessCategoryName(group.category);
    demandCounts.set(category, (demandCounts.get(category) ?? 0) + group.count);
  }

  return PUBLIC_CATEGORIES.map((category) => {
    const businessCount = businessCounts.get(category.name) ?? 0;
    const demandCount = demandCounts.get(category.name) ?? 0;
    const gap: CategoryCoverage["gap"] =
      businessCount === 0 && demandCount > 0
        ? "empty"
        : demandCount > businessCount * 2
          ? "demand_gap"
          : "healthy";
    return {
      name: category.name,
      businessCount,
      demandCount,
      gap,
    };
  }).sort((a, b) => b.demandCount - a.demandCount || a.businessCount - b.businessCount);
}

function buildBusinessHealthIssues(
  businesses: ReadonlyArray<BusinessRow>
): BusinessHealthIssue[] {
  const published = businesses.filter((business) => business.status === "published");
  const issues: BusinessHealthIssue[] = [
    {
      label: "בלי טלפון/וואטסאפ",
      businesses: published.filter(
        (business) =>
          !business.public_phone?.trim() && !business.public_whatsapp?.trim()
      ),
      count: 0,
    },
    {
      label: "תיאור קצר מדי",
      businesses: published.filter((business) => business.description.trim().length < 80),
      count: 0,
    },
    {
      label: "בלי שעות מובנות",
      businesses: published.filter(
        (business) =>
          business.availability_mode === "regular_hours" &&
          !hasAnyStructuredHours(business.opening_hours_structured)
      ),
      count: 0,
    },
    {
      label: "בלי כתובת/אזור",
      businesses: published.filter(
        (business) => computeCardCompleteness(business).location === "missing"
      ),
      count: 0,
    },
    {
      // verified_at is auto-stamped on draft creation, so every published
      // business has it — no signal there. Neighborhood, on the other hand,
      // is admin-editable and matters for local SEO, so surface that instead,
      // but only for businesses where a neighborhood is relevant.
      label: "בלי שכונה",
      businesses: published.filter(
        (business) =>
          computeCardCompleteness(business).neighborhood === "missing"
      ),
      count: 0,
    },
  ];

  return issues.map((issue) => ({
    ...issue,
    count: issue.businesses.length,
  }));
}

function buildFoundersStats(
  businesses: ReadonlyArray<BusinessRow>
): FoundersStats {
  const allFounders = businesses.filter(
    (business) =>
      business.is_founder_business || business.founder_position !== null
  );
  const publishedFounders = allFounders
    .filter((business) => business.status === "published")
    .sort((a, b) => {
      const ap = a.founder_position ?? Number.MAX_SAFE_INTEGER;
      const bp = b.founder_position ?? Number.MAX_SAFE_INTEGER;
      return ap - bp;
    });
  const draftCandidates = businesses.filter(
    (business) =>
      business.status === "draft" &&
      (business.is_founder_business || business.founder_position !== null)
  );
  return {
    publishedCount: publishedFounders.length,
    remaining: Math.max(0, FOUNDER_QUOTA - publishedFounders.length),
    list: publishedFounders,
    draftCandidates,
  };
}

function buildResponseTimeStats(
  submissions: ReadonlyArray<SubmissionRow>
): ResponseTimeStats {
  const settled = submissions.filter(
    (submission) =>
      submission.status === "approved" || submission.status === "rejected"
  );
  const hours: number[] = [];
  for (const submission of settled) {
    const created = new Date(submission.created_at).getTime();
    const updated = new Date(submission.updated_at).getTime();
    if (
      Number.isFinite(created) &&
      Number.isFinite(updated) &&
      updated > created
    ) {
      hours.push((updated - created) / (3600 * 1000));
    }
  }
  hours.sort((a, b) => a - b);
  const median =
    hours.length === 0
      ? null
      : hours[Math.floor(hours.length / 2)] ?? null;
  const average =
    hours.length === 0
      ? null
      : hours.reduce((sum, value) => sum + value, 0) / hours.length;

  const sevenDaysAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const pending = submissions.filter(
    (submission) => submission.status === "pending"
  );
  let oldestPendingIso: string | null = null;
  let oldestTs = Number.POSITIVE_INFINITY;
  let pendingOver7Days = 0;
  for (const submission of pending) {
    const t = new Date(submission.created_at).getTime();
    if (!Number.isFinite(t)) {
      continue;
    }
    if (t < sevenDaysAgo) {
      pendingOver7Days += 1;
    }
    if (t < oldestTs) {
      oldestTs = t;
      oldestPendingIso = submission.created_at;
    }
  }

  return {
    sampleSize: hours.length,
    medianHours: median,
    averageHours: average,
    pendingOver7Days,
    oldestPendingIso,
  };
}

function buildWoWMetrics({
  submissions,
  launchEvents,
  searchEvents,
  businesses,
}: {
  submissions: ReadonlyArray<SubmissionRow>;
  launchEvents: ReadonlyArray<LaunchEventRow>;
  searchEvents: ReadonlyArray<SearchEventRow>;
  businesses: ReadonlyArray<BusinessRow>;
}): WoWMetric[] {
  const now = Date.now();
  const week = 7 * 24 * 3600 * 1000;
  const currentStart = now - week;
  const previousStart = now - 2 * week;

  const inWindow = <T extends { created_at: string }>(
    list: ReadonlyArray<T>,
    start: number,
    end: number
  ) =>
    list.filter((row) => {
      const t = new Date(row.created_at).getTime();
      return Number.isFinite(t) && t >= start && t < end;
    });

  const currentSubs = inWindow(submissions, currentStart, now);
  const previousSubs = inWindow(submissions, previousStart, currentStart);
  const currentEvents = inWindow(launchEvents, currentStart, now);
  const previousEvents = inWindow(launchEvents, previousStart, currentStart);
  const currentSearches = inWindow(searchEvents, currentStart, now);
  const previousSearches = inWindow(searchEvents, previousStart, currentStart);

  const newPublishedInWindow = (start: number, end: number) =>
    businesses.filter((business) => {
      if (business.status !== "published") {
        return false;
      }
      const stamp = business.published_at ?? business.updated_at ?? null;
      if (!stamp) {
        return false;
      }
      const t = new Date(stamp).getTime();
      return Number.isFinite(t) && t >= start && t < end;
    }).length;

  const countViews = (events: ReadonlyArray<LaunchEventRow>) =>
    events.filter(
      (e) =>
        e.event_name === "business_detail_view" ||
        e.event_name === "business_card_view"
    ).length;

  const countActions = (events: ReadonlyArray<LaunchEventRow>) =>
    events.filter((e) => isActionEvent(e.event_name)).length;

  const make = (
    label: string,
    current: number,
    previous: number
  ): WoWMetric => ({
    label,
    current,
    previous,
    delta:
      previous === 0
        ? null
        : Math.round(((current - previous) / previous) * 100),
  });

  return [
    make("פניות חדשות", currentSubs.length, previousSubs.length),
    make(
      "עסקים שפורסמו",
      newPublishedInWindow(currentStart, now),
      newPublishedInWindow(previousStart, currentStart)
    ),
    make("צפיות כרטיס", countViews(currentEvents), countViews(previousEvents)),
    make("פעולות", countActions(currentEvents), countActions(previousEvents)),
    make(
      "חיפושים",
      currentSearches.length,
      previousSearches.length
    ),
  ];
}

function buildSubmissionSourceBreakdown(
  submissions: ReadonlyArray<SubmissionRow>
): SubmissionSourceBucket[] {
  const counts = new Map<string, number>();
  for (const submission of submissions) {
    const label = submission.source?.trim() || "לא ידוע";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function buildNeighborhoodCoverage(
  businesses: ReadonlyArray<BusinessRow>
): NeighborhoodCoverageRow[] {
  const published = businesses.filter(
    (business) => business.status === "published"
  );
  const counts = new Map<string, number>();
  let withoutNeighborhood = 0;
  for (const business of published) {
    const label = getMeaningfulNeighborhood(business.neighborhood);
    if (!label) {
      withoutNeighborhood += 1;
      continue;
    }
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const result: NeighborhoodCoverageRow[] = [...counts.entries()]
    .map(([label, count]) => ({ label, count, isFallback: false }))
    .sort((a, b) => b.count - a.count);
  if (withoutNeighborhood > 0) {
    result.push({
      label: "ללא שכונה / שירות עירוני",
      count: withoutNeighborhood,
      isFallback: true,
    });
  }
  return result;
}

function buildStaleReviews(
  businesses: ReadonlyArray<BusinessRow>
): StaleReviewRow[] {
  const sixtyDaysAgoMs = 60 * 24 * 3600 * 1000;
  const now = Date.now();
  const published = businesses.filter(
    (business) => business.status === "published"
  );
  const stale: StaleReviewRow[] = [];
  for (const business of published) {
    const lastReviewedTs = business.last_reviewed_at
      ? new Date(business.last_reviewed_at).getTime()
      : null;
    if (lastReviewedTs === null || !Number.isFinite(lastReviewedTs)) {
      stale.push({ business, daysSince: null });
      continue;
    }
    const ageMs = now - lastReviewedTs;
    if (ageMs >= sixtyDaysAgoMs) {
      stale.push({
        business,
        daysSince: Math.floor(ageMs / (24 * 3600 * 1000)),
      });
    }
  }
  stale.sort((a, b) => {
    const ad = a.daysSince ?? Number.MAX_SAFE_INTEGER;
    const bd = b.daysSince ?? Number.MAX_SAFE_INTEGER;
    return bd - ad;
  });
  return stale;
}

function buildMonthlyReport({
  submissions,
  businesses,
  launchEvents,
  searchEvents,
  demandGroups,
}: {
  submissions: ReadonlyArray<SubmissionRow>;
  businesses: ReadonlyArray<BusinessRow>;
  launchEvents: ReadonlyArray<LaunchEventRow>;
  searchEvents: ReadonlyArray<SearchEventRow>;
  demandGroups: ReadonlyArray<DemandGroup>;
}): string {
  const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recentSubmissions = submissions.filter((submission) =>
    isAfterTimestamp(submission.created_at, since)
  );
  const recentBusinesses = businesses.filter(
    (business) =>
      business.status === "published" &&
      (isAfterTimestamp(business.published_at, since) ||
        isAfterTimestamp(business.updated_at, since))
  );
  const recentEvents = launchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const recentSearches = searchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const eventTotals = countEvents(recentEvents);
  const topZeroSearches = buildZeroResultSearches(recentSearches).slice(0, 5);
  const hotDemand = demandGroups.slice(0, 5);

  return `דוח חודשי BY+ (30 ימים אחרונים)
פניות חדשות: ${recentSubmissions.length}
עסקים חדשים/מעודכנים: ${recentBusinesses.length}
צפיות בכרטיסים: ${(eventTotals.business_detail_view ?? 0) + (eventTotals.business_card_view ?? 0)}
קליקים לוואטסאפ: ${eventTotals.whatsapp_click ?? 0}
חיוגים: ${eventTotals.phone_click ?? 0}
ניווטים: ${(eventTotals.waze_click ?? 0) + (eventTotals.google_maps_click ?? 0)}
שיתופים: ${eventTotals.share_business_click ?? 0}
חיפושים: ${recentSearches.length}
חיפושים בלי תוצאות: ${recentSearches.filter((event) => !event.has_results).length}

חיפושים בלי תוצאות שכדאי לבדוק:
${topZeroSearches.length > 0 ? topZeroSearches.map((search) => `- ${search.label}: ${search.count}`).join("\n") : "- אין כרגע"}

ביקושים חוזרים בולטים:
${hotDemand.length > 0 ? hotDemand.map((group) => `- ${group.label}: ${group.count}`).join("\n") : "- אין כרגע"}`;
}

function formatDelta(delta: number | null): {
  text: string;
  toneClass: string;
} {
  if (delta === null) {
    return { text: "—", toneClass: "text-[#5B6080]" };
  }
  if (delta > 0) {
    return { text: `+${delta}%`, toneClass: "text-[#2DD4BF]" };
  }
  if (delta < 0) {
    return { text: `${delta}%`, toneClass: "text-[#FCA5A5]" };
  }
  return { text: "0%", toneClass: "text-[#9DA3C8]" };
}

function formatHoursLabel(hours: number | null): string {
  if (hours === null) {
    return "—";
  }
  if (hours < 1) {
    return `${Math.round(hours * 60)} ד׳`;
  }
  if (hours < 48) {
    return `${hours.toFixed(1)} ש׳`;
  }
  return `${(hours / 24).toFixed(1)} ימים`;
}

function formatPercent(numerator: number, denominator: number): string {
  if (denominator <= 0) {
    return "—";
  }
  return `${Math.round((numerator / denominator) * 100)}%`;
}

function TrafficSourcesList({ events }: { events: ReadonlyArray<LaunchEventRow> }) {
  const sources = countTrafficSources(events);
  if (sources.length === 0) {
    return <EmptyDashboardText text="אין עדיין אירועי מקור הגעה." />;
  }

  return (
    <div className="space-y-2">
      <p className="text-xs leading-6 text-[#9DA3C8]">
        מקורות הגעה מציגים מאיפה נכנסו לאתר, לא לחיצות על כפתורי שיתוף.
      </p>
      <ul className="space-y-2">
        {sources.slice(0, 8).map((source) => (
          <li
            key={source.label}
            className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-xs"
          >
            <span className="font-semibold text-[#EEF0FF]">{source.label}</span>
            <span className="text-[#9DA3C8]">{source.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SearchIntelligenceList({
  topSearches,
  zeroResultSearches,
}: {
  topSearches: Array<{ label: string; count: number; zeroCount: number }>;
  zeroResultSearches: Array<{
    label: string;
    count: number;
    category: string | null;
  }>;
}) {
  if (topSearches.length === 0 && zeroResultSearches.length === 0) {
    return (
      <EmptyDashboardText text="עדיין אין חיפושים שמורים. אחרי הרצת קובץ SQL 008 יתחילו להופיע כאן נתונים." />
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#9DA3C8]">חיפושים מובילים</p>
        {topSearches.length > 0 ? (
          <ul className="space-y-2">
            {topSearches.slice(0, 6).map((search) => (
              <li
                key={search.label}
                className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-xs leading-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="break-words font-semibold text-[#EEF0FF]">
                    {search.label}
                  </span>
                  <span className="shrink-0 text-[#9DA3C8]">{search.count}</span>
                </div>
                {search.zeroCount > 0 ? (
                  <p className="text-[#FBBF24]">{search.zeroCount} בלי תוצאות</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyDashboardText text="אין עדיין חיפושים מובילים." />
        )}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#FBBF24]">ביקושים חסרים במאגר</p>
        <p className="text-[11px] leading-5 text-[#9DA3C8]">
          מונחים שתושבים חיפשו ולא קיבלו תוצאה. מתאים לגיוס עסקים חדשים.
        </p>
        {zeroResultSearches.length > 0 ? (
          <ul className="space-y-2">
            {zeroResultSearches.slice(0, 5).map((search) => (
              <li
                key={search.label}
                className="rounded-xl border border-[rgba(251,191,36,0.22)] bg-[rgba(251,191,36,0.07)] px-3 py-2 text-xs leading-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="break-words font-semibold text-[#EEF0FF]">
                    {search.label}
                  </span>
                  <span className="shrink-0 text-[#FBBF24]">
                    {search.count}
                  </span>
                </div>
                {search.category ? (
                  <p className="text-[#9DA3C8]">קטגוריה: {search.category}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyDashboardText text="אין כרגע ביקושים חסרים במאגר." />
        )}
      </div>
    </div>
  );
}

function countTrafficSources(events: ReadonlyArray<LaunchEventRow>) {
  const counts = new Map<string, number>();
  for (const event of events) {
    const label = getTrafficSourceLabel(event);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function getTrafficSourceLabel(event: LaunchEventRow): string {
  const ref = event.ref?.trim();
  if (ref === "whatsapp_share") {
    return "שיתוף וואטסאפ";
  }
  if (ref === "business_owner_share") {
    return "שיתוף בעל עסק";
  }
  if (ref) {
    return `ref: ${ref}`;
  }
  return event.source?.trim() || "כניסה ישירה/לא מזוהה";
}

function buildTopSearches(events: ReadonlyArray<SearchEventRow>) {
  const groups = new Map<
    string,
    { label: string; count: number; zeroCount: number }
  >();

  for (const event of events) {
    const label = getSearchEventLabel(event);
    if (!label) {
      continue;
    }
    const key = label.toLowerCase();
    const current = groups.get(key) ?? {
      label,
      count: 0,
      zeroCount: 0,
    };
    current.count += 1;
    if (!event.has_results) {
      current.zeroCount += 1;
    }
    groups.set(key, current);
  }

  return [...groups.values()].sort((a, b) => b.count - a.count);
}

function buildZeroResultSearches(events: ReadonlyArray<SearchEventRow>) {
  const groups = new Map<
    string,
    { label: string; count: number; category: string | null; latest: string }
  >();

  for (const event of events) {
    if (event.has_results) {
      continue;
    }
    const label = getSearchEventLabel(event);
    if (!label) {
      continue;
    }
    const category = event.selected_category?.trim() || null;
    const key = `${label.toLowerCase()}|${category ?? ""}`;
    const current = groups.get(key) ?? {
      label,
      count: 0,
      category,
      latest: event.created_at,
    };
    current.count += 1;
    if (new Date(event.created_at).getTime() > new Date(current.latest).getTime()) {
      current.latest = event.created_at;
    }
    groups.set(key, current);
  }

  return [...groups.values()].sort((a, b) => {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return new Date(b.latest).getTime() - new Date(a.latest).getTime();
  });
}

function getSearchEventLabel(event: SearchEventRow): string {
  const query = event.query?.trim();
  if (query) {
    return query;
  }
  const category = event.selected_category?.trim();
  return category ? `קטגוריה: ${category}` : "";
}

function buildWeeklyReport({
  submissions,
  businesses,
  launchEvents,
  searchEvents,
  demandGroups,
}: {
  submissions: ReadonlyArray<SubmissionRow>;
  businesses: ReadonlyArray<BusinessRow>;
  launchEvents: ReadonlyArray<LaunchEventRow>;
  searchEvents: ReadonlyArray<SearchEventRow>;
  demandGroups: ReadonlyArray<DemandGroup>;
}): string {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentSubmissions = submissions.filter((submission) =>
    isAfterTimestamp(submission.created_at, since)
  );
  const recentBusinesses = businesses.filter(
    (business) =>
      business.status === "published" &&
      (isAfterTimestamp(business.published_at, since) ||
        isAfterTimestamp(business.updated_at, since))
  );
  const recentEvents = launchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const recentSearches = searchEvents.filter((event) =>
    isAfterTimestamp(event.created_at, since)
  );
  const eventTotals = countEvents(recentEvents);
  const topZeroSearches = buildZeroResultSearches(recentSearches).slice(0, 3);
  const hotDemand = demandGroups.slice(0, 3);
  const searchSummary = `חיפושים באתר: ${recentSearches.length}
חיפושים בלי תוצאות: ${recentSearches.filter((event) => !event.has_results).length}

חיפושים בלי תוצאות שכדאי לבדוק:
${topZeroSearches.length > 0 ? topZeroSearches.map((search) => `- ${search.label}: ${search.count}`).join("\n") : "- אין כרגע"}`;

  return `${searchSummary}

דוח שבועי BY+
פניות חדשות: ${recentSubmissions.length}
עסקים חדשים/מעודכנים: ${recentBusinesses.length}
צפיות בכרטיסים: ${(eventTotals.business_detail_view ?? 0) + (eventTotals.business_card_view ?? 0)}
קליקים לוואטסאפ: ${eventTotals.whatsapp_click ?? 0}
חיוגים: ${eventTotals.phone_click ?? 0}
ניווטים: ${(eventTotals.waze_click ?? 0) + (eventTotals.google_maps_click ?? 0)}
שיתופים: ${eventTotals.share_business_click ?? 0}

ביקושים חוזרים בולטים:
${hotDemand.length > 0 ? hotDemand.map((group) => `- ${group.label}: ${group.count}`).join("\n") : "- אין כרגע"}

פעולה מומלצת:
לעבור על טיוטות עם פרטים מלאים, ואז לפנות לעסקים עם 3+ ביקושים חוזרים.`;
}

function isAfterTimestamp(iso: string | null | undefined, timestamp: number): boolean {
  if (!iso) {
    return false;
  }
  const value = new Date(iso).getTime();
  return Number.isFinite(value) && value >= timestamp;
}

function buildDemandGroups(rows: ReadonlyArray<DemandSourceRow>): DemandGroup[] {
  const groups = new Map<string, DemandGroup>();

  for (const row of rows) {
    const businessName = row.suggested_business_name?.trim() ?? "";
    const requestDetails = row.request_details?.trim() ?? "";
    const label = businessName || requestDetails;
    const normalizedLabel = normalizeDemandText(label);
    if (!normalizedLabel) {
      continue;
    }

    const category = row.suggested_category?.trim() || null;
    const key = `${normalizedLabel}|${normalizeDemandText(category ?? "")}`;
    const existing = groups.get(key);
    if (!existing) {
      groups.set(key, {
        key,
        label,
        count: 1,
        latestCreatedAt: row.created_at,
        category,
        statusCounts: { [row.status]: 1 },
      });
      continue;
    }

    existing.count += 1;
    existing.statusCounts[row.status] = (existing.statusCounts[row.status] ?? 0) + 1;
    if (new Date(row.created_at).getTime() > new Date(existing.latestCreatedAt).getTime()) {
      existing.latestCreatedAt = row.created_at;
    }
    if (!existing.category && category) {
      existing.category = category;
    }
  }

  return [...groups.values()]
    .filter((group) => group.count >= 2)
    .sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return (
        new Date(b.latestCreatedAt).getTime() -
        new Date(a.latestCreatedAt).getTime()
      );
    })
    .slice(0, 12);
}

function normalizeDemandText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?'"׳״()[\]{}\-–—_/\\]+/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 160);
}

function DemandCounterSection({ groups }: { groups: DemandGroup[] }) {
  if (groups.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="repeat-demand-title"
      className="mb-6 rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h2 id="repeat-demand-title" className="text-sm font-semibold text-[#EEF0FF]">
            ביקושים חוזרים
          </h2>
          <p className="text-xs leading-6 text-[#9DA3C8]">
            קבוצות מתוך פניות קיימות בלבד, לפי שם עסק מוצע או תוכן הבקשה.
          </p>
        </div>
        <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
          {groups.length} קבוצות
        </span>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {groups.map((group) => (
          <article
            key={group.key}
            className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <h3 className="break-words text-sm font-semibold text-[#EEF0FF]">
                  {group.label}
                </h3>
                <p className="text-xs text-[#5B6080]">
                  עדכון אחרון: {formatDate(group.latestCreatedAt)}
                  {group.category ? ` · ${group.category}` : ""}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-2.5 py-1 text-xs font-bold text-[#2DD4BF]">
                {group.count}
              </span>
            </div>
            <p className="mt-2 text-xs leading-6 text-[#9DA3C8]">
              סטטוסים: {formatStatusMix(group.statusCounts)}
            </p>
            {group.count >= 3 ? (
              <details className="mt-3 rounded-xl border border-[rgba(251,191,36,0.24)] bg-[rgba(251,191,36,0.07)]">
                <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-xs font-semibold text-[#FBBF24] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
                  הודעת פנייה מוכנה
                </summary>
                <div className="border-t border-[rgba(251,191,36,0.16)] p-3">
                  <textarea
                    readOnly
                    value={buildDemandOutreachCopy(group)}
                    className="min-h-32 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-xs leading-6 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                </div>
              </details>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function formatStatusMix(statusCounts: Record<string, number>): string {
  return Object.entries(statusCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([status, count]) => {
      const label = STATUS_LABEL[status as SubmissionStatus] ?? status;
      return `${label} ${count}`;
    })
    .join(" · ");
}

function buildDemandOutreachCopy(group: DemandGroup): string {
  const categoryLine = group.category ? `\nבקטגוריה: ${group.category}` : "";
  const countLine =
    group.count > 0
      ? `${group.label} — ${group.count} תושבים בבאר יעקב כבר חיפשו אתכם ב־BY+.`
      : `${group.label} — כמה תושבים בבאר יעקב כבר חיפשו אתכם ב־BY+.`;

  return `${countLine}${categoryLine}
רוצים להופיע במאגר המקומי?
השאירו פרטים כאן:
https://beeryaakovplus.co.il`;
}

function CountersStrip({
  submissionTotals,
  totalSubmissions,
  businessTotals,
  totalBusinesses,
}: {
  submissionTotals: Record<string, number>;
  totalSubmissions: number;
  businessTotals: Record<string, number>;
  totalBusinesses: number;
}) {
  return (
    <section
      aria-label="סיכום נתונים"
      className="mb-6 grid gap-4 lg:grid-cols-2"
    >
      <div className="space-y-2 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#EEF0FF]">פניות הצטרפות</h2>
          <span className="text-xs text-[#5B6080]">סה״כ {totalSubmissions}</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <CounterPill
            label="ממתינות"
            count={submissionTotals.pending ?? 0}
            tone="amber"
          />
          <CounterPill
            label="צריכות השלמה"
            count={submissionTotals.needs_info ?? 0}
            tone="indigo"
          />
          <CounterPill
            label="אושרו"
            count={submissionTotals.approved ?? 0}
            tone="teal"
          />
          <CounterPill
            label="נדחו"
            count={submissionTotals.rejected ?? 0}
            tone="rose"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#EEF0FF]">עסקים בנבחרת</h2>
          <span className="text-xs text-[#5B6080]">סה״כ {totalBusinesses}</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <CounterPill
            label="טיוטות"
            count={businessTotals.draft ?? 0}
            tone="indigo"
          />
          <CounterPill
            label="פורסמו"
            count={businessTotals.published ?? 0}
            tone="teal"
          />
          <CounterPill
            label="בארכיון"
            count={businessTotals.archived ?? 0}
            tone="muted"
          />
        </div>
      </div>
    </section>
  );
}

function CounterPill({
  label,
  count,
  tone,
}: {
  label: string;
  count: number;
  tone: "amber" | "indigo" | "teal" | "rose" | "muted";
}) {
  const toneClasses: Record<typeof tone, string> = {
    amber:
      "border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.1)] text-[#FBBF24]",
    indigo:
      "border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.1)] text-[#9AA9FF]",
    teal:
      "border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.1)] text-[#2DD4BF]",
    rose:
      "border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.1)] text-[#FCA5A5]",
    muted:
      "border-[rgba(99,108,200,0.3)] bg-[rgba(99,108,200,0.08)] text-[#9DA3C8]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${toneClasses[tone]}`}
    >
      <span className="font-bold">{count}</span>
      <span>{label}</span>
    </span>
  );
}

function FilterStrip({
  active,
  query,
  analyticsRange,
  view,
  submissionLimit,
  debugPerf,
}: {
  active: SubmissionFilterValue;
  query: string;
  analyticsRange: AnalyticsRangeValue;
  view: AdminView;
  submissionLimit: SubmissionRenderLimit;
  debugPerf: boolean;
}) {
  // Status pills only. The free-text search input lives inside
  // LiveSubmissionsList so it can filter live without round-tripping
  // through Next's router. We carry the current `q` in the status hrefs
  // so switching status preserves the user's typed query.
  const buildHref = (value: SubmissionFilterValue): string => {
    return buildAdminHref({
      statusFilter: value,
      query,
      analyticsRange,
      view,
      submissionLimit,
      debugPerf,
    });
  };

  return (
    <nav
      aria-label="סינון לפי סטטוס פנייה"
      className="mb-4 flex flex-wrap gap-2"
    >
      {SUBMISSION_FILTER_VALUES.map((value) => {
        const isActive = active === value;
        return (
          <a
            key={value}
            href={buildHref(value)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] ${
              isActive
                ? "border-[#4F6FE8] bg-[rgba(79,111,232,0.15)] text-[#EEF0FF]"
                : "border-[rgba(99,108,200,0.25)] bg-[#161728] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {SUBMISSION_FILTER_LABEL[value]}
          </a>
        );
      })}
    </nav>
  );
}

function SubmissionsRenderLimitToggle({
  statusFilter,
  query,
  analyticsRange,
  view,
  active,
  debugPerf,
}: {
  statusFilter: SubmissionFilterValue;
  query: string;
  analyticsRange: AnalyticsRangeValue;
  view: AdminView;
  active: SubmissionRenderLimit;
  debugPerf: boolean;
}) {
  return (
    <nav
      aria-label="כמות פניות בתצוגה"
      className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#9DA3C8]"
    >
      <span className="font-semibold text-[#EEF0FF]">כרטיסים בטעינה:</span>
      {SUBMISSION_RENDER_LIMIT_VALUES.map((limit) => {
        const isActive = limit === active;
        return (
          <a
            key={limit}
            href={buildAdminHref({
              statusFilter,
              query,
              analyticsRange,
              view,
              submissionLimit: limit,
              debugPerf,
            })}
            className={`rounded-full border px-3 py-1.5 font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${
              isActive
                ? "border-[#4F6FE8] bg-[rgba(79,111,232,0.15)] text-[#EEF0FF]"
                : "border-[rgba(99,108,200,0.25)] bg-[#161728] text-[#9DA3C8] hover:border-[rgba(99,108,200,0.5)] hover:text-[#EEF0FF]"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {limit}
          </a>
        );
      })}
    </nav>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]"
    >
      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8"
      >
        <header className="mb-8 space-y-2">
          <p className="text-sm font-semibold text-[#4F6FE8]">ניהול</p>
          <h1 className="text-3xl font-semibold leading-tight">פניות הצטרפות</h1>
          <p className="text-base leading-7 text-[#9DA3C8]">
            כאן יוצגו עסקים ותושבים שהשאירו פרטים דרך האתר.
          </p>
        </header>
        {children}
      </main>
    </div>
  );
}

function AccessDenied() {
  return (
    <div className="rounded-2xl border border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.08)] px-5 py-12 text-center">
      <p className="text-2xl font-semibold text-[#FCA5A5]">אין גישה</p>
    </div>
  );
}

function MissingConfig() {
  return (
    <div className="rounded-2xl border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)] px-5 py-10 text-center text-[#FBBF24]">
      <p className="text-base leading-7">
        חסר חיבור מאובטח לניהול הפניות. בדקו משתני סביבה.
      </p>
    </div>
  );
}

function FetchError() {
  return (
    <div className="rounded-2xl border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)] px-5 py-10 text-center text-[#FBBF24]">
      <p className="text-base leading-7">
        שגיאה בטעינת הפניות. בדקו את החיבור למסד הנתונים.
      </p>
    </div>
  );
}

function EmptyState({ filter }: { filter: SubmissionFilterValue }) {
  const message =
    filter === "all"
      ? "עדיין אין פניות להצגה."
      : `אין פניות במצב "${SUBMISSION_FILTER_LABEL[filter]}".`;
  return (
    <div className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-12 text-center">
      <p className="text-base leading-7 text-[#9DA3C8]">{message}</p>
    </div>
  );
}

function isOpenCorrectionReport(correction: BusinessCorrectionRow): boolean {
  return correction.status !== "resolved" && correction.status !== "rejected";
}

function countOpenCorrections(
  corrections: ReadonlyArray<BusinessCorrectionRow>
): number {
  return corrections.filter(isOpenCorrectionReport).length;
}

function CorrectionsAttentionCard({ openCount }: { openCount: number }) {
  return (
    <section className="rounded-2xl border border-[rgba(251,191,36,0.5)] bg-[rgba(251,191,36,0.1)] p-4 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#FBBF24]">
            יש דיווחי תיקון שמחכים לבדיקה
          </p>
          <p className="text-xs leading-6 text-[#EEF0FF]">
            דיווחים לא משנים כרטיסים אוטומטית — יש לבדוק ידנית לפני עדכון עסק.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[rgba(251,191,36,0.45)] bg-[rgba(251,191,36,0.14)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
            {openCount} פתוחים
          </span>
          <a
            href="#admin-corrections-inbox"
            className="rounded-xl border border-[rgba(251,191,36,0.55)] bg-[#FBBF24] px-4 py-2 text-sm font-semibold text-[#0D0E1A] transition hover:bg-[#FCD34D] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            מעבר לתיקוני כרטיסים
          </a>
        </div>
      </div>
    </section>
  );
}

function CorrectionsInbox({
  corrections,
  businessById,
  businessBySlug,
}: {
  corrections: ReadonlyArray<BusinessCorrectionRow>;
  businessById: ReadonlyMap<string, BusinessRow>;
  businessBySlug: ReadonlyMap<string, BusinessRow>;
}) {
  const openCount = countOpenCorrections(corrections);
  const needsReviewCount = corrections.filter(
    (correction) => correction.status === "open"
  ).length;
  const resolvedCount = corrections.filter(
    (correction) => correction.status === "resolved"
  ).length;
  const hasOpenReports = openCount > 0;

  return (
    <section
      id="admin-corrections-inbox"
      aria-labelledby="corrections-inbox-title"
      className={`scroll-mt-6 space-y-4 rounded-2xl border p-4 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-5 ${
        hasOpenReports
          ? "border-[rgba(251,191,36,0.45)] bg-[rgba(251,191,36,0.08)]"
          : "border-[rgba(99,108,200,0.18)] bg-[#161728]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#4F6FE8]">תיקוני כרטיסים</p>
          <h2
            id="corrections-inbox-title"
            className="text-xl font-semibold leading-8 text-[#EEF0FF]"
          >
            דיווחים מהציבור לבדיקה ידנית
          </h2>
          {hasOpenReports ? (
            <span className="inline-flex rounded-full border border-[rgba(251,191,36,0.45)] bg-[rgba(251,191,36,0.14)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              {openCount} פתוחים
            </span>
          ) : null}
          <p className="max-w-2xl text-sm leading-7 text-[#9DA3C8]">
            דיווחים לא משנים כרטיסים אוטומטית. יש לבדוק ידנית לפני עדכון עסק.
          </p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <CorrectionMetric label="פתוחים" value={openCount} />
        <CorrectionMetric label="צריכים בדיקה" value={needsReviewCount} />
        <CorrectionMetric label="טופלו" value={resolvedCount} />
      </div>

      {corrections.length === 0 ? (
        <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-4 py-5 text-center text-sm leading-7 text-[#9DA3C8]">
          אין כרגע דיווחים פתוחים. כשמישהו ידווח על טעות בכרטיס, זה יופיע כאן לבדיקה ידנית.
        </p>
      ) : (
        <div className="space-y-3">
          {corrections.map((correction) => {
            const business =
              (correction.business_id
                ? businessById.get(correction.business_id)
                : null) ?? businessBySlug.get(correction.business_slug);
            return (
              <CorrectionCard
                key={correction.id}
                correction={correction}
                business={business ?? null}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

function CorrectionMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2">
      <p className="text-[11px] font-semibold text-[#5B6080]">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#EEF0FF]">{value}</p>
    </div>
  );
}

function CorrectionCard({
  correction,
  business,
}: {
  correction: BusinessCorrectionRow;
  business: BusinessRow | null;
}) {
  const businessSlug = business?.slug ?? correction.business_slug;
  const businessName = business?.name ?? correction.business_slug;
  const publicBusinessPath = buildBusinessPath(businessSlug);
  const adminSearchParams = new URLSearchParams({ q: businessSlug });
  const adminBusinessHref = `/admin/submissions?${adminSearchParams.toString()}`;
  const statusLabel =
    CORRECTION_STATUS_LABEL[correction.status] ?? correction.status;
  const statusBadge =
    CORRECTION_STATUS_BADGE[correction.status] ?? CORRECTION_STATUS_BADGE.open;
  const typeLabel =
    CORRECTION_TYPE_LABEL[correction.mistake_type] ?? correction.mistake_type;

  return (
    <article className="space-y-3 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge}`}>
              {statusLabel}
            </span>
            <span className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-1 text-xs font-medium text-[#9DA3C8]">
              {typeLabel}
            </span>
          </div>
          <h3 className="break-words text-lg font-semibold leading-7 text-[#EEF0FF]">
            {businessName}
          </h3>
          <p className="break-all text-xs text-[#5B6080]">
            slug: {businessSlug} · נשלח: {formatDate(correction.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <a
            href={publicBusinessPath}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.08)] px-3 py-2 text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            כרטיס ציבורי
          </a>
          <a
            href={adminBusinessHref}
            className="rounded-xl border border-[rgba(99,108,200,0.35)] bg-[#1C1E33] px-3 py-2 text-[#9AA9FF] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            חיפוש באדמין
          </a>
        </div>
      </header>

      <dl className="space-y-2 text-sm leading-7">
        <Field label="פרטי הדיווח" value={correction.details} multiline />
        <Field label="פרטי קשר מדווח/ת" value={correction.contact_info} />
        <Field label="הערות אדמין" value={correction.admin_notes} multiline />
        <Field
          label="טופל בתאריך"
          value={correction.resolved_at ? formatDate(correction.resolved_at) : null}
        />
      </dl>

      <CorrectionManagementForm
        correctionId={correction.id}
        initialStatus={correction.status}
        initialNotes={correction.admin_notes}
      />
    </article>
  );
}

function SubmissionCard({
  submission,
  business,
  businesses,
}: {
  submission: SubmissionRow;
  business: BusinessRow | null;
  businesses: BusinessRow[];
}) {
  const statusKey = submission.status as SubmissionStatus;
  const submitterKey = submission.submitter_type as SubmitterType;
  const isResidentRecommendation = submission.submitter_type === "resident";
  const hasKnownBusinessDetails =
    Boolean(submission.suggested_business_name?.trim()) ||
    Boolean(submission.business_address?.trim()) ||
    Boolean(submission.public_phone?.trim()) ||
    Boolean(submission.public_whatsapp?.trim()) ||
    Boolean(submission.website_url?.trim()) ||
    Boolean(submission.social_url?.trim()) ||
    Boolean(submission.opening_hours_text?.trim()) ||
    Boolean(submission.service_area_note?.trim()) ||
    Boolean(submission.service_area_type?.trim()) ||
    Boolean(submission.service_mode?.trim());

  const statusLabel = STATUS_LABEL[statusKey] ?? submission.status;
  const statusBadge = STATUS_BADGE[statusKey] ?? STATUS_BADGE.pending;
  const submitterLabel =
    SUBMITTER_TYPE_LABEL[submitterKey] ?? submission.submitter_type;
  const displayName =
    business?.name ??
    submission.suggested_business_name?.trim() ??
    submission.submitter_name;
  const businessStateLabel =
    business === null
      ? "אין עדיין כרטיס עסק"
      : business.status === "published"
        ? "פורסם באתר"
        : business.status === "draft"
          ? "טיוטה פנימית"
          : business.status === "archived"
            ? "בארכיון"
            : business.status;
  const cardContextLabel =
    business?.status === "published"
      ? "עסק שפורסם"
      : isResidentRecommendation
        ? "המלצת תושב/ת לבדיקה"
        : "כרטיס לטיפול";
  const adminNotes = getSubmissionAdminNotes(submission);

  return (
    <article className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4 text-[15px] shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge}`}
          >
            {statusLabel}
          </span>
          <span className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-1 text-xs font-medium text-[#9DA3C8]">
            {submitterLabel}
          </span>
          {isResidentRecommendation ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.1)] px-3 py-1 text-xs font-medium text-[#FBBF24]">
              לא פנייה רשמית של בעל העסק
            </span>
          ) : null}
        </div>
        <time
          className="text-xs text-[#5B6080]"
          dateTime={submission.created_at}
        >
          תאריך פנייה: {formatDate(submission.created_at)}
        </time>
      </header>

      <section className="rounded-2xl border border-[rgba(79,111,232,0.22)] bg-[#111220] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-[#4F6FE8]">
              {cardContextLabel}
            </p>
            <h2 className="break-words text-xl font-semibold leading-8 text-[#EEF0FF]">
              {displayName}
            </h2>
            <p className="text-sm leading-7 text-[#9DA3C8]">
              {submission.suggested_category?.trim() || business?.category || "ללא קטגוריה"} ·{" "}
              {isResidentRecommendation
                ? `ממליץ/ה: ${submission.submitter_name}`
                : `איש קשר: ${submission.submitter_name}`}
            </p>
          </div>
          <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
            {businessStateLabel}
          </span>
        </div>
      </section>

      <details className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]">
        <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
          <span className="mr-1 inline-block transition-transform group-open:rotate-90">
            ▸
          </span>
          פרטי הפנייה המקורית
        </summary>
        <dl className="space-y-2 border-t border-[rgba(99,108,200,0.18)] p-3 text-sm leading-7">
          <Field label="שם ממלא/ת הטופס" value={submission.submitter_name} />
          <Field label="פרטי קשר למעקב BY+" value={submission.contact_info} />
          <Field
            label="פירוט / המלצה"
            value={submission.request_details}
            multiline
          />
          {submission.submitter_type === "business" ||
          Boolean(submission.service_mode?.trim()) ? (
            <Field
              label="איך השירות ניתן"
              value={formatSubmissionServiceMode(submission.service_mode)}
            />
          ) : null}
          <Field
            label="שם עסק מוצע"
            value={submission.suggested_business_name}
          />
          <Field label="קטגוריה" value={submission.suggested_category} />
          <Field label="עיר" value={submission.city} />
          <Field label="מקור" value={submission.source} />
          <Field label="הסכמה" value={submission.consent_given ? "כן" : "לא"} />
        </dl>
      </details>

      {adminNotes.length > 0 ? (
        <section className="space-y-1 rounded-xl border border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] p-3 text-xs leading-6 text-[#FBBF24]">
          <p className="font-semibold">בדיקות לפני טיפול</p>
          <ul className="space-y-1">
            {adminNotes.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {submission.submitter_type === "business" || hasKnownBusinessDetails ? (
        <details
          aria-label={
            isResidentRecommendation
              ? "פרטי עסק שידועים מהמלצת תושב/ת"
              : "פרטי עסק (אופציונלי)"
          }
          className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]"
        >
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            {isResidentRecommendation
              ? "פרטי העסק שידועים מההמלצה"
              : "פרטי עסק (אופציונלי)"}
          </summary>
          <dl className="space-y-2 border-t border-[rgba(99,108,200,0.18)] p-3 text-sm leading-7">
            <div className="rounded-xl border border-[rgba(79,111,232,0.22)] bg-[rgba(79,111,232,0.08)] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
              {isResidentRecommendation
                ? "מידע שנשלח על ידי תושב/ת לצורך בדיקה ידנית. לא לפרסם לפני אימות מול העסק."
                : "מידע שנשלח בטופס — לא מוצג לציבור עד אישור."}
            </div>
            {submission.submitter_type === "business" ? (
              <>
                <Field
                  label="סוג מיקום / שירות"
                  value={formatSubmissionServiceAreaType(
                    submission.service_area_type
                  )}
                />
                <Field
                  label="איך השירות ניתן"
                  value={formatSubmissionServiceMode(submission.service_mode)}
                />
                <Field
                  label="הערת שירות לאזור"
                  value={submission.service_area_note}
                  multiline
                />
              </>
            ) : null}
            <Field
              label={
                isResidentRecommendation
                  ? "שם עסק / בעל מקצוע"
                  : "שם עסק מוצע"
              }
              value={submission.suggested_business_name}
            />
            <Field
              label={
                isResidentRecommendation
                  ? "כתובת / אזור שירות ידוע"
                  : "כתובת"
              }
              value={submission.business_address}
            />
            <Field label="אזור / שכונה" value={submission.neighborhood} />
            <Field
              label={
                isResidentRecommendation
                  ? "טלפון / וואטסאפ ידוע"
                  : "טלפון לפרסום"
              }
              value={submission.public_phone}
            />
            {submission.submitter_type === "business" ? (
              <>
                <Field label="וואטסאפ לפרסום" value={submission.public_whatsapp} />
                <Field
                  label="שעות פעילות"
                  value={submission.opening_hours_text}
                  multiline
                />
              </>
            ) : null}
            <Field
              label={isResidentRecommendation ? "קישור שנשלח" : "אתר אינטרנט"}
              value={submission.website_url}
              link
            />
            {submission.submitter_type === "business" ||
            Boolean(submission.social_url?.trim()) ? (
              <Field
                label="פייסבוק / אינסטגרם"
                value={submission.social_url}
                link
              />
            ) : null}
          </dl>
        </details>
      ) : null}

      <details
        aria-label="ניהול פנייה"
        className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]"
      >
        <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
          <span className="mr-1 inline-block transition-transform group-open:rotate-90">
            ▸
          </span>
          ניהול פנייה: סטטוס, הערות ומחיקה
        </summary>
        <div className="space-y-3 border-t border-[rgba(99,108,200,0.18)] p-3">
          <SubmissionManagementForm
            submissionId={submission.id}
            initialStatus={submission.status}
            initialNotes={submission.admin_notes}
          />
          <DeleteSubmissionForm submissionId={submission.id} />
        </div>
      </details>

      {(() => {
        // A real launch nuance: some business owners submit as "resident",
        // and residents may recommend a business by writing its name in the
        // name field. If the submission is approved, allow an internal draft
        // from either type. Publishing still requires the readiness checklist.
        const isApproved = submission.status === "approved";
        const draftName =
          submission.suggested_business_name?.trim() ||
          submission.submitter_name.trim();
        const hasDraftName = draftName.length > 0;
        const noExistingBusiness = business === null;

        if (isApproved && noExistingBusiness && hasDraftName) {
          const isResidentRecommendation =
            submission.submitter_type === "resident";
          return (
            <section
              aria-label="יצירת טיוטת עסק"
              className="space-y-2 border-t border-[rgba(99,108,200,0.18)] pt-3"
            >
              <h3 className="text-xs font-semibold text-[#9DA3C8]">
                {isResidentRecommendation
                  ? "טיוטת עסק מתוך המלצה זו"
                  : "עסק חדש מתוך פנייה זו"}
              </h3>
              <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
                {isResidentRecommendation
                  ? "זו המלצה שנכנסה כתושב/ת. יצירת טיוטה לא מפרסמת את העסק; היא רק יוצרת כרטיס פנימי שתוכל לערוך, להשלים פרטי קשר/קטגוריה/כתובת/שעות, ורק אז לפרסם."
                  : "אין כרגע עסק מקושר לפנייה הזו. אם מחקת טיוטת ניסיון וסיימת איתה, שנה את סטטוס הפנייה ל־“נדחה” ושמור. אם רוצים לבנות את העסק מחדש, אפשר ליצור טיוטה חדשה מהפנייה."}
              </p>
              <CreateBusinessDraftForm
                submissionId={submission.id}
              />
            </section>
          );
        }

        if (isApproved && noExistingBusiness && submission.submitter_type === "resident") {
          return (
            <section
              aria-label="הערה לפנייה מאושרת מתושב"
              className="space-y-2 border-t border-[rgba(99,108,200,0.18)] pt-3"
            >
              <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
                המלצת תושב — נדרש טיפול ידני לפני יצירת עסק.
              </p>
            </section>
          );
        }

        return null;
      })()}

      {business !== null ? (
        <BusinessDraftSection business={business} candidates={businesses} />
      ) : null}

      <footer className="space-y-1 border-t border-[rgba(99,108,200,0.18)] pt-3 text-[11px] text-[#5B6080]">
        <p>עודכן לאחרונה: {formatDate(submission.updated_at)}</p>
        <p className="break-all">מזהה פנייה: {submission.id}</p>
      </footer>
    </article>
  );
}

const READINESS_KEYS: Array<keyof ReadinessChecks> = [
  "hasName",
  "hasCategory",
  "hasDescription",
  "hasContact",
  "hasLocation",
  "hasHours",
];

/**
 * Renders the business-state UI for a single submission.
 *
 * Three clean states (Step 1.12 cleanup):
 *   draft     → "טיוטת עסק נוצרה" + readiness checklist + (publish button if ready)
 *   published → "העסק פורסם באתר" + name/category/slug + founder badges only
 *   archived  → "העסק בארכיון" + name/category/slug + founder badges only
 *
 * No duplicated headers. No completeness message when already published.
 * A complete draft is not an approved one: publishing stays a manual decision.
 * No publish button outside of draft state.
 */
function BusinessDraftSection({
  business,
  candidates,
}: {
  business: BusinessRow;
  candidates: BusinessRow[];
}) {
  const isDraft = business.status === "draft";
  const isPublished = business.status === "published";
  const isArchived = business.status === "archived";
  const isMerged = business.status === "duplicate_merged";
  const mergedTarget = business.merge_target_business_id
    ? candidates.find((candidate) => candidate.id === business.merge_target_business_id) ?? null
    : null;

  const headerText = isMerged
    ? "הטיוטה מוזגה לכרטיס קיים"
    : isPublished
    ? "העסק פורסם באתר"
    : isArchived
      ? "העסק בארכיון"
      : isDraft
        ? "טיוטת עסק נוצרה"
        : `סטטוס: ${
            BUSINESS_STATUS_LABEL[business.status as BusinessStatus] ??
            business.status
          }`;

  if (isMerged) {
    return (
      <section
        id={`business-${business.id}`}
        aria-label="היסטוריית טיוטה שמוזגה"
        className="space-y-3 rounded-xl border border-[rgba(251,191,36,0.32)] bg-[rgba(251,191,36,0.06)] p-3"
      >
        <h3 className="text-xs font-semibold text-[#FDE68A]">{headerText}</h3>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#EEF0FF]">{business.name}</p>
          <p className="text-xs text-[#9DA3C8]">טיוטה היסטורית · slug: {business.slug}</p>
        </div>
        <p className="text-xs leading-6 text-[#D7D9EA]">
          הרשומה נשמרה לאודיט ואינה מופיעה ברשימת הטיוטות הפעילות או באתר הציבורי.
        </p>
        {mergedTarget ? (
          <a
            href={buildBusinessUrl(mergedTarget.slug)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex text-xs font-semibold text-[#5DE5D2] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            פתחו את כרטיס היעד: {mergedTarget.name}
          </a>
        ) : business.merge_target_business_id ? (
          <p className="text-xs text-[#9DA3C8]">מזהה עסק היעד: {business.merge_target_business_id}</p>
        ) : null}
        {business.duplicate_merge_note ? (
          <p className="rounded-lg bg-[#111220] px-3 py-2 text-xs leading-6 text-[#D7D9EA]">
            הערת מיזוג: {business.duplicate_merge_note}
          </p>
        ) : null}
      </section>
    );
  }
  const showFounderBadges =
    business.is_founder_business || business.founder_position !== null;
  const businessUrl = buildBusinessUrl(business.slug);
  const partnerShareText = buildBusinessPartnerShareText(businessUrl);
  const partnerWhatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    partnerShareText
  )}`;

  const { checks, states, ready } = computeReadiness(business);
  const getReadinessLabel = (key: keyof ReadinessChecks) =>
    key === "hasLocation" && needsServiceArea(business)
      ? "אזור שירות"
      : READINESS_LABELS[key];
  const missingLabels = READINESS_KEYS.filter((key) => !checks[key]).map(
    getReadinessLabel
  );
  const publicationNotes = getPublicationNotes(business);

  return (
    <section
      id={`business-${business.id}`}
      aria-label="מצב העסק"
      className="space-y-3 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] p-3"
    >
      <h3 className="text-xs font-semibold text-[#9DA3C8]">{headerText}</h3>

      <div className="space-y-1">
        <p className="text-base font-semibold text-[#EEF0FF]">{business.name}</p>
        <p className="text-xs text-[#5B6080]">
          קטגוריה: {business.category} · slug: {business.slug}
        </p>
        {(() => {
          // Step 1.15: show the exact destination string we'd hand to Waze /
          // Google Maps so admin can sanity-check it before publishing.
          const navTarget = buildBusinessLocationQuery(business);
          if (!navTarget && states.hasLocation !== "missing") {
            return (
              <p className="text-xs text-[#5B6080]">
                יעד ניווט: לא נדרש לאופן השירות
              </p>
            );
          }
          if (!navTarget) {
            return (
              <p className="text-xs text-[#FBBF24]">
                יעד ניווט: חסר (אין כתובת או אזור)
              </p>
            );
          }
          return (
            <p className="text-xs text-[#5B6080]">
              יעד ניווט: {navTarget.query}
              {navTarget.precision === "neighborhood" ? " (לפי אזור)" : ""}
            </p>
          );
        })()}
      </div>

      <ServiceAreaAdminPreview business={business} />
      <AvailabilityAdminPreview business={business} />

      {isDraft ? (
        <DuplicateBusinessMergeForm source={business} candidates={candidates} />
      ) : null}

      <section className="space-y-3 rounded-xl border border-[rgba(45,212,191,0.22)] bg-[#111220] p-3">
        <div className="min-w-0 space-y-1">
          <h4 className="text-sm font-semibold text-[#EEF0FF]">
            ערכת שיתוף לעסק
          </h4>
          <h4 className="text-xs font-semibold text-[#EEF0FF]">
            קישור ישיר לכרטיס העסק
          </h4>
          <a
            href={businessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-xs font-medium text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            {businessUrl}
          </a>
          <p className="text-xs leading-6 text-[#9DA3C8]">
            QR להדפסה יתווסף בהמשך.
          </p>
        </div>
        <div className="space-y-2">
          <label
            className="block text-xs font-semibold text-[#9DA3C8]"
            htmlFor={`partner-share-text-${business.id}`}
          >
            טקסט שיתוף ללקוחות
          </label>
          <textarea
            id={`partner-share-text-${business.id}`}
            readOnly
            value={partnerShareText}
            className="min-h-28 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-xs leading-6 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          />
        </div>
        <a
          href={partnerWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-4 py-2.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        >
          שתף ללקוחות בוואטסאפ
        </a>
      </section>

      {showFounderBadges ? (
        <div className="flex flex-wrap gap-2">
          {business.is_founder_business ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              עסק מייסד
            </span>
          ) : null}
          {business.founder_position !== null ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.06)] px-3 py-1 text-xs font-medium text-[#FBBF24]">
              מיקום בנבחרת המייסדים: #{business.founder_position}
            </span>
          ) : null}
        </div>
      ) : null}

      {/*
        Draft-only readiness UI: launch benefit, checklist, missing summary,
        publish button. Published/archived rows skip this — they are already
        past the readiness gate.
      */}
      {isDraft ? (
        <>
          {business.launch_benefit_text &&
          business.launch_benefit_text.trim().length > 0 ? (
            <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
              הטבת השקה: {business.launch_benefit_text}
            </p>
          ) : null}

          <div className="space-y-2">
            <p
              className={`text-xs font-semibold ${
                ready ? "text-[#2DD4BF]" : "text-[#FBBF24]"
              }`}
            >
              {ready
                ? "כל הפרטים הנדרשים קיימים. הפרסום בהחלטה ידנית."
                : "חסר מידע לפרסום"}
            </p>
            <ul className="space-y-1 text-xs leading-6">
              {READINESS_KEYS.map((key) => (
                <li
                  key={key}
                  className={`flex items-center gap-2 ${
                    checks[key] ? "text-[#9DA3C8]" : "text-[#FBBF24]"
                  }`}
                >
                  <span aria-hidden="true">
                    {states[key] === "present"
                      ? "✓"
                      : states[key] === "not_relevant"
                        ? "○"
                        : "•"}
                  </span>
                  <span>
                    {getReadinessLabel(key)}
                    {states[key] === "not_relevant"
                      ? " (לא רלוונטי לאופן השירות)"
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
            {!ready && missingLabels.length > 0 ? (
              <p className="text-xs leading-6 text-[#FBBF24]">
                פריטים חסרים: {missingLabels.join(", ")}
              </p>
            ) : null}
          </div>

          {!ready ? (
            <CopyVerificationMessageButton businessName={business.name} />
          ) : null}

          {publicationNotes.length > 0 ? (
            <div className="space-y-1 rounded-xl border border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] p-3 text-xs leading-6 text-[#FBBF24]">
              <p className="font-semibold">בדיקה לפני פרסום</p>
              <ul className="space-y-1">
                {publicationNotes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {ready ? (
            <PublishBusinessForm
              businessId={business.id}
              ready={ready}
            />
          ) : null}
        </>
      ) : null}

      {/*
        Step 1.13: editable form for all admin-mutable fields. Collapsed by
        default via <details> so the section stays compact unless the admin
        actively wants to make changes.
      */}
      {!isArchived ? (
        <details className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]">
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-xs font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            ערוך פרטי עסק
          </summary>
          <div className="border-t border-[rgba(99,108,200,0.18)] p-3">
            <BusinessEditForm business={business} />
          </div>
        </details>
      ) : null}

      {/*
        PR #95: deliberate slug-correction workflow for already-published
        businesses. The inline edit form locks `slug` after publish on
        purpose — this collapsed section accepts that risk explicitly and
        records a redirect from the old slug to the new one so existing
        shared links keep working.
      */}
      {isPublished ? (
        <details className="group rounded-xl border border-[rgba(252,165,165,0.28)] bg-[#111220]">
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-xs font-semibold text-[#FCA5A5] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            תיקון כתובת ציבורית (URL)
          </summary>
          <div className="border-t border-[rgba(252,165,165,0.28)] p-3">
            <CorrectSlugForm
              businessId={business.id}
              currentSlug={business.slug}
            />
          </div>
        </details>
      ) : null}

      {/*
        Step 1.13: lifecycle actions (unpublish/archive/restore/delete).
        Visible buttons depend on current status:
          - draft     → archive, delete
          - published → unpublish, archive
          - archived  → restore (no edit, no delete)
      */}
      <div className="flex flex-wrap gap-2 border-t border-[rgba(99,108,200,0.18)] pt-3">
        {isPublished ? (
          <UnpublishBusinessForm businessId={business.id} />
        ) : null}
        {!isArchived ? (
          <ArchiveBusinessForm businessId={business.id} />
        ) : null}
        {isArchived ? (
          <RestoreBusinessForm businessId={business.id} />
        ) : null}
        {isDraft ? (
          <DeleteBusinessDraftForm businessId={business.id} />
        ) : null}
      </div>
    </section>
  );
}

function AvailabilityAdminPreview({ business }: { business: BusinessRow }) {
  const availability = getBusinessAvailability(business);
  const modeLabel = AVAILABILITY_MODE_LABEL[business.availability_mode];
  const hasStructuredHours =
    business.availability_mode === "regular_hours" &&
    hasAnyStructuredHours(business.opening_hours_structured);

  return (
    <div className="space-y-1 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-xs leading-6">
      <p className="font-semibold text-[#EEF0FF]">
        מצב זמינות: {modeLabel}
      </p>
      {business.availability_mode === "regular_hours" ? (
        hasStructuredHours ? (
          <p className={availability.status === "open" ? "text-[#2DD4BF]" : "text-[#FBBF24]"}>
            לפי השעות המובנות כרגע: {availability.label}
          </p>
        ) : (
          <p className="text-[#FBBF24]">
            חסר מידע לשעות פתיחה מובנות — האתר לא יציג פתוח/סגור עד שיוגדר לפחות יום אחד.
          </p>
        )
      ) : (
        <p className="text-[#9DA3C8]">
          {business.availability_mode === "unknown"
            ? "לא מוצג חיווי פתוח/סגור לציבור."
            : `יוצג לציבור: ${availability.label}`}
        </p>
      )}
      <p className="text-[#5B6080]">
        שעות טקסט חופשי משמשות להצגה בלבד. רק שעות מובנות מחשבות “פתוח עכשיו”.
      </p>
    </div>
  );
}

function ServiceAreaAdminPreview({ business }: { business: BusinessRow }) {
  const serviceAreaType = normalizeServiceAreaType(business.service_area_type);
  const serviceMode = normalizeServiceMode(business.service_mode);
  const serviceTypeLabel =
    serviceAreaType === "serves_beer_yaakov"
      ? "זמין לתושבי באר יעקב"
      : SERVICE_AREA_TYPE_LABEL[serviceAreaType];
  const serviceNote = business.service_area_note?.trim() ?? "";

  return (
    <div className="space-y-1 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-xs leading-6">
      <p className="font-semibold text-[#EEF0FF]">
        סוג שירות: {serviceTypeLabel}
      </p>
      {serviceMode ? (
        <p className="text-[#9DA3C8]">
          אופן שירות: {SERVICE_MODE_LABEL[serviceMode]}
        </p>
      ) : null}
      {serviceNote.length > 0 ? (
        <p className="text-[#9DA3C8]">הערת שירות: {serviceNote}</p>
      ) : null}
    </div>
  );
}

const OUTSIDE_CITY_MARKERS = [
  "נס ציונה",
  "ראשון לציון",
  "רמלה",
  "לוד",
  "רחובות",
  "תל אביב",
  "חולון",
  "בת ים",
  "מודיעין",
];

function getSubmissionAdminNotes(submission: SubmissionRow): string[] {
  const notes: string[] = [];
  const address = submission.business_address?.trim() ?? "";
  const hasNeighborhood =
    getMeaningfulNeighborhood(submission.neighborhood) !== null;
  const serviceAreaType = normalizeServiceAreaType(submission.service_area_type);
  const publicPhone = submission.public_phone?.trim() ?? "";
  const publicWhatsapp = submission.public_whatsapp?.trim() ?? "";
  const website = submission.website_url?.trim() ?? "";
  const social = submission.social_url?.trim() ?? "";

  if (!hasValidContact(submission.contact_info)) {
    notes.push(
      "פרטי הקשר לא נראים תקינים — מומלץ להשלים טלפון, וואטסאפ או אימייל לפני טיפול."
    );
  }

  if (publicPhone.length > 0 && !hasEnoughDigits(publicPhone)) {
    notes.push("טלפון לפרסום לא נראה תקין.");
  }

  if (publicWhatsapp.length > 0 && !hasEnoughDigits(publicWhatsapp)) {
    notes.push("וואטסאפ לפרסום לא נראה תקין.");
  }

  if (
    submission.submitter_type === "business" &&
    !hasEnoughDigits(publicPhone) &&
    !hasEnoughDigits(publicWhatsapp) &&
    !(website.length > 0 && isLikelyValidUrl(website)) &&
    !(social.length > 0 && isLikelyValidUrl(social))
  ) {
    notes.push("אין עדיין דרך יצירת קשר ציבורית תקינה לכרטיס.");
  }

  if (serviceAreaType === "serves_beer_yaakov") {
    notes.push(
      "עסק מחוץ לבאר יעקב — ודאו שהכרטיס הציבורי מציג ‘זמין לתושבי באר יעקב’ ולא מציג אותו כעסק מקומי בתוך העיר."
    );
  }

  if (hasNeighborhood && address.length === 0 && !hasNoCustomerArrival(submission)) {
    notes.push(
      "יש אזור בלי כתובת מדויקת. זה בסדר לעסק שירות, אבל כדאי לוודא שזה מכוון."
    );
  }

  const hasOutsideCityAddress =
    address.length > 0 &&
    OUTSIDE_CITY_MARKERS.some((city) => address.includes(city)) &&
    !address.includes("באר יעקב");

  if (serviceAreaType === "local" && hasOutsideCityAddress) {
    notes.push(
      "הכתובת נראית מחוץ לבאר יעקב — מומלץ לסמן כנותן שירות לתושבי באר יעקב."
    );
  }

  return notes;
}

function formatSubmissionServiceAreaType(value: string | null): string | null {
  if (value === null) {
    return null;
  }
  const normalized = normalizeServiceAreaType(value);
  return SERVICE_AREA_TYPE_LABEL[normalized];
}

function formatSubmissionServiceMode(value: string | null): string | null {
  if (value === null) {
    return null;
  }
  const normalized = normalizeServiceMode(value);
  const submissionOption = submissionServiceModeOptions.find(
    (option) => option.value === normalized
  );
  return submissionOption?.label ?? (normalized ? SERVICE_MODE_LABEL[normalized] : null);
}

function buildBusinessPartnerShareText(businessUrl: string): string {
  return `לקוחות יקרים! התחדשנו בכרטיס דיגיטלי ב־BY+ באר יעקב פלוס.
כל הפרטים, שעות הפעילות והעדכונים שלנו מחכים לכם כאן:
${businessUrl}`;
}

function getPublicationNotes(business: BusinessRow): string[] {
  const notes: string[] = [];
  const address = business.address?.trim() ?? "";
  const hasNeighborhood =
    getMeaningfulNeighborhood(business.neighborhood) !== null;
  const hours = business.opening_hours_text?.trim() ?? "";
  const publicPhone = business.public_phone?.trim() ?? "";
  const publicWhatsapp = business.public_whatsapp?.trim() ?? "";
  const website = business.website_url?.trim() ?? "";
  const social = business.social_url?.trim() ?? "";
  const serviceAreaType = normalizeServiceAreaType(business.service_area_type);

  if (publicPhone.length > 0 && !hasEnoughDigits(publicPhone)) {
    notes.push("טלפון לפרסום לא נראה תקין.");
  }

  if (publicWhatsapp.length > 0 && !hasEnoughDigits(publicWhatsapp)) {
    notes.push("וואטסאפ לפרסום לא נראה תקין.");
  }

  if (
    !hasEnoughDigits(publicPhone) &&
    !hasEnoughDigits(publicWhatsapp) &&
    !(website.length > 0 && isLikelyValidUrl(website)) &&
    !(social.length > 0 && isLikelyValidUrl(social))
  ) {
    notes.push("אין עדיין דרך יצירת קשר ציבורית תקינה לכרטיס.");
  }

  if (hasNeighborhood && address.length === 0 && !hasNoCustomerArrival(business)) {
    notes.push("יש אזור בלי כתובת מדויקת. זה בסדר לעסק שירות, אבל כדאי לוודא שזה מכוון.");
  }

  if (serviceAreaType === "serves_beer_yaakov") {
    notes.push(
      "עסק מחוץ לבאר יעקב — ודאו שהכרטיס הציבורי מציג ‘זמין לתושבי באר יעקב’ ולא מציג אותו כעסק מקומי בתוך העיר."
    );
  }

  if (/בתיאום|תיאום|בתאום/.test(hours)) {
    notes.push("השעות הן “בתיאום מראש”. ודא שזה מתאים לפני פרסום.");
  }

  if (
    serviceAreaType === "local" &&
    OUTSIDE_CITY_MARKERS.some((city) => address.includes(city)) &&
    !/באר יעקב/.test(address)
  ) {
    notes.push("הכתובת נראית מחוץ לבאר יעקב — מומלץ לסמן כנותן שירות לתושבי באר יעקב.");
  }

  return notes;
}

function Field({
  label,
  value,
  multiline = false,
  link = false,
}: {
  label: string;
  value: string | null | undefined;
  multiline?: boolean;
  link?: boolean;
}) {
  const trimmed = value?.toString().trim() ?? "";
  const hasValue = trimmed.length > 0;

  return (
    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
      <dt className="min-w-[7rem] shrink-0 text-xs font-semibold text-[#5B6080]">
        {label}
      </dt>
      <dd
        className={`text-[#EEF0FF] ${multiline ? "whitespace-pre-line" : ""}`}
      >
        {hasValue ? (
          link && /^https?:\/\//i.test(trimmed) ? (
            <a
              href={trimmed}
              target="_blank"
              rel="noreferrer noopener"
              className="break-all text-[#9AA9FF] underline decoration-[rgba(154,169,255,0.4)] underline-offset-4 hover:text-[#EEF0FF]"
            >
              {trimmed}
            </a>
          ) : (
            trimmed
          )
        ) : (
          "—"
        )}
      </dd>
    </div>
  );
}
