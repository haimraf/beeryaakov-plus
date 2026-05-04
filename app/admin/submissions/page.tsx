import { createClient } from "@supabase/supabase-js";

import BusinessEditForm from "@/components/admin/business-edit-form";
import CopyVerificationMessageButton from "@/components/admin/copy-verification-message-button";
import {
  ArchiveBusinessForm,
  DeleteBusinessDraftForm,
  RestoreBusinessForm,
  UnpublishBusinessForm,
} from "@/components/admin/business-lifecycle-forms";
import CreateBusinessDraftForm from "@/components/admin/create-business-draft-form";
import DeleteSubmissionForm from "@/components/admin/delete-submission-form";
import PublishBusinessForm from "@/components/admin/publish-business-form";
import SubmissionManagementForm from "@/components/admin/submission-management-form";
import {
  BUSINESS_STATUS_LABEL,
  PUBLIC_BUSINESS_SELECT,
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
import { buildBusinessLocationQuery } from "@/lib/navigation-links";
import {
  SERVICE_AREA_TYPE_LABEL,
  SERVICE_MODE_LABEL,
  normalizeServiceAreaType,
  normalizeServiceMode,
} from "@/lib/service-area";

// אדמין — לעולם לא לשמור בקאש, צריך לבדוק טוקן בכל בקשה.
export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = {
  token?: string | string[];
  status?: string | string[];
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

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const tokenParam =
    typeof params.token === "string" ? params.token.trim() : "";
  const rawStatus =
    typeof params.status === "string" ? params.status.trim() : "all";
  const statusFilter: SubmissionFilterValue = isSubmissionFilterValue(rawStatus)
    ? rawStatus
    : "all";
  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";

  // טוקן חייב להיות מוגדר בסביבה ולהתאים בדיוק לערך שנשלח. אחרת — אין גישה,
  // לא טוענים נתונים, ולא חושפים אם הסיבה היא טוקן חסר/חסום או הגדרה חסרה.
  const hasAccess =
    expectedToken.length > 0 &&
    tokenParam.length > 0 &&
    tokenParam === expectedToken;

  if (!hasAccess) {
    return (
      <Shell>
        <AccessDenied />
      </Shell>
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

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

  // Aggregate counts for the top counters strip. We pull only the `status`
  // column with a generous limit so the totals reflect the full dataset
  // rather than just the 100 most recent submissions shown below.
  const { data: submissionStatusRows } = await supabase
    .from("business_submissions")
    .select("status")
    .limit(2000);
  const submissionTotals = countByStatus(
    (submissionStatusRows ?? []) as Array<{ status: string }>
  );
  const totalSubmissions = (submissionStatusRows ?? []).length;

  // Same idea for businesses. If SQL 003 hasn't run yet, this fails silently
  // and we fall back to zeros so the admin UI still works for submissions.
  const { data: businessStatusRows } = await supabase
    .from("businesses")
    .select("status")
    .limit(2000);
  const businessTotals = countByStatus(
    (businessStatusRows ?? []) as Array<{ status: string }>
  );
  const totalBusinesses = (businessStatusRows ?? []).length;

  // Apply status filter to the displayed submissions list. The full counts
  // above are unaffected so admins always see the dataset shape.
  const submissionsQuery = supabase
    .from("business_submissions")
    .select(
      "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,service_area_type,service_mode,service_area_note,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
    )
    .order("created_at", { ascending: false })
    .limit(100);
  const { data, error } =
    statusFilter === "all"
      ? await submissionsQuery
      : await submissionsQuery.eq("status", statusFilter);

  if (error) {
    return (
      <Shell>
        <FetchError />
      </Shell>
    );
  }

  const submissions = (data ?? []) as SubmissionRow[];

  // Step 1.12: also fetch any business drafts/published rows that originate
  // from these submissions, so we can show draft state inside each card.
  // If the businesses table does not exist yet (SQL 003 not run), this fails
  // silently and the admin still sees submissions normally.
  const submissionIds = submissions.map((submission) => submission.id);
  let businessBySubmissionId = new Map<string, BusinessRow>();
  if (submissionIds.length > 0) {
    const { data: businessRows } = await supabase
      .from("businesses")
      .select(PUBLIC_BUSINESS_SELECT)
      .in("source_submission_id", submissionIds);
    if (businessRows) {
      businessBySubmissionId = new Map(
        (businessRows as BusinessRow[])
          .filter((row) => row.source_submission_id !== null)
          .map((row) => [row.source_submission_id as string, row])
      );
    }
  }

  return (
    <Shell>
      <CountersStrip
        submissionTotals={submissionTotals}
        totalSubmissions={totalSubmissions}
        businessTotals={businessTotals}
        totalBusinesses={totalBusinesses}
      />

      <FilterStrip token={tokenParam} active={statusFilter} />

      {submissions.length === 0 ? (
        <EmptyState filter={statusFilter} />
      ) : (
        <ul
          className="mx-auto max-w-4xl space-y-4"
          aria-label="פניות הצטרפות"
        >
          {submissions.map((submission) => (
            <li key={submission.id}>
              <SubmissionCard
                submission={submission}
                token={tokenParam}
                business={businessBySubmissionId.get(submission.id) ?? null}
              />
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

function countByStatus(rows: ReadonlyArray<{ status: string }>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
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
          <h2 className="text-sm font-semibold text-[#EEF0FF]">עסקים במאגר</h2>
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
  token,
  active,
}: {
  token: string;
  active: SubmissionFilterValue;
}) {
  // We build the URL by hand so the token query stays paired with the status
  // filter. Using <a> (server-side rendered) keeps the page a clean RSC.
  const buildHref = (value: SubmissionFilterValue): string => {
    const params = new URLSearchParams();
    params.set("token", token);
    if (value !== "all") {
      params.set("status", value);
    }
    return `/admin/submissions?${params.toString()}`;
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

function SubmissionCard({
  submission,
  token,
  business,
}: {
  submission: SubmissionRow;
  token: string;
  business: BusinessRow | null;
}) {
  const statusKey = submission.status as SubmissionStatus;
  const submitterKey = submission.submitter_type as SubmitterType;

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
    business?.status === "published" ? "עסק שפורסם" : "כרטיס לטיפול";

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
              {submission.contact_info}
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
          <Field label="שם" value={submission.submitter_name} />
          <Field label="פרטי קשר" value={submission.contact_info} />
          <Field
            label="פירוט / המלצה"
            value={submission.request_details}
            multiline
          />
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

      {submission.submitter_type === "business" ? (
        <details
          aria-label="פרטי עסק (אופציונלי)"
          className="group rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220]"
        >
          <summary className="cursor-pointer list-none rounded-xl px-3 py-2 text-sm font-semibold text-[#9DA3C8] transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            <span className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            פרטי עסק (אופציונלי)
          </summary>
          <dl className="space-y-2 border-t border-[rgba(99,108,200,0.18)] p-3 text-sm leading-7">
            <div className="rounded-xl border border-[rgba(79,111,232,0.22)] bg-[rgba(79,111,232,0.08)] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
              מידע שנשלח בטופס — לא מוצג לציבור עד אישור.
            </div>
            <Field label="כתובת" value={submission.business_address} />
            <Field label="אזור / שכונה" value={submission.neighborhood} />
            <Field
              label="סוג מיקום / שירות"
              value={formatSubmissionServiceAreaType(
                submission.service_area_type
              )}
            />
            <Field
              label="אופן שירות"
              value={formatSubmissionServiceMode(submission.service_mode)}
            />
            <Field
              label="הערת שירות לאזור"
              value={submission.service_area_note}
              multiline
            />
            <Field label="טלפון לפרסום" value={submission.public_phone} />
            <Field label="וואטסאפ לפרסום" value={submission.public_whatsapp} />
            <Field
              label="שעות פעילות"
              value={submission.opening_hours_text}
              multiline
            />
            <Field label="אתר אינטרנט" value={submission.website_url} link />
            <Field
              label="פייסבוק / אינסטגרם"
              value={submission.social_url}
              link
            />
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
            token={token}
            initialStatus={submission.status}
            initialNotes={submission.admin_notes}
          />
          <DeleteSubmissionForm submissionId={submission.id} token={token} />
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
                token={token}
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
        <BusinessDraftSection business={business} token={token} />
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
 * No duplicated headers. No "מוכן לפרסום" message when already published.
 * No publish button outside of draft state.
 */
function BusinessDraftSection({
  business,
  token,
}: {
  business: BusinessRow;
  token: string;
}) {
  const isDraft = business.status === "draft";
  const isPublished = business.status === "published";
  const isArchived = business.status === "archived";

  const headerText = isPublished
    ? "העסק פורסם באתר"
    : isArchived
      ? "העסק בארכיון"
      : isDraft
        ? "טיוטת עסק נוצרה"
        : `סטטוס: ${
            BUSINESS_STATUS_LABEL[business.status as BusinessStatus] ??
            business.status
          }`;

  const showFounderBadges =
    business.is_founder_business || business.founder_position !== null;

  const { checks, ready } = computeReadiness(business);
  const missingLabels = READINESS_KEYS.filter((key) => !checks[key]).map(
    (key) => READINESS_LABELS[key]
  );
  const publicationNotes = getPublicationNotes(business);

  return (
    <section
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

      {showFounderBadges ? (
        <div className="flex flex-wrap gap-2">
          {business.is_founder_business ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.12)] px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              מצטרף ראשון
            </span>
          ) : null}
          {business.founder_position !== null ? (
            <span className="rounded-full border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.06)] px-3 py-1 text-xs font-medium text-[#FBBF24]">
              מיקום בין 50 הראשונים: #{business.founder_position}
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
              {ready ? "מוכן לפרסום" : "חסר מידע לפרסום"}
            </p>
            <ul className="space-y-1 text-xs leading-6">
              {READINESS_KEYS.map((key) => (
                <li
                  key={key}
                  className={`flex items-center gap-2 ${
                    checks[key] ? "text-[#9DA3C8]" : "text-[#FBBF24]"
                  }`}
                >
                  <span aria-hidden="true">{checks[key] ? "✓" : "•"}</span>
                  <span>{READINESS_LABELS[key]}</span>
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
              token={token}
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
            <BusinessEditForm business={business} token={token} />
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
          <UnpublishBusinessForm businessId={business.id} token={token} />
        ) : null}
        {!isArchived ? (
          <ArchiveBusinessForm businessId={business.id} token={token} />
        ) : null}
        {isArchived ? (
          <RestoreBusinessForm businessId={business.id} token={token} />
        ) : null}
        {isDraft ? (
          <DeleteBusinessDraftForm businessId={business.id} token={token} />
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
  return normalized ? SERVICE_MODE_LABEL[normalized] : null;
}

function getPublicationNotes(business: BusinessRow): string[] {
  const notes: string[] = [];
  const address = business.address?.trim() ?? "";
  const neighborhood = business.neighborhood?.trim() ?? "";
  const hours = business.opening_hours_text?.trim() ?? "";

  if (address.length === 0 && neighborhood.length > 0) {
    notes.push("יש אזור בלי כתובת מדויקת. זה בסדר לעסק שירות, אבל כדאי לוודא שזה מכוון.");
  }

  if (/בתיאום|תיאום|בתאום/.test(hours)) {
    notes.push("השעות הן “בתיאום מראש”. ודא שזה מתאים לפני פרסום.");
  }

  if (/רמלה|לוד|ראשון|נס ציונה|רחובות/.test(address) && !/באר יעקב/.test(address)) {
    notes.push("הכתובת נראית מחוץ לבאר יעקב. ודא שזה עסק רלוונטי לעיר או שירות לתושבי באר יעקב.");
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
