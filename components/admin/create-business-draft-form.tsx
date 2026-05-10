"use client";

import { useActionState } from "react";

import {
  createBusinessDraftFromSubmissionFromForm,
  type CreateBusinessDraftResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<CreateBusinessDraftResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "הפנייה לא נמצאה.",
  not_approved: "אפשר ליצור טיוטת עסק רק מפנייה במצב 'אושר'.",
  already_exists: "כבר קיימת טיוטת עסק לפנייה הזו.",
  db: "יצירת הטיוטה נכשלה. נסו שוב.",
};

type Props = {
  submissionId: string;
  token: string;
};

export default function CreateBusinessDraftForm({ submissionId, token }: Props) {
  const [state, formAction, isPending] = useActionState<
    CreateBusinessDraftResult | null,
    FormData
  >(createBusinessDraftFromSubmissionFromForm, null);

  return (
    <form
      action={formAction}
      className="space-y-2 rounded-xl border border-[rgba(45,212,191,0.25)] bg-[rgba(45,212,191,0.06)] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="submission_id" value={submissionId} />
      <AdminReturnToInput />

      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#EEF0FF]">
          צור טיוטת עסק
        </p>
        <p className="text-xs leading-6 text-[#9DA3C8]">
          זה עדיין לא מפרסם את העסק באתר. זה רק יוצר כרטיס פנימי שאפשר לערוך,
          להשלים ולפרסם רק כשאתה מוכן.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#2DD4BF] px-3 py-2 text-sm font-semibold text-[#0D0E1A] shadow-sm transition hover:bg-[#5DE5D2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "יוצר..." : "צור טיוטת עסק"}
        </button>
        <ActionStatus state={state} isPending={isPending} />
      </div>
    </form>
  );
}

function ActionStatus({
  state,
  isPending,
}: {
  state: CreateBusinessDraftResult | null;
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
        טיוטה נוצרה.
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
