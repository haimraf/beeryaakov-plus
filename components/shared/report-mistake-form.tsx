"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";

import {
  submitBusinessCorrection,
  type SubmitCorrectionResult,
} from "@/app/business/actions";
import { quoteBusinessName } from "@/lib/business-name";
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
  config: "חסר חיבור לשרת. נסו שוב מאוחר יותר.",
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
      className="group rounded-2xl border border-[#E8DDD0] bg-[#FFFEFA] transition hover:border-[#0F8F83] shadow-[0_12px_30px_rgba(90,64,28,0.07)]"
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
      <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#14231E] transition group-open:rounded-b-none group-open:border-b group-open:border-[#E8DDD0] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA]">
        <span>דווחו על טעות בכרטיס</span>
        <span
          aria-hidden="true"
          className="text-xs text-[#7D6D55] transition-transform group-open:rotate-90"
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

        <p className="rounded-xl border border-[#DDE9DF] bg-[#F5FBF7] px-3 py-2 text-xs leading-6 text-[#4F5F58]">
          הדיווח מועבר ידנית לצוות BY+ ונבדק לפני עדכון. שום פרט אישי לא נחשף בכרטיס {quoteBusinessName(businessName)}.
        </p>

        <fieldset
          className="space-y-2"
          disabled={isPending}
          aria-describedby={`${formId}-types-helper`}
        >
          <legend className="text-xs font-semibold text-[#5C6B64]">
            סוג הטעות
          </legend>
          <p id={`${formId}-types-helper`} className="sr-only">
            בחרו את האפשרות שמתארת הכי קרוב את הטעות.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {MISTAKE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E8DDD0] bg-[#FFFEFA] px-3 py-2 text-sm font-medium text-[#4F5F58] transition hover:border-[#0F8F83] focus-within:border-[#0F8F83]"
              >
                <input
                  type="radio"
                  name="mistake_type"
                  value={option.value}
                  required
                  className="h-4 w-4 accent-[#0F8F83]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#5C6B64]">
            פרטים נוספים (לא חובה)
          </span>
          <textarea
            name="details"
            rows={3}
            maxLength={1000}
            disabled={isPending}
            placeholder="למשל: הטלפון הנכון הוא… / סגור החל מ-1.5 / וכד׳"
            className="min-h-20 w-full resize-y rounded-xl border border-[#DDE9DF] bg-[#FFFEFA] px-3 py-2 text-sm text-[#14231E] placeholder:text-[#8A958F] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] disabled:opacity-60"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#5C6B64]">
            יצירת קשר חוזר (לא חובה)
          </span>
          <input
            name="contact_info"
            type="text"
            maxLength={200}
            disabled={isPending}
            placeholder="טלפון או אימייל אם תרצו שנעדכן אתכם כשהטעות תתוקן"
            className="w-full rounded-xl border border-[#DDE9DF] bg-[#FFFEFA] px-3 py-2 text-sm text-[#14231E] placeholder:text-[#8A958F] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] disabled:opacity-60"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-xl bg-[#0F8F83] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFEFA] disabled:opacity-60"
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
        className="text-xs font-semibold text-[#0F766E]"
      >
        תודה, קיבלנו והעברנו לצוות.
      </p>
    );
  }
  return (
    <p
      id={`${formId}-status`}
      role="status"
      aria-live="polite"
      className="text-xs font-semibold text-[#B42318]"
    >
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}
