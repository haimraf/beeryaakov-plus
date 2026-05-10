"use client";

import { useActionState } from "react";

import {
  updateCorrectionFromForm,
  type UpdateCorrectionResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const STATUS_OPTIONS = [
  { value: "open", label: "צריך בדיקה" },
  { value: "in_progress", label: "בטיפול" },
  { value: "resolved", label: "טופל" },
  { value: "rejected", label: "נדחה" },
] as const;

const STATUS_VALUE_MAP = new Map<string, string>([
  ["צריך בדיקה", "open"],
  ["בטיפול", "in_progress"],
  ["טופל", "resolved"],
  ["נדחה", "rejected"],
]);

const FAILURE_LABEL: Record<
  Extract<UpdateCorrectionResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  invalid: "ערכים לא תקינים. בדקו את הסטטוס.",
  config: "חסר חיבור מאובטח לשרת.",
  db: "השמירה נכשלה. נסו שוב בעוד רגע.",
};

type Props = {
  correctionId: string;
  token: string;
  initialStatus: string;
  initialNotes: string | null;
};

export default function CorrectionManagementForm({
  correctionId,
  token,
  initialStatus,
  initialNotes,
}: Props) {
  const [state, formAction, isPending] = useActionState<
    UpdateCorrectionResult | null,
    FormData
  >(updateCorrectionFromForm, null);
  const normalizedInitialStatus =
    STATUS_VALUE_MAP.get(initialStatus) ?? initialStatus;
  const safeInitialStatus = STATUS_OPTIONS.some(
    (option) => option.value === normalizedInitialStatus
  )
    ? normalizedInitialStatus
    : "open";

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="correction_id" value={correctionId} />
      <AdminReturnToInput />

      <div className="grid gap-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-[#9DA3C8]">
            סטטוס
          </span>
          <select
            name="status"
            defaultValue={safeInitialStatus}
            disabled={isPending}
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-[#9DA3C8]">
            הערות אדמין
          </span>
          <textarea
            name="admin_notes"
            defaultValue={initialNotes ?? ""}
            disabled={isPending}
            placeholder="מה בדקת, מה צריך לעדכן ידנית, או למה הדיווח נדחה."
            className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "שומר..." : "שמור טיפול"}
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
  state: UpdateCorrectionResult | null;
  isPending: boolean;
}) {
  if (isPending || state === null) {
    return null;
  }

  if (state.ok) {
    return (
      <p role="status" aria-live="polite" className="text-xs font-medium text-[#2DD4BF]">
        הטיפול נשמר.
      </p>
    );
  }

  return (
    <p role="status" aria-live="polite" className="text-xs font-medium text-[#FCA5A5]">
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}
