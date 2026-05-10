"use client";

import { useActionState } from "react";

import {
  updateSubmissionFromForm,
  type UpdateSubmissionResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const STATUS_OPTIONS = [
  { value: "pending", label: "ממתין" },
  { value: "needs_info", label: "צריך השלמה" },
  { value: "approved", label: "אושר" },
  { value: "rejected", label: "נדחה" },
] as const;

const STATUS_HELP: Record<(typeof STATUS_OPTIONS)[number]["value"], string> = {
  pending: "פנייה חדשה שעוד לא בדקת. לא עושה כלום באתר הציבורי.",
  needs_info: "חסר מידע או צריך לחזור לאדם/לעסק. עדיין לא מופיע באתר.",
  approved: "הפנייה טובה. עכשיו אפשר ליצור ממנה טיוטת עסק פנימית.",
  rejected: "לא ממשיכים עם הפנייה כרגע. זה לא מוחק אותה, רק מסמן שהיא נדחתה.",
};

const FAILURE_LABEL: Record<
  Extract<UpdateSubmissionResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  invalid: "ערכים לא תקינים. בדקו את הסטטוס.",
  config: "חסר חיבור מאובטח לשרת. פנו למנהל המערכת.",
  db: "שמירה נכשלה. נסו שוב בעוד רגע.",
};

type Props = {
  submissionId: string;
  token: string;
  initialStatus: string;
  initialNotes: string | null;
};

export default function SubmissionManagementForm({
  submissionId,
  token,
  initialStatus,
  initialNotes,
}: Props) {
  const [state, formAction, isPending] = useActionState<
    UpdateSubmissionResult | null,
    FormData
  >(updateSubmissionFromForm, null);

  const initialStatusSafe = STATUS_OPTIONS.some(
    (option) => option.value === initialStatus
  )
    ? (initialStatus as (typeof STATUS_OPTIONS)[number]["value"])
    : "pending";

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="id" value={submissionId} />
      <AdminReturnToInput />

      <details className="group rounded-xl border border-[rgba(79,111,232,0.25)] bg-[rgba(79,111,232,0.08)]">
        <summary className="cursor-pointer list-none px-3 py-2 text-xs font-semibold text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
          <span className="mr-1 inline-block transition-transform group-open:rotate-90">
            ▸
          </span>
          מה הסטטוס עושה?
        </summary>
        <p className="border-t border-[rgba(99,108,200,0.18)] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
          זה סימון פנימי בשבילך. שינוי סטטוס לא מפרסם עסק ולא מוחק עסק. רק
          סטטוס “אושר” מאפשר ליצור טיוטת עסק להמשך עבודה.
        </p>
      </details>

      <div className="space-y-1">
        <label
          className="block text-xs font-semibold text-[#9DA3C8]"
          htmlFor={`status-${submissionId}`}
        >
          סטטוס
        </label>
        <select
          id={`status-${submissionId}`}
          name="status"
          defaultValue={initialStatusSafe}
          disabled={isPending}
          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <details className="group pt-2">
          <summary className="cursor-pointer list-none text-xs font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
            פירוט הסטטוסים
          </summary>
          <ul className="space-y-1 pt-2 text-xs leading-6 text-[#9DA3C8]">
            {STATUS_OPTIONS.map((option) => (
              <li key={option.value}>
                <strong className="text-[#EEF0FF]">{option.label}:</strong>{" "}
                {STATUS_HELP[option.value]}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="space-y-1">
        <label
          className="block text-xs font-semibold text-[#9DA3C8]"
          htmlFor={`notes-${submissionId}`}
        >
          הערות אדמין
        </label>
        <textarea
          id={`notes-${submissionId}`}
          name="admin_notes"
          defaultValue={initialNotes ?? ""}
          disabled={isPending}
          placeholder="רישום פנימי בשבילך. לא מוצג למבקרי האתר."
          className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "שומר..." : "שמור שינויים"}
        </button>

        <FormStatus state={state} isPending={isPending} />
      </div>
    </form>
  );
}

function FormStatus({
  state,
  isPending,
}: {
  state: UpdateSubmissionResult | null;
  isPending: boolean;
}) {
  if (isPending || state === null) {
    return null;
  }

  if (state.ok) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="text-xs font-medium text-[#2DD4BF]"
      >
        השינויים נשמרו.
      </p>
    );
  }

  return (
    <p
      role="status"
      aria-live="polite"
      className="text-xs font-medium text-[#FCA5A5]"
    >
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}
