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
import LiveRowList from "@/components/admin/live-row-list";
import PublishBusinessForm from "@/components/admin/publish-business-form";
import SubmissionDecisionForm from "@/components/admin/submission-decision-form";
import SubmissionManagementForm from "@/components/admin/submission-management-form";
import {
  buildBusinessSearchKey,
  buildWorklist,
  formatWaiting,
  isReviewStale,
  isUpdateRequest,
  type WorkItem,
} from "@/lib/admin-worklist";
import {
  BUSINESS_STATUS_LABEL,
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
  business?: string | string[];
  submission?: string | string[];
  filter?: string | string[];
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
/** The weekly and monthly comparisons need 30 days, whatever range is shown. */
const REPORT_WINDOW_DAYS = 30;

const ADMIN_VIEW_VALUES = [
  "overview",
  "businesses",
  "submissions",
  "analytics",
] as const;
type AdminView = (typeof ADMIN_VIEW_VALUES)[number];

const DEFAULT_ADMIN_VIEW: AdminView = "overview";

type AdminPerfTiming = {
  label: string;
  durationMs: number;
};

function roundPerfDuration(durationMs: number): number {
  return Math.round(durationMs * 10) / 10;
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

type NeighborhoodCoverageRow = {
  label: string;
  count: number;
  isFallback: boolean;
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

function getEventsLoadStartIso(range: AnalyticsRangeValue): string | null {
  return range === "all"
    ? null
    : new Date(Date.now() - REPORT_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

function buildAdminHref({
  view = DEFAULT_ADMIN_VIEW,
  statusFilter = "all",
  analyticsRange = DEFAULT_ANALYTICS_RANGE,
  businessFilter = "published",
  business,
  submission,
}: {
  view?: AdminView;
  statusFilter?: SubmissionFilterValue;
  analyticsRange?: AnalyticsRangeValue;
  businessFilter?: BusinessFilterValue;
  business?: string;
  submission?: string;
}): string {
  const params = new URLSearchParams();
  if (view !== DEFAULT_ADMIN_VIEW) params.set("view", view);
  if (view === "analytics" && analyticsRange !== DEFAULT_ANALYTICS_RANGE) {
    params.set("range", analyticsRange);
  }
  if (view === "submissions" && statusFilter !== "all") {
    params.set("status", statusFilter);
  }
  if (view === "businesses" && businessFilter !== "published") {
    params.set("filter", businessFilter);
  }
  if (business) params.set("business", business);
  if (submission) params.set("submission", submission);
  const query = params.toString();
  return `/admin/submissions${query ? `?${query}` : ""}`;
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
  const read = (key: keyof SearchParams): string => {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const rawStatus = read("status");
  const statusFilter: SubmissionFilterValue = isSubmissionFilterValue(rawStatus)
    ? rawStatus
    : "all";
  const queryParam = read("q").slice(0, 120);
  const rawRange = read("range");
  const analyticsRange: AnalyticsRangeValue = isAnalyticsRangeValue(rawRange)
    ? rawRange
    : DEFAULT_ANALYTICS_RANGE;
  const rawFilter = read("filter");
  const businessFilter: BusinessFilterValue = isBusinessFilterValue(rawFilter)
    ? rawFilter
    : "published";
  const adminView = resolveAdminView(read("view"));
  const debugPerf = read("debug") === "perf";
  const perfTimings = debugPerf ? ([] as AdminPerfTiming[]) : null;
  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const loadedAt = new Date().toISOString();
  const adminSessionToken =
    (await cookies()).get(ADMIN_SESSION_COOKIE_NAME)?.value.trim() ?? "";

  // טוקן חייב להיות מוגדר בסביבה ולהתאים בדיוק לערך שנשלח. אחרת — אין גישה,
  // לא טוענים נתונים, ולא חושפים אם הסיבה היא טוקן חסר/חסום או הגדרה חסרה.
  if (!isAdminSessionCookieValid(adminSessionToken, expectedToken)) {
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

  const isAnalyticsView = adminView === "analytics";
  // The weekly and monthly comparisons always need 30 days, so a shorter range
  // only narrows what is shown, never what is compared.
  const eventsSinceIso = getEventsLoadStartIso(analyticsRange);

  const [submissionsResult, businessesResult, correctionsResult, launchEventRows, searchEventRows] =
    await measurePerfAsync(perfTimings, "parallel dashboard fetch wait", () =>
      Promise.all([
        supabase
          .from("business_submissions")
          .select(
            "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
          )
          .order("created_at", { ascending: false })
          .limit(1000),
        supabase.from("businesses").select(ADMIN_BUSINESS_SELECT).limit(1000),
        supabase
          .from("business_corrections")
          .select(
            "id,created_at,business_id,business_slug,mistake_type,details,contact_info,status,admin_notes,resolved_at"
          )
          .order("created_at", { ascending: false })
          .limit(200),
        isAnalyticsView
          ? fetchPagedRows<LaunchEventRow>(() => {
              let query = supabase
                .from("launch_events")
                .select(
                  "id,created_at,event_name,business_id,business_slug,category,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (eventsSinceIso) query = query.gte("created_at", eventsSinceIso);
              return query;
            })
          : Promise.resolve([] as LaunchEventRow[]),
        isAnalyticsView
          ? fetchPagedRows<SearchEventRow>(() => {
              let query = supabase
                .from("search_events")
                .select(
                  "id,created_at,query,normalized_query,selected_category,result_count,has_results,source,ref,metadata"
                )
                .order("created_at", { ascending: false });
              if (eventsSinceIso) query = query.gte("created_at", eventsSinceIso);
              return query;
            })
          : Promise.resolve([] as SearchEventRow[]),
      ])
    );

  if (submissionsResult.error || businessesResult.error) {
    return (
      <Shell>
        <FetchError />
      </Shell>
    );
  }

  const submissions = (submissionsResult.data ?? []) as SubmissionRow[];
  const businesses = (businessesResult.data ?? []) as BusinessRow[];
  const corrections = (correctionsResult.data ?? []) as BusinessCorrectionRow[];
  const submissionById = new Map(submissions.map((row) => [row.id, row]));
  const businessById = new Map(businesses.map((row) => [row.id, row]));
  const businessBySlug = new Map(businesses.map((row) => [row.slug, row]));
  const businessBySubmissionId = new Map(
    businesses
      .filter((row) => row.source_submission_id !== null)
      .map((row) => [row.source_submission_id as string, row])
  );
  const worklist = buildWorklist({ submissions, businesses, corrections });
  const openBusiness = businessById.get(read("business")) ?? null;
  const openSubmission = submissionById.get(read("submission")) ?? null;

  return (
    <Shell loadedAt={loadedAt}>
      <AdminTabs
        active={adminView}
        counts={{
          overview: worklist.length,
          businesses: businesses.filter((row) => row.status === "published").length,
          submissions: submissions.length,
        }}
      />

      {correctionsResult.error ? (
        <p className="mb-4 rounded-xl border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-base text-[#FBBF24]">
          לא הצלחתי לטעון את הדיווחים מהציבור, אז הם לא ברשימה הזו.
        </p>
      ) : null}

      {adminView === "overview" ? (
        <WorklistView
          items={worklist}
          businesses={businesses}
          businessById={businessById}
          businessBySlug={businessBySlug}
          closedCorrections={corrections.filter(
            (correction) => !isOpenCorrectionReport(correction)
          )}
        />
      ) : null}

      {adminView === "businesses" ? (
        openBusiness ? (
          <BusinessView
            business={openBusiness}
            businesses={businesses}
            submission={
              openBusiness.source_submission_id
                ? (submissionById.get(openBusiness.source_submission_id) ?? null)
                : null
            }
          />
        ) : (
          <BusinessesView
            businesses={businesses}
            submissionById={submissionById}
            filter={businessFilter}
            query={queryParam}
          />
        )
      ) : null}

      {adminView === "submissions" ? (
        openSubmission ? (
          <div className="space-y-3">
            <BackLink href={buildAdminHref({ view: "submissions" })} label="לכל הפניות" />
            <SubmissionCard
              submission={openSubmission}
              businesses={businesses}
              business={businessBySubmissionId.get(openSubmission.id) ?? null}
            />
          </div>
        ) : (
          <SubmissionsView
            submissions={submissions}
            businessBySubmissionId={businessBySubmissionId}
            filter={statusFilter}
            query={queryParam}
          />
        )
      ) : null}

      {adminView === "analytics" ? (
        <AnalyticsView
          submissions={submissions}
          businesses={businesses}
          launchEvents={launchEventRows}
          searchEvents={searchEventRows}
          analyticsRange={analyticsRange}
        />
      ) : null}

      {debugPerf ? <AdminPerfDiagnostics timings={perfTimings ?? []} /> : null}
    </Shell>
  );
}

const BUSINESS_FILTER_VALUES = [
  "published",
  "stale",
  "draft",
  "archived",
] as const;
type BusinessFilterValue = (typeof BUSINESS_FILTER_VALUES)[number];

const BUSINESS_FILTER_LABEL: Record<BusinessFilterValue, string> = {
  published: "באתר",
  stale: "לא נבדקו חודשיים",
  draft: "טיוטות",
  archived: "ארכיון",
};

function isBusinessFilterValue(value: string): value is BusinessFilterValue {
  return (BUSINESS_FILTER_VALUES as readonly string[]).includes(value);
}

function matchesBusinessFilter(
  business: BusinessRow,
  filter: BusinessFilterValue
): boolean {
  if (filter === "stale") {
    return (
      business.status === "published" && isReviewStale(business.last_reviewed_at)
    );
  }
  if (filter === "archived") {
    return business.status === "archived" || business.status === "duplicate_merged";
  }
  return business.status === filter;
}

/** Old bookmarks of the reports and health tabs land on the numbers tab. */
function resolveAdminView(value: string): AdminView {
  if (value === "reports" || value === "health") return "analytics";
  return isAdminView(value) ? value : DEFAULT_ADMIN_VIEW;
}

const ADMIN_VIEW_LABEL: Record<AdminView, string> = {
  overview: "לטיפול",
  businesses: "עסקים",
  submissions: "פניות",
  analytics: "נתונים",
};

function AdminTabs({
  active,
  counts,
}: {
  active: AdminView;
  counts: Partial<Record<AdminView, number>>;
}) {
  return (
    <nav
      aria-label="לשוניות ניהול"
      className="sticky top-0 z-40 -mx-4 mb-4 bg-[#0D0E1A] px-4 py-2 sm:mx-0 sm:px-0"
    >
      <ul className="grid grid-cols-4 gap-1 rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[#111220] p-1">
        {ADMIN_VIEW_VALUES.map((view) => {
          const isActive = view === active;
          const count = counts[view];
          return (
            <li key={view}>
              <a
                href={buildAdminHref({ view })}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center rounded-xl px-1 py-1 text-base font-semibold leading-5 transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] sm:flex-row sm:gap-2 ${
                  isActive
                    ? "bg-[#4F6FE8] text-white"
                    : "text-[#C3C8E8] hover:bg-[rgba(99,108,200,0.16)]"
                }`}
              >
                {ADMIN_VIEW_LABEL[view]}
                {count !== undefined ? (
                  <span
                    className={`text-sm font-medium ${
                      isActive ? "text-white" : "text-[#9DA3C8]"
                    }`}
                  >
                    {count}
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl px-1 text-base font-semibold text-[#9AA9FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
    >
      <span aria-hidden="true">→</span>
      {label}
    </a>
  );
}

type AdminWorkItem = WorkItem<SubmissionRow, BusinessRow, BusinessCorrectionRow>;

const WORK_KIND_TAG: Record<AdminWorkItem["kind"], { label: string; tone: string }> = {
  correction: { label: "דיווח מהציבור", tone: "bg-[rgba(239,68,68,0.16)] text-[#FCA5A5]" },
  new: { label: "עסק חדש", tone: "bg-[rgba(251,191,36,0.16)] text-[#FBBF24]" },
  update: { label: "עדכון לכרטיס קיים", tone: "bg-[rgba(79,111,232,0.22)] text-[#B5C0FF]" },
  approved: { label: "אושר, עוד בלי כרטיס", tone: "bg-[rgba(45,212,191,0.16)] text-[#2DD4BF]" },
  draft: { label: "טיוטה, עוד לא באתר", tone: "bg-[rgba(45,212,191,0.16)] text-[#2DD4BF]" },
  needs_info: { label: "מחכה להשלמה מהעסק", tone: "bg-[rgba(99,108,200,0.2)] text-[#C3C8E8]" },
};

function WorklistView({
  items,
  businesses,
  businessById,
  businessBySlug,
  closedCorrections,
}: {
  items: ReadonlyArray<AdminWorkItem>;
  businesses: BusinessRow[];
  businessById: ReadonlyMap<string, BusinessRow>;
  businessBySlug: ReadonlyMap<string, BusinessRow>;
  closedCorrections: ReadonlyArray<BusinessCorrectionRow>;
}) {
  const findCorrectionBusiness = (correction: BusinessCorrectionRow) =>
    (correction.business_id ? businessById.get(correction.business_id) : null) ??
    businessBySlug.get(correction.business_slug) ??
    null;

  return (
    <section aria-labelledby="worklist-title" className="space-y-3">
      <h2 id="worklist-title" className="text-xl font-semibold text-[#EEF0FF]">
        {items.length === 0
          ? "הכול טופל, שום דבר לא מחכה לך"
          : items.length === 1
            ? "דבר אחד מחכה לך"
            : `${items.length} דברים מחכים לך`}
      </h2>

      <ul className="space-y-2">
        {items.map((item) => {
          const tag = WORK_KIND_TAG[item.kind];
          const business =
            item.kind === "correction"
              ? findCorrectionBusiness(item.correction)
              : item.kind === "update" || item.kind === "draft"
                ? item.business
                : null;
          const title =
            item.kind === "correction"
              ? (business?.name ?? item.correction.business_slug)
              : (business?.name ??
                (item.submission
                  ? item.submission.suggested_business_name?.trim() ||
                    item.submission.submitter_name
                  : ""));
          const line =
            item.kind === "correction"
              ? (CORRECTION_TYPE_LABEL[item.correction.mistake_type] ??
                item.correction.mistake_type)
              : (item.submission?.suggested_category ?? business?.category ?? "");
          return (
            <li key={item.key}>
              <details className="group overflow-hidden rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[#161728]">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2DD4BF]">
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm">
                      <span className={`rounded-full px-2.5 py-0.5 font-semibold ${tag.tone}`}>
                        {tag.label}
                      </span>
                      <span className="text-[#9DA3C8]">{formatWaiting(item.since)}</span>
                    </span>
                    <span className="block break-words text-lg font-semibold leading-7 text-[#EEF0FF]">
                      {title}
                    </span>
                    <span className="block text-base text-[#C3C8E8]">{line}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-xl text-[#9DA3C8] transition-transform group-open:rotate-180"
                  >
                    ⌄
                  </span>
                </summary>
                <div className="space-y-4 border-t border-[rgba(99,108,200,0.18)] p-4">
                  {item.kind === "correction" ? (
                    <CorrectionWork correction={item.correction} business={business} />
                  ) : item.kind === "draft" ? (
                    <BusinessDraftSection business={item.business} candidates={businesses} />
                  ) : (
                    <SubmissionWork item={item} business={business} />
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>

      {closedCorrections.length > 0 ? (
        <FoldedPanel title={`דיווחים שכבר טופלו (${closedCorrections.length})`}>
          <div className="space-y-3">
            {closedCorrections.map((correction) => (
              <CorrectionCard
                key={correction.id}
                correction={correction}
                business={findCorrectionBusiness(correction)}
              />
            ))}
          </div>
        </FoldedPanel>
      ) : null}
    </section>
  );
}

const PRIMARY_LINK =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2DD4BF] px-4 py-2 text-base font-semibold text-[#0D0E1A] transition hover:bg-[#5DE5D2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]";
const QUIET_LINK =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-[rgba(99,108,200,0.4)] px-4 py-2 text-base font-semibold text-[#C3C8E8] transition hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]";

function CorrectionWork({
  correction,
  business,
}: {
  correction: BusinessCorrectionRow;
  business: BusinessRow | null;
}) {
  return (
    <>
      <dl className="space-y-2 text-base leading-7">
        <Field label="מה דווח" value={correction.details ?? "בלי פירוט"} multiline />
        <Field label="מי דיווח" value={correction.contact_info ?? "בעילום שם"} />
      </dl>
      {business ? (
        <div className="flex flex-wrap gap-2">
          <a
            href={buildAdminHref({ view: "businesses", business: business.id })}
            className={PRIMARY_LINK}
          >
            לפתוח את הכרטיס
          </a>
          {business.public_phone ? (
            <a href={`tel:${business.public_phone}`} className={QUIET_LINK}>
              להתקשר לעסק
            </a>
          ) : null}
        </div>
      ) : null}
      <CorrectionManagementForm
        correctionId={correction.id}
        initialStatus={correction.status}
        initialNotes={correction.admin_notes}
      />
    </>
  );
}

function SubmissionWork({
  item,
  business,
}: {
  item: Extract<AdminWorkItem, { kind: "new" | "update" | "approved" | "needs_info" }>;
  business: BusinessRow | null;
}) {
  const { submission } = item;
  const notes = item.kind === "update" ? [] : getSubmissionAdminNotes(submission);
  return (
    <>
      <p className="whitespace-pre-line break-words text-base leading-7 text-[#EEF0FF]">
        {submission.request_details}
      </p>
      {item.kind === "update" ? (
        business ? (
          <a
            href={buildAdminHref({ view: "businesses", business: business.id })}
            className={PRIMARY_LINK}
          >
            לפתוח את הכרטיס ולעדכן
          </a>
        ) : (
          <a href={buildAdminHref({ view: "businesses" })} className={PRIMARY_LINK}>
            לחפש את הכרטיס ברשימה
          </a>
        )
      ) : null}
      <dl className="space-y-2 text-base leading-7">
        <Field label="איש קשר" value={`${submission.submitter_name} · ${submission.contact_info}`} />
        <Field label="טלפון לפרסום" value={submission.public_phone} />
        {item.kind === "update" ? null : (
          <>
            <Field label="איך השירות ניתן" value={formatSubmissionServiceMode(submission.service_mode)} />
            <Field
              label="כתובת או אזור"
              value={
                [submission.business_address, submission.neighborhood, submission.service_area_note]
                  .filter(Boolean)
                  .join(" · ") || null
              }
            />
            <Field label="שעות" value={submission.opening_hours_text} multiline />
          </>
        )}
        <Field label="אתר" value={submission.website_url} link />
        <Field label="רשתות" value={submission.social_url} link />
      </dl>
      {notes.length > 0 ? (
        <ul className="space-y-1 rounded-xl bg-[rgba(251,191,36,0.1)] p-3 text-base leading-7 text-[#FBBF24]">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
      {item.kind === "approved" ? (
        <CreateBusinessDraftForm submissionId={submission.id} />
      ) : (
        <SubmissionDecisionForm
          submissionId={submission.id}
          initialNotes={submission.admin_notes}
          isUpdate={isUpdateRequest(submission)}
        />
      )}
      <a
        href={buildAdminHref({ view: "submissions", submission: submission.id })}
        className="inline-flex min-h-11 items-center text-base font-semibold text-[#9AA9FF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
      >
        הפנייה המלאה ומחיקה
      </a>
    </>
  );
}

function FilterPills({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<{ key: string; label: string; count: number; href: string; active: boolean }>;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <a
          key={item.key}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${
            item.active
              ? "border-[#4F6FE8] bg-[rgba(79,111,232,0.2)] text-white"
              : "border-[rgba(99,108,200,0.3)] text-[#C3C8E8] hover:text-white"
          }`}
        >
          {item.label}
          <span className="font-medium text-[#9DA3C8]">{item.count}</span>
        </a>
      ))}
    </nav>
  );
}

const ROW_LINK =
  "flex min-h-16 items-center gap-3 px-4 py-3 transition hover:bg-[#1C1E33] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2DD4BF]";

function BusinessesView({
  businesses,
  submissionById,
  filter,
  query,
}: {
  businesses: BusinessRow[];
  submissionById: ReadonlyMap<string, SubmissionRow>;
  filter: BusinessFilterValue;
  query: string;
}) {
  const shown = businesses
    .filter((business) => matchesBusinessFilter(business, filter))
    .sort((a, b) =>
      filter === "stale"
        ? (a.last_reviewed_at ?? "").localeCompare(b.last_reviewed_at ?? "")
        : a.name.localeCompare(b.name, "he")
    );

  return (
    <section aria-label="עסקים" className="space-y-3">
      <FilterPills
        label="סינון עסקים"
        items={BUSINESS_FILTER_VALUES.map((value) => ({
          key: value,
          label: BUSINESS_FILTER_LABEL[value],
          count: businesses.filter((business) => matchesBusinessFilter(business, value)).length,
          href: buildAdminHref({ view: "businesses", businessFilter: value }),
          active: value === filter,
        }))}
      />
      <LiveRowList
        initialQuery={query}
        label="חיפוש עסק"
        placeholder="שם עסק, טלפון או קטגוריה"
        emptyText="לא נמצא עסק כזה ברשימה הזו."
        rows={shown.map((business) => ({
          id: business.id,
          searchKey: buildBusinessSearchKey(
            business,
            submissionById.get(business.source_submission_id ?? "") ?? null
          ),
          node: (
            <a
              href={buildAdminHref({ view: "businesses", business: business.id })}
              className={ROW_LINK}
            >
              <span className="min-w-0 flex-1">
                <span className="block break-words text-base font-semibold leading-6 text-[#EEF0FF]">
                  {business.name}
                </span>
                <span className="block text-sm leading-6 text-[#9DA3C8]">
                  {business.category}
                  {business.last_reviewed_at
                    ? ` · נבדק: ${formatWaiting(business.last_reviewed_at)}`
                    : " · לא נבדק"}
                </span>
              </span>
              <span aria-hidden="true" className="text-xl text-[#9DA3C8]">
                ‹
              </span>
            </a>
          ),
        }))}
      />
    </section>
  );
}

function BusinessView({
  business,
  businesses,
  submission,
}: {
  business: BusinessRow;
  businesses: BusinessRow[];
  submission: SubmissionRow | null;
}) {
  return (
    <div className="space-y-3">
      <BackLink href={buildAdminHref({ view: "businesses" })} label="לכל העסקים" />
      <BusinessDraftSection business={business} candidates={businesses} />
      {submission ? (
        <a
          href={buildAdminHref({ view: "submissions", submission: submission.id })}
          className="inline-flex min-h-11 items-center text-base font-semibold text-[#9AA9FF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        >
          הפנייה שממנה נולד הכרטיס
        </a>
      ) : null}
    </div>
  );
}

function SubmissionsView({
  submissions,
  businessBySubmissionId,
  filter,
  query,
}: {
  submissions: ReadonlyArray<SubmissionRow>;
  businessBySubmissionId: ReadonlyMap<string, BusinessRow>;
  filter: SubmissionFilterValue;
  query: string;
}) {
  const shown = submissions.filter(
    (submission) => filter === "all" || submission.status === filter
  );
  return (
    <section aria-label="פניות" className="space-y-3">
      <FilterPills
        label="סינון לפי סטטוס פנייה"
        items={SUBMISSION_FILTER_VALUES.map((value) => ({
          key: value,
          label: SUBMISSION_FILTER_LABEL[value],
          count:
            value === "all"
              ? submissions.length
              : submissions.filter((submission) => submission.status === value).length,
          href: buildAdminHref({ view: "submissions", statusFilter: value }),
          active: value === filter,
        }))}
      />
      <LiveRowList
        initialQuery={query}
        label="חיפוש פנייה"
        placeholder="שם, טלפון או מילה מהפנייה"
        emptyText="לא נמצאה פנייה כזו."
        rows={shown.map((submission) => {
          const business = businessBySubmissionId.get(submission.id) ?? null;
          return {
            id: submission.id,
            searchKey: `${buildSubmissionSearchKey(submission)} ${(business?.name ?? "").toLowerCase()}`,
            node: (
              <a
                href={buildAdminHref({ view: "submissions", submission: submission.id })}
                className={ROW_LINK}
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-base font-semibold leading-6 text-[#EEF0FF]">
                    {business?.name ??
                      (submission.suggested_business_name?.trim() || submission.submitter_name)}
                  </span>
                  <span className="block text-sm leading-6 text-[#9DA3C8]">
                    {STATUS_LABEL[submission.status as SubmissionStatus] ?? submission.status}
                    {" · "}
                    {new Date(submission.created_at).toLocaleDateString("he-IL")}
                    {isUpdateRequest(submission) ? " · עדכון לכרטיס" : ""}
                    {submission.submitter_type === "resident" ? " · המלצת תושב/ת" : ""}
                  </span>
                </span>
                <span aria-hidden="true" className="text-xl text-[#9DA3C8]">
                  ‹
                </span>
              </a>
            ),
          };
        })}
      />
    </section>
  );
}

function FoldedPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-base font-semibold text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
        {title}
        <span
          aria-hidden="true"
          className="text-xl text-[#9DA3C8] transition-transform group-open:rotate-180"
        >
          ⌄
        </span>
      </summary>
      <div className="space-y-4 border-t border-[rgba(99,108,200,0.18)] p-4">{children}</div>
    </details>
  );
}

function AnalyticsView({
  submissions,
  businesses,
  launchEvents: loadedEvents,
  searchEvents: loadedSearches,
  analyticsRange,
}: {
  submissions: SubmissionRow[];
  businesses: BusinessRow[];
  launchEvents: LaunchEventRow[];
  searchEvents: SearchEventRow[];
  analyticsRange: AnalyticsRangeValue;
}) {
  const allSearches = loadedSearches.filter(
    (event) =>
      typeof event.result_count === "number" &&
      (Boolean(event.query?.trim()) || Boolean(event.selected_category?.trim()))
  );
  const rangeStart = getAnalyticsRangeStartIso(analyticsRange);
  const inRange = <T extends { created_at: string }>(rows: T[]): T[] =>
    rangeStart ? rows.filter((row) => isAfterTimestamp(row.created_at, new Date(rangeStart).getTime())) : rows;
  const launchEvents = inRange(loadedEvents);
  const searchEvents = inRange(allSearches);
  const eventTotals = countEvents(launchEvents);
  const demandGroups = buildDemandGroups(
    submissions.filter((submission) => !isUpdateRequest(submission))
  );
  const reportInput = {
    submissions,
    businesses,
    launchEvents: loadedEvents,
    searchEvents: allSearches,
    demandGroups,
  };
  const healthIssues = buildBusinessHealthIssues(businesses).filter((issue) => issue.count > 0);
  const actions =
    (eventTotals.whatsapp_click ?? 0) +
    (eventTotals.phone_click ?? 0) +
    (eventTotals.waze_click ?? 0) +
    (eventTotals.google_maps_click ?? 0) +
    (eventTotals.website_click ?? 0) +
    (eventTotals.social_click ?? 0);

  return (
    <section aria-label="נתונים" className="space-y-3">
      <AnalyticsRangeTabs active={analyticsRange} />
      <dl className="grid grid-cols-3 gap-2">
        {[
          ["כניסות לעמודי עסק", eventTotals.business_detail_view ?? 0],
          ["פניות לעסקים", actions],
          ["חיפושים באתר", searchEvents.length],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col-reverse justify-end rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-3"
          >
            <dt className="text-sm leading-5 text-[#C3C8E8]">{label}</dt>
            <dd className="text-3xl font-bold text-[#EEF0FF]">{value}</dd>
          </div>
        ))}
      </dl>

      <SmartGrowthInsightsPanel
        insights={buildSmartGrowthInsights({
          businesses,
          launchEvents: loadedEvents,
          searchEvents: allSearches,
        })}
      />

      <FoldedPanel title="עסקים, לפי כניסות ופניות">
        <TopBusinessesList rows={buildTopBusinessActions(launchEvents, businesses)} />
      </FoldedPanel>
      <FoldedPanel title="חיפושים באתר">
        <SearchIntelligenceList
          topSearches={buildTopSearches(searchEvents)}
          zeroResultSearches={buildZeroResultSearches(searchEvents)}
        />
      </FoldedPanel>
      <FoldedPanel title="השבוע מול השבוע שעבר">
        <WoWPanel metrics={buildWoWMetrics(reportInput)} />
      </FoldedPanel>
      <FoldedPanel title="בריאות הכרטיסים">
        <HealthIssuesList issues={healthIssues} />
      </FoldedPanel>
      <FoldedPanel title="כיסוי קטגוריות ושכונות">
        <CategoryCoverageList rows={buildCategoryCoverage(businesses, demandGroups)} />
        <NeighborhoodCoveragePanel rows={buildNeighborhoodCoverage(businesses)} />
      </FoldedPanel>
      <FoldedPanel title="זמן תגובה לפניות">
        <ResponseTimePanel stats={buildResponseTimeStats(submissions)} />
      </FoldedPanel>
      <FoldedPanel title="דוחות להעתקה">
        {[
          ["שבועי", buildWeeklyReport(reportInput)],
          ["חודשי", buildMonthlyReport(reportInput)],
        ].map(([label, text]) => (
          <label key={label} className="block space-y-2 text-base font-semibold text-[#EEF0FF]">
            {label}
            <textarea
              readOnly
              value={text}
              className="min-h-48 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-base font-normal leading-7 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            />
          </label>
        ))}
      </FoldedPanel>
      <FoldedPanel title="ייצוא לאקסל">
        <ExportCsvPanel
          submissionsHref={buildAdminExportHref({ kind: "submissions", analyticsRange })}
          businessesHref={buildAdminExportHref({ kind: "businesses", analyticsRange })}
          launchEventsHref={buildAdminExportHref({ kind: "launch-events", analyticsRange })}
          submissionsCount={submissions.length}
          businessesCount={businesses.length}
          launchEventsCount={launchEvents.length}
        />
      </FoldedPanel>
    </section>
  );
}

function TopBusinessesList({ rows }: { rows: ReadonlyArray<TopBusinessAction> }) {
  if (rows.length === 0) {
    return <EmptyDashboardText text="אין עדיין נתונים בטווח הזה." />;
  }
  return (
    <ol className="space-y-2">
      {rows.slice(0, 10).map((business) => (
        <li key={business.key} className="flex items-center justify-between gap-3 text-base">
          <span className="min-w-0 break-words font-semibold text-[#EEF0FF]">{business.name}</span>
          <span className="shrink-0 text-sm text-[#C3C8E8]">
            {business.views} כניסות · {business.actions} פניות
          </span>
        </li>
      ))}
    </ol>
  );
}

function CategoryCoverageList({ rows }: { rows: ReadonlyArray<CategoryCoverage> }) {
  return (
    <ul className="space-y-2">
      {[...rows]
        .sort((a, b) => a.businessCount - b.businessCount)
        .map((category) => (
          <li key={category.name} className="flex items-center justify-between gap-3 text-base">
            <span className="text-[#EEF0FF]">{category.name}</span>
            <span className="text-[#C3C8E8]">{category.businessCount}</span>
          </li>
        ))}
    </ul>
  );
}

function HealthIssuesList({ issues }: { issues: ReadonlyArray<BusinessHealthIssue> }) {
  if (issues.length === 0) {
    return <EmptyDashboardText text="לא חסר שום פרט שנדרש לאופן השירות של העסק." />;
  }
  return (
    <ul className="space-y-3">
      {issues.map((issue) => (
        <li key={issue.label} className="space-y-1 text-base">
          <p className="font-semibold text-[#EEF0FF]">
            {issue.label}: {issue.count}
          </p>
          <ul className="flex flex-wrap gap-x-4">
            {issue.businesses.slice(0, 8).map((business) => (
              <li key={business.id}>
                <a
                  href={buildAdminHref({ view: "businesses", business: business.id })}
                  className="inline-flex min-h-10 items-center text-[#9AA9FF] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  {business.name}
                </a>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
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

function AdminPerfDiagnostics({
  timings,
}: {
  timings: ReadonlyArray<AdminPerfTiming>;
}) {
  return (
    <section
      aria-label="Admin performance diagnostics"
      className="rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[rgba(45,212,191,0.08)] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold uppercase text-[#2DD4BF]">
            Performance diagnostics
          </p>
          <h2 className="text-base font-semibold text-[#EEF0FF]">
            Server timing snapshot
          </h2>
        </div>
      </div>
      <dl className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {timings.map((timing) => (
          <div
            key={timing.label}
            className="rounded-xl border border-[rgba(238,240,255,0.12)] bg-[#111220] px-3 py-2"
          >
            <dt className="text-sm leading-6 text-[#9DA3C8]">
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

function AnalyticsRangeTabs({ active }: { active: AnalyticsRangeValue }) {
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
            href={buildAdminHref({ view: "analytics", analyticsRange: range })}
            className={`rounded-full px-3 py-1 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${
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

function EmptyDashboardText({ text }: { text: string }) {
  return <p className="text-sm leading-6 text-[#9DA3C8]">{text}</p>;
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
          className={`rounded-xl border p-3 text-sm leading-6 ${toneClasses[insight.tone]}`}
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
      <p className="mt-1 leading-6 text-[#9DA3C8]">{label}</p>
    </div>
  );
}

function ResponseTimePanel({ stats }: { stats: ResponseTimeStats }) {
  const oldestLabel = stats.oldestPendingIso
    ? formatDate(stats.oldestPendingIso)
    : "—";
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 text-sm">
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
      <ul className="space-y-1 text-sm leading-6 text-[#9DA3C8]">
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
    <ul className="space-y-2 text-sm leading-6">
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
          className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm ${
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
    "inline-flex items-center justify-center gap-2 rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-4 py-2 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]";
  return (
    <div className="space-y-3">
      <p className="text-sm leading-6 text-[#9DA3C8]">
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
    .filter((business) => business.views >= 10)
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
      title: "נכנסים לכרטיס, אבל לא פונים",
      evidence: `${lowActionBusiness.name} קיבל השבוע ${lowActionBusiness.views} כניסות ו-${lowActionBusiness.actions} פניות.`,
      recommendation: "כדאי לבדוק שהטלפון והתיאור בכרטיס נכונים.",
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
    (business) =>
      !business.public_whatsapp?.trim() && hasMobilePhone(business.public_phone)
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
        ? `${missingWhatsappCount} עם נייד ובלי וואטסאפ${formatSmartGrowthMissingExamples(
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
      title: "חסר פרט שעוזר לפנות",
      evidence: `מבין העסקים המפורסמים: ${evidenceParts.join(" · ")}.`,
      recommendation: "אפשר לבקש מהעסק אישור ולהוסיף.",
      tone: "amber",
    });
  }

  return insights.slice(0, 5);
}

/** WhatsApp is only missing where there is a mobile number to open it with. */
function hasMobilePhone(phone: string | null): boolean {
  return /^(?:972|0)?5\d{8}$/.test((phone ?? "").replace(/\D/g, ""));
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

    // Opening the page counts. A card that scrolled past in a list doesn't.
    if (event.event_name === "business_detail_view") {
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
    return { text: "—", toneClass: "text-[#9DA3C8]" };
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
        <p className="text-sm font-semibold text-[#9DA3C8]">חיפושים מובילים</p>
        {topSearches.length > 0 ? (
          <ul className="space-y-2">
            {topSearches.slice(0, 6).map((search) => (
              <li
                key={search.label}
                className="rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#111220] px-3 py-2 text-sm leading-6"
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
        <p className="text-sm font-semibold text-[#FBBF24]">ביקושים חסרים במאגר</p>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          מונחים שתושבים חיפשו ולא קיבלו תוצאה. מתאים לגיוס עסקים חדשים.
        </p>
        {zeroResultSearches.length > 0 ? (
          <ul className="space-y-2">
            {zeroResultSearches.slice(0, 5).map((search) => (
              <li
                key={search.label}
                className="rounded-xl border border-[rgba(251,191,36,0.22)] bg-[rgba(251,191,36,0.07)] px-3 py-2 text-sm leading-6"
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

function Shell({
  children,
  loadedAt,
}: {
  children: React.ReactNode;
  loadedAt?: string;
}) {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0D0E1A] text-right text-[#EEF0FF]"
    >
      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl px-4 pb-10 pt-4 sm:px-8"
      >
        <header className="mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h1 className="text-2xl font-semibold leading-tight">ניהול BY+</h1>
          {loadedAt ? <AdminAnalyticsRefresh loadedAt={loadedAt} /> : null}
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

function isOpenCorrectionReport(correction: BusinessCorrectionRow): boolean {
  return correction.status !== "resolved" && correction.status !== "rejected";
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
            <span className={`rounded-full border px-3 py-1 text-sm font-semibold ${statusBadge}`}>
              {statusLabel}
            </span>
            <span className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-1 text-sm font-medium text-[#9DA3C8]">
              {typeLabel}
            </span>
          </div>
          <h3 className="break-words text-lg font-semibold leading-7 text-[#EEF0FF]">
            {businessName}
          </h3>
          <p className="break-all text-sm text-[#9DA3C8]">
            slug: {businessSlug} · נשלח: {formatDate(correction.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <a
            href={publicBusinessPath}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.08)] px-3 py-2 text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            כרטיס ציבורי
          </a>
          {business ? (
            <a
              href={buildAdminHref({ view: "businesses", business: business.id })}
              className="rounded-xl border border-[rgba(99,108,200,0.35)] bg-[#1C1E33] px-3 py-2 text-[#9AA9FF] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            >
              לפתוח את הכרטיס
            </a>
          ) : null}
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
            className={`rounded-full border px-3 py-1 text-sm font-semibold ${statusBadge}`}
          >
            {statusLabel}
          </span>
          <span className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-1 text-sm font-medium text-[#9DA3C8]">
            {submitterLabel}
          </span>
          {isResidentRecommendation ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.35)] bg-[rgba(251,191,36,0.1)] px-3 py-1 text-sm font-medium text-[#FBBF24]">
              לא פנייה רשמית של בעל העסק
            </span>
          ) : null}
        </div>
        <time
          className="text-sm text-[#9DA3C8]"
          dateTime={submission.created_at}
        >
          תאריך פנייה: {formatDate(submission.created_at)}
        </time>
      </header>

      <section className="rounded-2xl border border-[rgba(79,111,232,0.22)] bg-[#111220] p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-[#4F6FE8]">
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
          <span className="rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-3 py-1 text-sm font-semibold text-[#2DD4BF]">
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
        <section className="space-y-1 rounded-xl border border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] p-3 text-sm leading-6 text-[#FBBF24]">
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
            <div className="rounded-xl border border-[rgba(79,111,232,0.22)] bg-[rgba(79,111,232,0.08)] px-3 py-2 text-sm leading-6 text-[#9DA3C8]">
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
              <h3 className="text-sm font-semibold text-[#9DA3C8]">
                {isResidentRecommendation
                  ? "טיוטת עסק מתוך המלצה זו"
                  : "עסק חדש מתוך פנייה זו"}
              </h3>
              <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] px-3 py-2 text-sm leading-6 text-[#9DA3C8]">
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
              <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] px-3 py-2 text-sm leading-6 text-[#9DA3C8]">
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

      <footer className="space-y-1 border-t border-[rgba(99,108,200,0.18)] pt-3 text-sm text-[#9DA3C8]">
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
        <h3 className="text-sm font-semibold text-[#FDE68A]">{headerText}</h3>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#EEF0FF]">{business.name}</p>
          <p className="text-sm text-[#9DA3C8]">טיוטה היסטורית · slug: {business.slug}</p>
        </div>
        <p className="text-sm leading-6 text-[#D7D9EA]">
          הרשומה נשמרה לאודיט ואינה מופיעה ברשימת הטיוטות הפעילות או באתר הציבורי.
        </p>
        {mergedTarget ? (
          <a
            href={buildBusinessUrl(mergedTarget.slug)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex text-sm font-semibold text-[#5DE5D2] underline underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            פתחו את כרטיס היעד: {mergedTarget.name}
          </a>
        ) : business.merge_target_business_id ? (
          <p className="text-sm text-[#9DA3C8]">מזהה עסק היעד: {business.merge_target_business_id}</p>
        ) : null}
        {business.duplicate_merge_note ? (
          <p className="rounded-lg bg-[#111220] px-3 py-2 text-sm leading-6 text-[#D7D9EA]">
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
      <h3 className="text-sm font-semibold text-[#9DA3C8]">{headerText}</h3>

      <div className="space-y-1">
        <p className="text-base font-semibold text-[#EEF0FF]">{business.name}</p>
        <p className="text-sm text-[#9DA3C8]">
          קטגוריה: {business.category} · slug: {business.slug}
        </p>
        {(() => {
          // Step 1.15: show the exact destination string we'd hand to Waze /
          // Google Maps so admin can sanity-check it before publishing.
          const navTarget = buildBusinessLocationQuery(business);
          if (!navTarget && states.hasLocation !== "missing") {
            return (
              <p className="text-sm text-[#9DA3C8]">
                יעד ניווט: לא נדרש לאופן השירות
              </p>
            );
          }
          if (!navTarget) {
            return (
              <p className="text-sm text-[#FBBF24]">
                יעד ניווט: חסר (אין כתובת או אזור)
              </p>
            );
          }
          return (
            <p className="text-sm text-[#9DA3C8]">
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

      {showFounderBadges ? (
        <div className="flex flex-wrap gap-2">
          {business.is_founder_business ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-sm font-semibold text-[#FBBF24]">
              עסק מייסד
            </span>
          ) : null}
          {business.founder_position !== null ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.06)] px-3 py-1 text-sm font-medium text-[#FBBF24]">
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
            <p className="rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-sm leading-6 text-[#9DA3C8]">
              הטבת השקה: {business.launch_benefit_text}
            </p>
          ) : null}

          <div className="space-y-2">
            <p
              className={`text-sm font-semibold ${
                ready ? "text-[#2DD4BF]" : "text-[#FBBF24]"
              }`}
            >
              {ready
                ? "כל הפרטים הנדרשים קיימים. הפרסום בהחלטה ידנית."
                : "חסר מידע לפרסום"}
            </p>
            <ul className="space-y-1 text-sm leading-6">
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
              <p className="text-sm leading-6 text-[#FBBF24]">
                פריטים חסרים: {missingLabels.join(", ")}
              </p>
            ) : null}
          </div>

          {!ready ? (
            <CopyVerificationMessageButton businessName={business.name} />
          ) : null}

          {publicationNotes.length > 0 ? (
            <div className="space-y-1 rounded-xl border border-[rgba(251,191,36,0.28)] bg-[rgba(251,191,36,0.08)] p-3 text-sm leading-6 text-[#FBBF24]">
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
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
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

      {isPublished ? (
      <details className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]">
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            קישור וטקסט לשיתוף
          </summary>
          <div className="space-y-3 border-t border-[rgba(99,108,200,0.18)] p-3">
        <div className="min-w-0 space-y-1">
          <a
            href={businessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-sm font-medium text-[#2DD4BF] underline decoration-[rgba(45,212,191,0.35)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            {businessUrl}
          </a>
        </div>
        <div className="space-y-2">
          <label
            className="block text-sm font-semibold text-[#9DA3C8]"
            htmlFor={`partner-share-text-${business.id}`}
          >
            טקסט שיתוף ללקוחות
          </label>
          <textarea
            id={`partner-share-text-${business.id}`}
            readOnly
            value={partnerShareText}
            className="min-h-28 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.22)] bg-[#0D0E1A] px-3 py-2 text-sm leading-6 text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          />
        </div>
        <a
          href={partnerWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex justify-center rounded-xl border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.1)] px-4 py-2.5 text-sm font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        >
          שתף ללקוחות בוואטסאפ
        </a>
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
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#FCA5A5] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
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
    <div className="space-y-1 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-sm leading-6">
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
      <p className="text-[#9DA3C8]">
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
    <div className="space-y-1 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-sm leading-6">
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
      <dt className="min-w-[7rem] shrink-0 text-sm font-semibold text-[#9DA3C8]">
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
