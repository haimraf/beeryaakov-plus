"use client";

import { useActionState, useRef, useState } from "react";

import {
  updateBusinessFromForm,
  type UpdateBusinessResult,
} from "@/app/admin/submissions/actions";
import type { BusinessRow } from "@/lib/businesses";
import {
  AVAILABILITY_MODE_LABEL,
  WEEKDAYS,
  normalizeAvailabilityMode,
  normalizeStructuredHours,
  type AvailabilityMode,
  type WeekdayKey,
} from "@/lib/availability";
import {
  SERVICE_AREA_TYPE_LABEL,
  SERVICE_MODE_LABEL,
  normalizeServiceAreaType,
  type ServiceAreaType,
} from "@/lib/service-area";
import {
  ALL_NEIGHBORHOOD_VALUES,
  NEIGHBORHOOD_FIELD_HELPER,
  NEIGHBORHOOD_FIELD_LABEL,
} from "@/lib/neighborhoods";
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
  const [availabilityMode, setAvailabilityMode] = useState<AvailabilityMode>(
    normalizeAvailabilityMode(business.availability_mode)
  );
  const [serviceAreaType, setServiceAreaType] = useState<ServiceAreaType>(
    normalizeServiceAreaType(business.service_area_type)
  );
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
        <NeighborhoodField
          defaultValue={business.neighborhood ?? ""}
          disabled={isPending}
        />
      </div>

      <ServiceAreaFields
        business={business}
        type={serviceAreaType}
        disabled={isPending}
        onTypeChange={setServiceAreaType}
      />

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
        label="טקסט שעות להצגה"
        name="opening_hours_text"
        defaultValue={business.opening_hours_text ?? ""}
        disabled={isPending}
        helperText="הטקסט הזה מוצג לציבור, אבל לא משמש לחישוב פתוח/סגור."
        placeholder="א׳–ה׳ 09:00–18:00 / בתיאום מראש / זמינות משתנה"
        quickFillLabel="הכנס בתיאום מראש"
        quickFillValue="בתיאום מראש"
      />

      <AvailabilityFields
        business={business}
        mode={availabilityMode}
        disabled={isPending}
        onModeChange={setAvailabilityMode}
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

