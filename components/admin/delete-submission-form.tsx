"use client";

import { useActionState, type FormEvent } from "react";

import {
  deleteSubmissionFromForm,
  type DeleteSubmissionResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<DeleteSubmissionResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "הפנייה כבר לא נמצאה.",
  published_exists:
    "לפנייה הזו יש עסק שכבר פורסם באתר. קודם בטלו פרסום או העבירו לארכיון, ואז מחקו.",
  db: "המחיקה נכשלה. נסו שוב בעוד רגע.",
};

type Props = {
  submissionId: string;
  token: string;
};

export default function DeleteSubmissionForm({ submissionId, token }: Props) {
  const [state, formAction, isPending] = useActionState<
    DeleteSubmissionResult | null,
    FormData
  >(deleteSubmissionFromForm, null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "למחוק את הפנייה לגמרי מלוח הבקרה? אם יש טיוטת עסק לא מפורסמת היא תימחק גם. אי אפשר לשחזר את הפעולה הזו."
      )
    ) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="space-y-2 rounded-xl border border-[rgba(239,68,68,0.28)] bg-[rgba(239,68,68,0.06)] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="submission_id" value={submissionId} />
      <AdminReturnToInput />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl border border-[rgba(239,68,68,0.5)] bg-[rgba(239,68,68,0.12)] px-3 py-2 text-sm font-semibold text-[#FCA5A5] transition hover:bg-[rgba(239,68,68,0.2)] focus:outline-none focus:ring-2 focus:ring-[#FCA5A5] focus:ring-offset-2 focus:ring-offset-[#161728] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "מוחק..." : "מחק פנייה"}
        </button>
        <ActionStatus state={state} isPending={isPending} />
      </div>
      <details className="group">
        <summary className="cursor-pointer list-none text-xs font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 focus:outline-none focus:ring-2 focus:ring-[#FCA5A5]">
          מה מחיקה עושה?
        </summary>
        <p className="pt-2 text-xs leading-6 text-[#9DA3C8]">
          מוחק את הפנייה הזו מלוח הבקרה לגמרי. מתאים לפניות בדיקה, כפילויות או
          מידע שלא צריך לשמור. אם קיימת טיוטת עסק לא מפורסמת, היא תימחק יחד
          איתה.
        </p>
      </details>
    </form>
  );
}

function ActionStatus({
  state,
  isPending,
}: {
  state: DeleteSubmissionResult | null;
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
        הפנייה נמחקה מלוח הבקרה.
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
