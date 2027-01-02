/**
 * What is waiting for the admin right now, in the order it should be handled.
 *
 * Pure functions only: the page hands in rows it already loaded, and the tests
 * hand in invented ones.
 */

/** `/join?intent=business-update` opens the message with the card's slug in brackets. */
const UPDATE_FORM_PREFIX = /^עדכון פרטים עבור:[^\n]*\(([^()\s]+)\)\s*$/m;
const UPDATE_FREE_TEXT_PREFIX = /^\s*עדכון (?:ל|ה)?כרטיס/;
const BUSINESS_PATH = /\/business\/([^\s)/?#]+)/;

const DAY_MS = 24 * 60 * 60 * 1000;

type SubmissionLike = {
  id: string;
  created_at: string;
  status: string;
  submitter_type: string;
  request_details: string;
};

type BusinessLike = {
  id: string;
  slug: string;
  status: string;
  source_submission_id: string | null;
  created_at: string;
};

type CorrectionLike = { id: string; created_at: string; status: string };

/** True when the sender asks to change a card that already exists. */
export function isUpdateRequest(
  submission: Pick<SubmissionLike, "request_details">
): boolean {
  const text = submission.request_details ?? "";
  return UPDATE_FORM_PREFIX.test(text) || UPDATE_FREE_TEXT_PREFIX.test(text);
}

/** The existing card an update request is about, or null when it can't be told. */
export function findUpdatedBusiness<T extends Pick<BusinessLike, "slug">>(
  submission: Pick<SubmissionLike, "request_details">,
  businesses: ReadonlyArray<T>
): T | null {
  if (!isUpdateRequest(submission)) return null;
  const text = submission.request_details;
  const slug =
    UPDATE_FORM_PREFIX.exec(text)?.[1] ?? BUSINESS_PATH.exec(text)?.[1] ?? null;
  return slug
    ? (businesses.find((business) => business.slug === slug) ?? null)
    : null;
}

export type WorkItem<S, B, C> =
  | { kind: "correction"; key: string; since: string; correction: C }
  | { kind: "update"; key: string; since: string; submission: S; business: B | null }
  | { kind: "new"; key: string; since: string; submission: S }
  | { kind: "approved"; key: string; since: string; submission: S }
  | { kind: "draft"; key: string; since: string; submission: S | null; business: B }
  | { kind: "needs_info"; key: string; since: string; submission: S };

const KIND_ORDER: Record<WorkItem<unknown, unknown, unknown>["kind"], number> = {
  correction: 0,
  new: 1,
  update: 1,
  approved: 2,
  draft: 2,
  needs_info: 3,
};

export function buildWorklist<
  S extends SubmissionLike,
  B extends BusinessLike,
  C extends CorrectionLike,
>(input: {
  submissions: ReadonlyArray<S>;
  businesses: ReadonlyArray<B>;
  corrections: ReadonlyArray<C>;
}): WorkItem<S, B, C>[] {
  const { submissions, businesses, corrections } = input;
  const items: WorkItem<S, B, C>[] = [];
  const submissionById = new Map(submissions.map((row) => [row.id, row]));
  const linkedSubmissionIds = new Set(
    businesses.map((business) => business.source_submission_id)
  );

  for (const correction of corrections) {
    if (correction.status === "resolved" || correction.status === "rejected") continue;
    items.push({ kind: "correction", key: correction.id, since: correction.created_at, correction });
  }

  for (const submission of submissions) {
    const base = { key: submission.id, since: submission.created_at, submission };
    if (submission.status === "needs_info") {
      items.push({ kind: "needs_info", ...base });
    } else if (submission.status === "pending") {
      items.push(
        isUpdateRequest(submission)
          ? { kind: "update", ...base, business: findUpdatedBusiness(submission, businesses) }
          : { kind: "new", ...base }
      );
    } else if (
      submission.status === "approved" &&
      !linkedSubmissionIds.has(submission.id) &&
      !isUpdateRequest(submission)
    ) {
      items.push({ kind: "approved", ...base });
    }
  }

  for (const business of businesses) {
    if (business.status !== "draft") continue;
    const submission = business.source_submission_id
      ? (submissionById.get(business.source_submission_id) ?? null)
      : null;
    // A rejected request isn't waiting for anything, even if a draft was left behind.
    if (submission?.status === "rejected") continue;
    items.push({ kind: "draft", key: business.id, since: business.created_at, submission, business });
  }

  return items.sort(
    (a, b) =>
      KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
      new Date(a.since).getTime() - new Date(b.since).getTime()
  );
}

/** "היום", "מאתמול", "3 ימים", "5 חודשים". */
export function formatWaiting(sinceIso: string, now = Date.now()): string {
  const since = new Date(sinceIso).getTime();
  if (!Number.isFinite(since)) return "";
  const days = Math.floor((now - since) / DAY_MS);
  if (days < 1) return "היום";
  if (days === 1) return "מאתמול";
  if (days < 31) return `${days} ימים`;
  const months = Math.floor(days / 30);
  return months === 1 ? "חודש" : months === 2 ? "חודשיים" : `${months} חודשים`;
}

export const STALE_REVIEW_DAYS = 60;

export function isReviewStale(
  lastReviewedAt: string | null,
  now = Date.now()
): boolean {
  const time = lastReviewedAt ? new Date(lastReviewedAt).getTime() : NaN;
  return !Number.isFinite(time) || now - time >= STALE_REVIEW_DAYS * DAY_MS;
}

/** Everything a card can be found by, including its current name and address on the site. */
export function buildBusinessSearchKey(
  business: {
    name: string;
    slug: string;
    category: string;
    neighborhood: string | null;
    address: string | null;
    public_phone: string | null;
    public_whatsapp: string | null;
  },
  submission: { submitter_name: string; suggested_business_name: string | null } | null
): string {
  return [
    business.name,
    business.slug,
    business.category,
    business.neighborhood,
    business.address,
    business.public_phone,
    business.public_phone?.replace(/\D/g, ""),
    business.public_whatsapp,
    submission?.submitter_name,
    submission?.suggested_business_name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
