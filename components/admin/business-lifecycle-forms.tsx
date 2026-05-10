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
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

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

export function UnpublishBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    UnpublishBusinessResult | null,
    FormData
  >(unpublishBusinessFromForm, null);

  return (
    <AdminActionForm
      action={formAction}
      businessId={businessId}
      token={token}
      title="בטל פרסום"
      description="מוריד את העסק מהאתר הציבורי ומחזיר אותו לטיוטה. טוב כשצריך לתקן פרטים או לעצור פרסום זמנית. אפשר לפרסם שוב אחר כך."
    >
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(251,191,36,0.4)] bg-[rgba(251,191,36,0.08)] px-3 py-1.5 text-xs font-semibold text-[#FBBF24] transition hover:bg-[rgba(251,191,36,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "מבטל פרסום..." : "בטל פרסום"}
      </button>
      <ResultMessage state={state} isPending={isPending} successText="הפרסום בוטל. העסק כבר לא מוצג באתר." />
    </AdminActionForm>
  );
}

export function ArchiveBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    ArchiveBusinessResult | null,
    FormData
  >(archiveBusinessFromForm, null);

  return (
    <AdminActionForm
      action={formAction}
      businessId={businessId}
      token={token}
      title="העבר לארכיון"
      description="מסיר את העסק מניהול פעיל ומהאתר הציבורי בלי למחוק אותו. מתאים לעסק שנסגר, ביקש הסרה, או שלא רוצים להתעסק איתו כרגע."
    >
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
    </AdminActionForm>
  );
}

export function RestoreBusinessForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    RestoreBusinessResult | null,
    FormData
  >(restoreBusinessFromForm, null);

  return (
    <AdminActionForm
      action={formAction}
      businessId={businessId}
      token={token}
      title="החזר לטיוטה"
      description="מחזיר עסק מהארכיון למצב טיוטה. הוא עדיין לא יוצג באתר עד שתבדוק ותלחץ על פרסום."
    >
      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "מחזיר..." : "החזר לטיוטה"}
      </button>
      <ResultMessage
        state={state}
        isPending={isPending}
        successText="העסק הוחזר לטיוטה."
      />
    </AdminActionForm>
  );
}

export function DeleteBusinessDraftForm({ businessId, token }: CommonProps) {
  const [state, formAction, isPending] = useActionState<
    DeleteBusinessDraftResult | null,
    FormData
  >(deleteBusinessDraftFromForm, null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (
      typeof window !== "undefined" &&
      !window.confirm("למחוק את הטיוטה? זו מחיקה אמיתית ואי אפשר לשחזר אותה.")
    ) {
      event.preventDefault();
    }
  }

  return (
    <AdminActionForm
      action={formAction}
      businessId={businessId}
      token={token}
      title="מחק טיוטה"
      description="מוחק את טיוטת העסק בלבד. הפנייה המקורית מהטופס נשארת לתיעוד, ואם היא עדיין בסטטוס “אושר” אפשר ליצור ממנה טיוטה חדשה. אם זו בדיקה שסיימת איתה, שנה את סטטוס הפנייה ל־“נדחה”."
      onSubmit={handleSubmit}
    >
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
        successText="הטיוטה נמחקה. הפנייה המקורית נשארה לתיעוד."
      />
    </AdminActionForm>
  );
}

function AdminActionForm({
  action,
  businessId,
  token,
  title,
  description,
  children,
  onSubmit,
}: {
  action: (formData: FormData) => void;
  businessId: string;
  token: string;
  title: string;
  description: string;
  children: React.ReactNode;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      action={action}
      onSubmit={onSubmit}
      aria-label={title}
      className="w-full space-y-2 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <AdminReturnToInput />
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      <details className="group text-xs leading-6 text-[#9DA3C8]">
        <summary className="cursor-pointer list-none font-medium text-[#9DA3C8] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]">
          מה זה עושה?
        </summary>
        <p className="mt-1">{description}</p>
      </details>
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
