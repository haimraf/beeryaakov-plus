"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";

import {
  submitBusinessCorrection,
  type SubmitCorrectionResult,
} from "@/app/business/actions";
import { trackLaunchEvent } from "@/lib/launch-events";

type Props = {
  businessId: string;
  businessSlug: string;
  businessName: string;
  category: string;
};

const MISTAKE_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "phone", label: "טלפון לא נכון" },
  { value: "whatsapp", label: "וואטסאפ לא נכון" },
  { value: "address", label: "כתובת או אזור" },
  { value: "hours", label: "שעות פעילות" },
  { value: "closed_permanently", label: "העסק סגור לצמיתות" },
  { value: "wrong_category", label: "קטגוריה לא נכונה" },
  { value: "description", label: "תיאור לא מדויק" },
  { value: "other", label: "אחר" },
];

const FAILURE_LABEL: Record<
  Extract<SubmitCorrectionResult, { ok: false }>["reason"],
  string
> = {
  invalid: "ערכים חסרים. בחרו סוג טעות וודאו שהפרטים בגבולות.",
  config: "חסר חיבור לשרת — נסו שוב מאוחר יותר.",
  db: "השליחה נכשלה. נסו שוב בעוד רגע.",
  throttled: "קיבלנו יותר מדי ניסיונות בזמן קצר. נסו שוב בעוד כמה דקות.",
};

export default function ReportMistakeForm({
  businessId,
  businessSlug,
  businessName,
  category,
}: Props) {
  const [state, formAction, isPending] = useActionState<
    SubmitCorrectionResult | null,
    FormData
  >(submitBusinessCorrection, null);
  const formRef = useRef<HTMLFormElement>(null);
  const formId = useId();
  const [open, setOpen] = useState(false);

  // After a successful submit, clear the inputs and fire the
  // analytics event. We keep the success message rendering until
  // the user closes the form.
  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      trackLaunchEvent({
        eventName: "report_mistake_click",
        businessId,
        businessSlug,
        category,
        metadata: { intent: "submitted" },
      });
    }
  }, [state, businessId, businessSlug, category]);

  return (
    <details
      className="group rounded-2xl border border-[rgba(126,139,230,0.18)] bg-[#0B1020]/64 transition hover:border-[rgba(45,212,191,0.45)]"
      open={open}
      onToggle={(event) => {
        const isOpen = (event.target as HTMLDetailsElement).open;
        setOpen(isOpen);
        if (isOpen) {
          trackLaunchEvent({
            eventName: "report_mistake_click",
            businessId,
            businessSlug,
            category,
            metadata: { intent: "open_form" },
          });
        }
      }}
    >
      <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#C8D0F2] transition group-open:rounded-b-none group-open:border-b group-open:border-[rgba(126,139,230,0.18)] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
        <span>דווחו על טעות בכרטיס</span>
        <span
          aria-hidden="true"
          className="text-xs text-[#7F89B5] transition-transform group-open:rotate-90"
        >
          ◂
        </span>
      </summary>
      <form
        ref={formRef}
        action={formAction}
        className="space-y-3 p-4 text-right text-sm"
        aria-describedby={`${formId}-status`}
      >
        <input type="hidden" name="business_id" value={businessId} />
        <input type="hidden" name="business_slug" value={businessSlug} />

        <p className="rounded-xl border border-[rgba(126,139,230,0.18)] bg-[#080C18]/60 px-3 py-2 text-xs leading-6 text-[#9DA3C8]">
          הדיווח מועבר ידנית לצוות BY+ ונבדק לפני עדכון. שום פרט אישי לא נחשף בכרטיס {businessName}.
        </p>

        <fieldset
          className="space-y-2"
          disabled={isPending}
          aria-describedby={`${formId}-types-helper`}
        >
          <legend className="text-xs font-semibold text-[#9DA3C8]">
            סוג הטעות
          </legend>
          <p id={`${formId}-types-helper`} className="sr-only">
            בחרו את האפשרות שמתארת הכי קרוב את הטעות.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {MISTAKE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[rgba(126,139,230,0.2)] bg-[#080C18]/56 px-3 py-2 text-sm font-medium text-[#C8D0F2] transition hover:border-[rgba(45,212,191,0.45)] focus-within:border-[rgba(45,212,191,0.55)]"
              >
                <input
                  type="radio"
                  name="mistake_type"
                  value={option.value}
                  required
                  className="h-4 w-4 accent-[#2DD4BF]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#9DA3C8]">
            פרטים נוספים (לא חובה)
          </span>
          <textarea
            name="details"
            rows={3}
            maxLength={1000}
            disabled={isPending}
            placeholder="למשל: הטלפון הנכון הוא… / סגור החל מ-1.5 / וכד׳"
            className="min-h-20 w-full resize-y rounded-xl border border-[rgba(126,139,230,0.22)] bg-[#080C18]/60 px-3 py-2 text-sm text-[#EEF0FF] placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#9DA3C8]">
            יצירת קשר חוזר (לא חובה)
          </span>
          <input
            name="contact_info"
            type="text"
            maxLength={200}
            disabled={isPending}
            placeholder="טלפון או אימייל אם תרצו שנעדכן אתכם כשהטעות תתוקן"
            className="w-full rounded-xl border border-[rgba(126,139,230,0.22)] bg-[#080C18]/60 px-3 py-2 text-sm text-[#EEF0FF] placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-xl border border-[rgba(45,212,191,0.4)] bg-[rgba(45,212,191,0.12)] px-4 py-2 text-sm font-bold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.22)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            {isPending ? "שולחים..." : "שליחת דיווח"}
          </button>
          <FormStatus state={state} isPending={isPending} formId={formId} />
        </div>
      </form>
    </details>
  );
}

function FormStatus({
  state,
  isPending,
  formId,
}: {
  state: SubmitCorrectionResult | null;
  isPending: boolean;
  formId: string;
}) {
  if (isPending || state === null) {
    return (
      <p
        id={`${formId}-status`}
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        ממתין
      </p>
    );
  }
  if (state.ok) {
    return (
      <p
        id={`${formId}-status`}
        role="status"
        aria-live="polite"
        className="text-xs font-semibold text-[#5EEAD4]"
      >
        תודה — קיבלנו והעברנו לצוות.
      </p>
    );
  }
  return (
    <p
      id={`${formId}-status`}
      role="status"
      aria-live="polite"
      className="text-xs font-semibold text-[#FCA5A5]"
    >
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}
