import { createClient } from "@supabase/supabase-js";

import CreateBusinessDraftForm from "@/components/admin/create-business-draft-form";
import PublishBusinessForm from "@/components/admin/publish-business-form";
import SubmissionManagementForm from "@/components/admin/submission-management-form";
import {
  BUSINESS_STATUS_LABEL,
  computeReadiness,
  READINESS_LABELS,
  type BusinessRow,
  type BusinessStatus,
  type ReadinessChecks,
} from "@/lib/businesses";

// אדמין — לעולם לא לשמור בקאש, צריך לבדוק טוקן בכל בקשה.
export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = { token?: string | string[] };

type SubmitterType = "resident" | "business";
type SubmissionStatus = "pending" | "needs_info" | "approved" | "rejected";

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

  const { data, error } = await supabase
    .from("business_submissions")
    .select(
      "id,created_at,updated_at,status,submitter_type,submitter_name,contact_info,request_details,suggested_business_name,suggested_category,city,source,consent_given,admin_notes,business_address,neighborhood,public_phone,public_whatsapp,opening_hours_text,website_url,social_url"
    )
    .order("created_at", { ascending: false })
    .limit(100);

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
      .select(
        "id,created_at,updated_at,source_submission_id,name,slug,category,description,city,address,neighborhood,public_phone,public_whatsapp,opening_hours_text,website_url,social_url,status,is_founder_business,founder_position,launch_benefit_text,verified_at,published_at,last_reviewed_at,admin_notes"
      )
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
      {submissions.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2" aria-label="פניות הצטרפות">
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

function EmptyState() {
  return (
    <div className="rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] px-5 py-12 text-center">
      <p className="text-base leading-7 text-[#9DA3C8]">
        עדיין אין פניות להצגה.
      </p>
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

  return (
    <article className="space-y-4 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)]">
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

      <dl className="space-y-2 text-sm leading-7">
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

      {submission.submitter_type === "business" ? (
        <section
          aria-label="פרטי עסק (אופציונלי)"
          className="space-y-2 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-3"
        >
          <h3 className="text-xs font-semibold text-[#9DA3C8]">
            פרטי עסק (אופציונלי)
          </h3>
          <dl className="space-y-2 text-sm leading-7">
            <Field label="כתובת" value={submission.business_address} />
            <Field label="אזור / שכונה" value={submission.neighborhood} />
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
        </section>
      ) : null}

      <section
        aria-label="ניהול פנייה"
        className="space-y-2 border-t border-[rgba(99,108,200,0.18)] pt-3"
      >
        <h3 className="text-xs font-semibold text-[#9DA3C8]">ניהול פנייה</h3>
        <SubmissionManagementForm
          submissionId={submission.id}
          token={token}
          initialStatus={submission.status}
          initialNotes={submission.admin_notes}
        />
      </section>

      {(() => {
        // Step 1.12 cleanup: only business submitters with a name can produce
        // a draft. Resident submissions never show "צור טיוטת עסק" — they
        // get a manual-handling note instead.
        const isApproved = submission.status === "approved";
        const isBusinessSubmitter = submission.submitter_type === "business";
        const hasBusinessName =
          (submission.suggested_business_name?.trim().length ?? 0) > 0;
        const noExistingBusiness = business === null;

        if (isApproved && noExistingBusiness && isBusinessSubmitter && hasBusinessName) {
          return (
            <section
              aria-label="יצירת טיוטת עסק"
              className="space-y-2 border-t border-[rgba(99,108,200,0.18)] pt-3"
            >
              <h3 className="text-xs font-semibold text-[#9DA3C8]">
                עסק חדש מתוך פנייה זו
              </h3>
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
      </div>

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
        Draft-only UI: launch benefit text, readiness checklist, missing-items
        summary, and the publish button. Published/archived rows show only the
        header + identity + founder badges above.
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

          {ready ? (
            <PublishBusinessForm
              businessId={business.id}
              token={token}
              ready={ready}
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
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
