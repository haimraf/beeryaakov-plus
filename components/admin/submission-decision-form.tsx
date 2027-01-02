"use client";

import { useActionState } from "react";

import {
  updateSubmissionFromForm,
  type UpdateSubmissionResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<UpdateSubmissionResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "החיבור לניהול פג. נכנסים שוב מהקישור השמור, וההערה תצטרך להיכתב מחדש.",
  invalid: "לא נבחרה החלטה. נסו שוב.",
  config: "חסר חיבור מאובטח לשרת.",
  db: "השמירה נכשלה. נסו שוב בעוד רגע.",
};

type Props = {
  submissionId: string;
  initialNotes: string | null;
  /** An update request is closed, not approved into a new card. */
  isUpdate: boolean;
};

const BUTTON =
  "min-h-12 flex-1 rounded-xl border px-3 text-base font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60";

/** One tap per decision. It marks the request only: nothing is published here. */
export default function SubmissionDecisionForm({
  submissionId,
  initialNotes,
  isUpdate,
}: Props) {
  const [state, formAction, isPending] = useActionState<
    UpdateSubmissionResult | null,
    FormData
  >(updateSubmissionFromForm, null);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={submissionId} />
      <AdminReturnToInput />
      <label className="block space-y-1 text-base text-[#C3C8E8]">
        הערה לעצמך
        <textarea
          name="admin_notes"
          defaultValue={initialNotes ?? ""}
          disabled={isPending}
          rows={2}
          className="w-full resize-y rounded-xl border border-[rgba(99,108,200,0.35)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
        />
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          name="status"
          value="approved"
          disabled={isPending}
          className={`${BUTTON} border-transparent bg-[#4F6FE8] text-white`}
        >
          {isUpdate ? "עודכן, לסגור" : "לאשר"}
        </button>
        <button
          type="submit"
          name="status"
          value="needs_info"
          disabled={isPending}
          className={`${BUTTON} border-[rgba(99,108,200,0.45)] text-[#EEF0FF]`}
        >
          חסר מידע
        </button>
        <button
          type="submit"
          name="status"
          value="rejected"
          disabled={isPending}
          className={`${BUTTON} border-[rgba(239,68,68,0.45)] text-[#FCA5A5]`}
        >
          לדחות
        </button>
      </div>
      {isUpdate ? null : (
        <p className="text-sm leading-6 text-[#9DA3C8]">
          אישור לא מעלה כלום לאתר. הוא פותח את השלב הבא, יצירת טיוטה.
        </p>
      )}
      {state && !state.ok && !isPending ? (
        <p role="alert" className="text-base font-medium text-[#FCA5A5]">
          {FAILURE_LABEL[state.reason]}
        </p>
      ) : null}
    </form>
  );
}
