"use client";

import { useActionState } from "react";

import {
  publishBusinessFromForm,
  type PublishBusinessResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<PublishBusinessResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "העסק לא נמצא.",
  not_ready: "חסר מידע לפרסום. השלימו את הצ'קליסט.",
  db: "הפרסום נכשל. נסו שוב.",
};

type Props = {
  businessId: string;
  token: string;
  ready: boolean;
};

export default function PublishBusinessForm({ businessId, token, ready }: Props) {
  const [state, formAction, isPending] = useActionState<
    PublishBusinessResult | null,
    FormData
  >(publishBusinessFromForm, null);

  return (
    <form
      action={formAction}
      className="space-y-2 rounded-xl border border-[rgba(45,212,191,0.25)] bg-[rgba(45,212,191,0.06)] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <AdminReturnToInput />

      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#EEF0FF]">פרסם עסק באתר</p>
        <p className="text-xs leading-6 text-[#9DA3C8]">
          זה הכפתור שמעלה את העסק לאתר הציבורי. אחרי הלחיצה, תושבים יוכלו
          לראות אותו בכרטיסי העסקים.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!ready || isPending}
          className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] disabled:cursor-not-allowed disabled:opacity-50"
          title={ready ? undefined : "השלימו את הצ'קליסט כדי לאפשר פרסום"}
        >
          {isPending ? "מפרסם..." : "פרסם עסק"}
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
  state: PublishBusinessResult | null;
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
        העסק פורסם באתר.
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
