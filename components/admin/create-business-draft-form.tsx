"use client";

import { useActionState } from "react";

import {
  createBusinessDraftFromSubmissionFromForm,
  type CreateBusinessDraftResult,
  type DuplicateBusinessMatchPreview,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";

const FAILURE_LABEL: Record<
  Extract<CreateBusinessDraftResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהחיבור לאדמין תקין.",
  config: "חסרה הגדרת שרת נדרשת.",
  not_found: "הפנייה לא נמצאה.",
  not_approved: "אפשר ליצור טיוטת עסק רק מפנייה במצב מאושר.",
  possible_duplicate: "נמצאה כפילות אפשרית. בדקו את העסק הקיים לפני יצירת טיוטה.",
  already_exists: "כבר קיימת טיוטת עסק לפנייה הזו.",
  db: "יצירת הטיוטה נכשלה. נסו שוב.",
};

const DUPLICATE_REASON_LABEL: Record<
  DuplicateBusinessMatchPreview["reasons"][number],
  string
> = {
  same_name: "שם דומה",
  same_phone: "טלפון תואם",
  same_whatsapp: "וואטסאפ תואם",
  same_website_domain: "דומיין אתר תואם",
  similar_slug: "כתובת דומה",
};

type Props = {
  submissionId: string;
};

export default function CreateBusinessDraftForm({ submissionId }: Props) {
  const [state, formAction, isPending] = useActionState<
    CreateBusinessDraftResult | null,
    FormData
  >(createBusinessDraftFromSubmissionFromForm, null);

  return (
    <form
      action={formAction}
      className="space-y-2 rounded-xl border border-[rgba(45,212,191,0.25)] bg-[rgba(45,212,191,0.06)] p-3"
    >
      <input type="hidden" name="submission_id" value={submissionId} />
      <AdminReturnToInput />

      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#EEF0FF]">צור טיוטת עסק</p>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          הפעולה אינה מפרסמת את העסק. היא יוצרת כרטיס פנימי שאפשר להשלים ולבדוק לפני פרסום.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#2DD4BF] px-3 py-2 text-base font-semibold text-[#0D0E1A] shadow-sm transition hover:bg-[#5DE5D2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "יוצר…" : "צור טיוטת עסק"}
        </button>
        <ActionStatus state={state} isPending={isPending} />
      </div>

      {state && !state.ok && state.reason === "possible_duplicate" ? (
        <section
          role="alert"
          className="space-y-2 rounded-xl border border-[rgba(251,191,36,0.42)] bg-[rgba(251,191,36,0.08)] p-3 text-sm leading-6 text-[#FDE68A]"
        >
          <p className="font-semibold">ייתכן שהעסק כבר קיים במאגר</p>
          <p>
            זו אזהרה ולא חסימה. אפשר לעדכן או למזג את הכרטיס הקיים, או להמשיך לאחר בדיקה ידנית.
          </p>
          <ul className="space-y-1">
            {(state.matches ?? []).map((match) => (
              <li
                key={match.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[rgba(17,18,32,0.7)] px-2 py-1.5"
              >
                <span>
                  {match.name} · /business/{match.slug}
                  {match.reasons.length > 0
                    ? ` · ${match.reasons.map((reason) => DUPLICATE_REASON_LABEL[reason]).join(", ")}`
                    : ""}
                </span>
                <a
                  href={`/admin/submissions?view=businesses&business=${encodeURIComponent(match.id)}`}
                  className="font-semibold text-[#5DE5D2] underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                >
                  עדכון עסק קיים
                </a>
              </li>
            ))}
          </ul>
          <button
            type="submit"
            name="ignore_duplicate_warning"
            value="true"
            disabled={isPending}
            className="rounded-lg border border-[rgba(251,191,36,0.48)] px-3 py-1.5 font-semibold text-[#FDE68A] transition hover:bg-[rgba(251,191,36,0.12)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            צור טיוטה בכל זאת לאחר בדיקה
          </button>
        </section>
      ) : null}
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
  if (isPending || state === null) return null;

  if (state.ok) {
    return (
      <p role="status" aria-live="polite" className="text-sm font-medium text-[#2DD4BF]">
        טיוטה נוצרה.
      </p>
    );
  }

  return (
    <p role="status" aria-live="polite" className="text-sm font-medium text-[#FCA5A5]">
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}