"use client";

import { useActionState, useState } from "react";

import {
  correctBusinessSlugFromForm,
  type CorrectBusinessSlugResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<CorrectBusinessSlugResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "העסק לא נמצא.",
  invalid:
    "כתובת לא תקינה. השתמשו באותיות לטיניות קטנות, ספרות ומקפים בלבד.",
  same_slug: "הכתובת החדשה זהה לכתובת הנוכחית.",
  missing_confirmation: "יש לאשר את ההסכמה לפני השמירה.",
  duplicate: "כתובת זו כבר בשימוש על ידי עסק אחר.",
  alias_in_use:
    "כתובת זו רשומה כהפניה ישנה לעסק אחר. בחרו כתובת אחרת.",
  db: "השמירה נכשלה. נסו שוב.",
};

type Props = {
  businessId: string;
  currentSlug: string;
  token: string;
};

export default function CorrectSlugForm({
  businessId,
  currentSlug,
  token,
}: Props) {
  const [state, formAction, isPending] = useActionState<
    CorrectBusinessSlugResult | null,
    FormData
  >(correctBusinessSlugFromForm, null);
  const [confirmed, setConfirmed] = useState(false);
  const [newSlug, setNewSlug] = useState("");

  const trimmedNewSlug = newSlug.trim().toLowerCase();
  const hasChange = trimmedNewSlug.length > 0 && trimmedNewSlug !== currentSlug;
  const canSubmit = hasChange && confirmed && !isPending;

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-2xl border border-[rgba(252,165,165,0.28)] bg-[rgba(252,165,165,0.05)] p-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={businessId} />
      <AdminReturnToInput />

      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-[#EEF0FF]">
          שינוי כתובת ציבורית
        </h4>
        <p className="text-xs leading-6 text-[#FCA5A5]">
          שינוי ה־URL אחרי פרסום יכול לשבור קישורים שכבר נשלחו ללקוחות או
          פורסמו בקבוצות. המערכת תשמור הפניה מהכתובת הישנה לכתובת החדשה כדי
          לשמור על קישורים קיימים.
        </p>
      </div>

      <div className="space-y-1 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
        <p>
          <span className="font-semibold text-[#EEF0FF]">כתובת נוכחית: </span>
          /business/{currentSlug}
        </p>
        <p className="text-[#5B6080]">
          הזינו את הכתובת החדשה. אותיות לטיניות קטנות, ספרות ומקפים בלבד.
          ללא רווחים וללא אותיות בעברית.
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-semibold text-[#9DA3C8]">
          כתובת ציבורית חדשה
        </span>
        <input
          name="new_slug"
          value={newSlug}
          onChange={(event) => setNewSlug(event.target.value)}
          required
          disabled={isPending}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={currentSlug || "example-business"}
          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          dir="ltr"
        />
      </label>

      <label className="flex cursor-pointer items-start gap-2 text-xs leading-6 text-[#EEF0FF]">
        <input
          type="checkbox"
          name="confirm"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          disabled={isPending}
          className="mt-1 h-4 w-4 rounded border-[rgba(99,108,200,0.5)] bg-[#1C1E33] text-[#4F6FE8] focus:ring-[#2DD4BF]"
        />
        <span>
          אני מבין/ה שהכתובת הציבורית תשתנה, ושיש לשמור הפניה מהכתובת הישנה
          לחדשה.
        </span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-xl bg-gradient-to-r from-[#FCA5A5] to-[#F87171] px-4 py-2 text-sm font-semibold text-[#1C1E33] shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "שומר..." : "שנה כתובת ושמור הפניה"}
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
  state: CorrectBusinessSlugResult | null;
  isPending: boolean;
}) {
  if (isPending || state === null) {
    return null;
  }
  if (state.ok) {
    return null;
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