function AvailabilityFields({
  business,
  mode,
  disabled,
  onModeChange,
}: {
  business: BusinessRow;
  mode: AvailabilityMode;
  disabled?: boolean;
  onModeChange: (mode: AvailabilityMode) => void;
}) {
  const structured = normalizeStructuredHours(business.opening_hours_structured);

  return (
    <section className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-[#EEF0FF]">
          זמינות מובנית
        </h3>
        <p className="text-xs leading-6 text-[#9DA3C8]">
          כאן קובעים אם האתר יכול להציג פתוח/סגור. רק מצב “שעות קבועות” עם
          שעות מלאות מחשב זמינות אוטומטית.
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-semibold text-[#9DA3C8]">
          מצב זמינות
        </span>
        <select
          name="availability_mode"
          value={mode}
          disabled={disabled}
          onChange={(event) =>
            onModeChange(normalizeAvailabilityMode(event.target.value))
          }
          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
        >
          <option value="unknown">{AVAILABILITY_MODE_LABEL.unknown}</option>
          <option value="regular_hours">
            {AVAILABILITY_MODE_LABEL.regular_hours}
          </option>
          <option value="by_appointment">
            {AVAILABILITY_MODE_LABEL.by_appointment}
          </option>
          <option value="flexible">{AVAILABILITY_MODE_LABEL.flexible}</option>
          <option value="temporarily_closed">
            {AVAILABILITY_MODE_LABEL.temporarily_closed}
          </option>
        </select>
      </label>

      {mode === "regular_hours" ? (
        <div className="space-y-2">
          <p className="text-xs leading-6 text-[#9DA3C8]">
            השאירו יום ריק אם העסק סגור באותו יום. אם ממלאים פתיחה, חייבים
            למלא גם סגירה.
          </p>
          <div className="grid gap-2">
            {WEEKDAYS.map(({ key, label }) => {
              const interval = getFirstInterval(structured, key);
              return (
                <div
                  key={key}
                  className="grid gap-2 rounded-xl border border-[rgba(99,108,200,0.16)] bg-[#0D0E1A] p-2 sm:grid-cols-[5rem_1fr_1fr]"
                >
                  <span className="self-center text-xs font-semibold text-[#EEF0FF]">
                    {label}
                  </span>
                  <input
                    type="time"
                    name={`hours_${key}_open`}
                    defaultValue={interval?.[0] ?? ""}
                    disabled={disabled}
                    aria-label={`${label} פתיחה`}
                    className="w-full rounded-lg border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
                  />
                  <input
                    type="time"
                    name={`hours_${key}_close`}
                    defaultValue={interval?.[1] ?? ""}
                    disabled={disabled}
                    aria-label={`${label} סגירה`}
                    className="w-full rounded-lg border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
                  />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <TextareaField
        label="הערת זמינות"
        name="availability_note"
        defaultValue={business.availability_note ?? ""}
        disabled={disabled}
        placeholder="לדוגמה: מומלץ לתאם מראש לפני הגעה."
      />
    </section>
  );
}

function ServiceAreaFields({
  business,
  type,
  disabled,
  onTypeChange,
}: {
  business: BusinessRow;
  type: ServiceAreaType;
  disabled?: boolean;
  onTypeChange: (type: ServiceAreaType) => void;
}) {
  return (
    <section className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-[#EEF0FF]">
          אזור שירות
        </h3>
        <p className="text-xs leading-6 text-[#9DA3C8]">
          כאן מסמנים אם העסק נמצא בבאר יעקב או שהוא עסק קרוב שנותן שירות לתושבי העיר.
          זה מוצג לציבור כדי לשמור על שקיפות.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#9DA3C8]">
            סוג מיקום / שירות
          </span>
          <select
            name="service_area_type"
            value={type}
            disabled={disabled}
            onChange={(event) =>
              onTypeChange(normalizeServiceAreaType(event.target.value))
            }
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            <option value="local">{SERVICE_AREA_TYPE_LABEL.local}</option>
            <option value="serves_beer_yaakov">
              {SERVICE_AREA_TYPE_LABEL.serves_beer_yaakov}
            </option>
            <option value="unknown">{SERVICE_AREA_TYPE_LABEL.unknown}</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#9DA3C8]">
            אופן שירות
          </span>
          <select
            name="service_mode"
            defaultValue={business.service_mode ?? ""}
            disabled={disabled}
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-sm text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            <option value="">לא צוין</option>
            <option value="by_appointment">
              {SERVICE_MODE_LABEL.by_appointment}
            </option>
            <option value="delivery">{SERVICE_MODE_LABEL.delivery}</option>
            <option value="home_visit">{SERVICE_MODE_LABEL.home_visit}</option>
            <option value="online">{SERVICE_MODE_LABEL.online}</option>
            <option value="pickup">{SERVICE_MODE_LABEL.pickup}</option>
            <option value="nearby_location">
              {SERVICE_MODE_LABEL.nearby_location}
            </option>
            <option value="other">{SERVICE_MODE_LABEL.other}</option>
          </select>
        </label>
      </div>

      <TextareaField
        label="הערת שירות לאזור"
        name="service_area_note"
        defaultValue={business.service_area_note ?? ""}
        disabled={disabled}
        placeholder="לדוגמה: מקבלת לקוחות מבאר יעקב בתיאום מראש / משלוחים לבאר יעקב / מגיע עד בית הלקוח"
      />
    </section>
  );
}

function getFirstInterval(
  hours: ReturnType<typeof normalizeStructuredHours>,
  day: WeekdayKey
): [string, string] | null {
  const interval = hours?.[day]?.[0];
  return interval ?? null;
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
  helperText,
  quickFillLabel,
  quickFillValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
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
      {helperText ? (
        <span className="block text-xs leading-5 text-[#5B6080]">
          {helperText}
        </span>
      ) : null}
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

function NeighborhoodField({
  defaultValue,
  disabled,
}: {
  defaultValue: string;
  disabled?: boolean;
}) {
  // Use the canonical list as a <select> so the admin can only persist
  // values that match the form. The current value (from the DB) may be
  // legacy free text — show it as a disabled "(ערך נוכחי)" option so the
  // admin can see what was there before picking a canonical replacement.
  const isCanonical = ALL_NEIGHBORHOOD_VALUES.includes(
    defaultValue as (typeof ALL_NEIGHBORHOOD_VALUES)[number]
  );
  const showLegacy = !isCanonical && defaultValue.trim().length > 0;
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-[#9DA3C8]">
        {NEIGHBORHOOD_FIELD_LABEL}
      </span>
      <span className="block text-[11px] leading-5 text-[#5B6080]">
        {NEIGHBORHOOD_FIELD_HELPER}
      </span>
      <select
        name="neighborhood"
        defaultValue={isCanonical ? defaultValue : ""}
        disabled={disabled}
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-sm text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      >
        <option value="">— ללא —</option>
        {ALL_NEIGHBORHOOD_VALUES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {showLegacy ? (
        <span className="block text-[11px] leading-5 text-[#FBBF24]">
          ערך קודם בשדה: {defaultValue} — בחרו ערך מהרשימה כדי לעדכן.
        </span>
      ) : null}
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
