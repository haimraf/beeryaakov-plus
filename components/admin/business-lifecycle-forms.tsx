"use client";

import { useActionState } from "react";

import {
  archiveBusinessFromForm,
  deleteBusinessDraftFromForm,
  restoreBusinessFromForm,
  unpublishBusinessFromForm,
  type ArchiveBusinessResult,
  type DeleteBusinessDraftResult,
  type RestoreBusinessResult,
  type UnpublishBusinessResult,
} from "@/app/admin/submissions/actions";

type CommonProps = {
  businessId: string;
  token: string;
};

const SHARED_FAILURE_LABEL: Record<string, string> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "העסק לא נמצא.",
  wrong_state: "הפעולה לא מתאימה לסטטוס הנוכחי.",
  db: "הפעולה נכשלה. נסו שוב.",
};

function describeFailure(reason: string): string {
  return SHARED_FAILURE_LABEL[reason] ?? "הפעולה נכשלה.";
}

/**
 * "בטל פרסום" — published → draft. Hides from public homepage immediately
 * (RLS only exposes status='published'). Used to react to complaints
 * without opening Supabase Dashboard.
 */
export function UnpublishBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    UnpublishBusinessResult | null,
    FormData
  >(unpublishBusinessFromForm, null);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.08)] px-3 py-1.5 text-xs font-semibold text-[#FBBF24] transition hover:bg-[rgba(251,191,36,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "מבטל פרסום..." : "בטל פרסום"}
      </button>
      <ResultMessage state={state} isPending={isPending} successText="פרסום בוטל." />
    </form>
  );
}

/**
 * "העבר לארכיון" — any state (except archived) → archived. Used when a business
 * closed permanently or asked to be removed entirely.
 */
export function ArchiveBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    ArchiveBusinessResult | null,
    FormData
  >(archiveBusinessFromForm, null);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(99,108,200,0.4)] bg-[rgba(99,108,200,0.08)] px-3 py-1.5 text-xs font-semibold text-[#9DA3C8] transition hover:bg-[rgba(99,108,200,0.16)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "מעביר לארכיון..." : "העבר לארכיון"}
      </button>
      <ResultMessage
        state={state}
        isPending={isPending}
        successText="העסק הועבר לארכיון."
      />
    </form>
  );
}

/**
 * "החזר ל-draft" — archived → draft. Lets admin re-review and republish.
 */
export function RestoreBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    RestoreBusinessResult | null,
    FormData
  >(restoreBusinessFromForm, null);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "משחזר..." : "החזר לטיוטה"}
      </button>
      <ResultMessage
        state={state}
        isPending={isPending}
        successText="העסק הוחזר לטיוטה."
      />
    </form>
  );
}

/**
 * "מחק טיוטה" — hard DELETE. Allowed only for drafts as a defensive guard
 * against losing a published or archived row. We still confirm via native
 * window.confirm because this is destructive.
 */
export function DeleteBusinessDraftForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    DeleteBusinessDraftResult | null,
    FormData
  >(deleteBusinessDraftFromForm, null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (
      typeof window !== "undefined" &&
      !window.confirm("למחוק את הטיוטה? פעולה זו לא ניתנת לשחזור.")
    ) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-wrap items-center gap-2"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.08)] px-3 py-1.5 text-xs font-semibold text-[#FCA5A5] transition hover:bg-[rgba(239,68,68,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "מוחק..." : "מחק טיוטה"}
      </button>
      <ResultMessage
        state={state}
        isPending={isPending}
        successText="הטיוטה נמחקה."
      />
    </form>
  );
}

function ResultMessage({
  state,
  isPending,
  successText,
}: {
  state: { ok: true } | { ok: false; reason: string } | null;
  isPending: boolean;
  successText: string;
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
        {successText}
      </p>
    );
  }
  return (
    <p
      role="status"
      aria-live="polite"
      className="text-xs font-medium text-[#FCA5A5]"
    >
      {describeFailure(state.reason)}
    </p>
  );
}
