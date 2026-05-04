"use client";

import { useActionState, useRef } from "react";

import {
  updateBusinessFromForm,
  type UpdateBusinessResult,
} from "@/app/admin/submissions/actions";
import type { BusinessRow } from "@/lib/businesses";
import { submissionCategories } from "@/lib/submissions";

const FAILURE_LABEL: Record<
  Extract<UpdateBusinessResult, { ok: false }>["reason"],
  string
> = {
  forbidden: "אין הרשאה. ודאו שהטוקן תקין.",
  config: "חסר חיבור מאובטח לשרת.",
  not_found: "העסק לא נמצא.",
  invalid: "ערכים חסרים או לא תקינים. שם, קטגוריה ותיאור הם חובה.",
  db: "השמירה נכשלה. נסו שוב.",
};

type Props = {
  business: BusinessRow;
  token: string;
};

export default function BusinessEditForm({ business, token }: Props) {
  const [state, formAction, isPending] = useActionState<
    UpdateBusinessResult | null,
    FormData
  >(updateBusinessFromForm, null);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="business_id" value={business.id} />

      <Field
        label="שם העסק"
        name="name"
        defaultValue={business.name}
        required
        disabled={isPending}
      />

      <CategoryField
        defaultValue={business.category}
        disabled={isPending}
      />

      <TextareaField
        label="תיאור"
        name="description"
        defaultValue={business.description}
        required
        disabled={isPending}
        placeholder="תיאור קצר של העסק / השירות"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="כתובת"
          name="address"
          defaultValue={business.address ?? ""}
          disabled={isPending}
          placeholder="הרצל 12, באר יעקב"
        />
        <Field
          label="אזור / שכונה"
          name="neighborhood"
          defaultValue={business.neighborhood ?? ""}
          disabled={isPending}
          placeholder="מרכז העיר / נווה דורון"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="טלפון לפרסום"
          name="public_phone"
          type="tel"
          defaultValue={business.public_phone ?? ""}
          disabled={isPending}
          placeholder="03-1234567"
        />
        <Field
          label="וואטסאפ לפרסום"
          name="public_whatsapp"
          type="tel"
          defaultValue={business.public_whatsapp ?? ""}
          disabled={isPending}
          placeholder="050-1234567"
        />
      </div>

      <TextareaField
        label="שעות פעילות"
        name="opening_hours_text"
        defaultValue={business.opening_hours_text ?? ""}
        disabled={isPending}
        placeholder="ראשון–חמישי 09:00–18:00, שישי 09:00–13:00"
        quickFillLabel="הכנס בתיאום מראש"
        quickFillValue="בתיאום מראש"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="אתר אינטרנט"
          name="website_url"
          inputMode="url"
          defaultValue={business.website_url ?? ""}
          disabled={isPending}
          placeholder="example.co.il"
        />
        <Field
          label="פייסבוק / אינסטגרם"
          name="social_url"
          inputMode="url"
          defaultValue={business.social_url ?? ""}
          disabled={isPending}
          placeholder="facebook.com/..."
        />
      </div>

      <TextareaField
        label="הטבת השקה (מוצג ציבורית)"
        name="launch_benefit_text"
        defaultValue={business.launch_benefit_text ?? ""}
        disabled={isPending}
        placeholder="אם יש הטבה אמיתית — לכתוב כאן. השאירו ריק אם אין."
      />

      <TextareaField
        label="הערות אדמין (פנימי)"
        name="admin_notes"
        defaultValue={business.admin_notes ?? ""}
        disabled={isPending}
        placeholder="לרישום פנימי בלבד. לא מוצג למבקרי האתר."
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "שומר..." : "שמור שינויים"}
        </button>
        <FormStatus state={state} isPending={isPending} />
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  inputMode,
  required,
  disabled,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  inputMode?: "text" | "url" | "tel" | "email" | "numeric";
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-[#9DA3C8]">
        {label}
        {required ? <span className="mr-1 text-[#FCA5A5]">*</span> : null}
      </span>
      <input
        name={name}
        defaultValue={defaultValue}
        type={type}
        inputMode={inputMode}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      />
    </label>
  );
}

function TextareaField({
  label,
  name,
  defaultValue,
  required,
  disabled,
  placeholder,
  quickFillLabel,
  quickFillValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  quickFillLabel?: string;
  quickFillValue?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  return (
    <label className="block space-y-1">
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#9DA3C8]">
          {label}
          {required ? <span className="mr-1 text-[#FCA5A5]">*</span> : null}
        </span>
        {quickFillLabel && quickFillValue ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (textareaRef.current) {
                textareaRef.current.value = quickFillValue;
              }
            }}
            className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-2.5 py-1 text-[11px] font-medium text-[#9DA3C8] transition hover:border-[#4F6FE8] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {quickFillLabel}
          </button>
        ) : null}
      </span>
      <textarea
        ref={textareaRef}
        name={name}
        defaultValue={defaultValue}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      />
    </label>
  );
}

function CategoryField({
  defaultValue,
  disabled,
}: {
  defaultValue: string;
  disabled?: boolean;
}) {
  // Free-text category, but offer the standard list as datalist hints so
  // the admin nudges toward known buckets.
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-[#9DA3C8]">
        קטגוריה<span className="mr-1 text-[#FCA5A5]">*</span>
      </span>
      <input
        name="category"
        defaultValue={defaultValue}
        type="text"
        list="business-edit-category-options"
        required
        disabled={disabled}
        placeholder="לדוגמה: קפה ואוכל"
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      />
      <datalist id="business-edit-category-options">
        {submissionCategories.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </label>
  );
}

function FormStatus({
  state,
  isPending,
}: {
  state: UpdateBusinessResult | null;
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
        הפרטים עודכנו.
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
