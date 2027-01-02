"use client";

import { useActionState, useRef, useState } from "react";

import {
  updateBusinessFromForm,
  type UpdateBusinessResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";
import StructuredHoursEditor from "@/components/admin/hours-editor";
import type { BusinessRow } from "@/lib/businesses";
import { isNeighborhoodRelevant } from "@/lib/card-completeness";
import {
  AVAILABILITY_MODE_LABEL,
  normalizeAvailabilityMode,
  normalizeStructuredHours,
  type AvailabilityMode,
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
  token?: string;
};

const CUSTOMER_LOCATION_SERVICE_MODES = new Set([
  "home_visit",
  "delivery",
  "by_appointment",
  "online",
]);

export default function BusinessEditForm({ business }: Props) {
  const [availabilityMode, setAvailabilityMode] = useState<AvailabilityMode>(
    normalizeAvailabilityMode(business.availability_mode)
  );
  const [serviceAreaType, setServiceAreaType] = useState<ServiceAreaType>(
    normalizeServiceAreaType(business.service_area_type)
  );
  const [serviceMode, setServiceMode] = useState<string>(
    business.service_mode ?? ""
  );
  const [state, formAction, isPending] = useActionState<
    UpdateBusinessResult | null,
    FormData
  >(updateBusinessFromForm, null);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="business_id" value={business.id} />
      <AdminReturnToInput />

      <Field
        label="שם העסק"
        name="name"
        defaultValue={business.name}
        required
        disabled={isPending}
      />

      <Field
        label="כתובת ציבורית"
        name="slug"
        defaultValue={business.slug}
        required
        disabled={isPending || business.status !== "draft"}
        placeholder="bat-el-hachlakot"
        helperText={
          business.status === "draft"
            ? "מומלץ לערוך לפני פרסום. אחרי פרסום שינוי כתובת דורש redirect."
            : `נעול אחרי פרסום/ארכיון: /business/${business.slug}`
        }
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
          helperText="כתובת מדויקת רק אם לקוחות יכולים להגיע לשם. לנותני שירות שמגיעים ללקוח אפשר להשאיר ריק ולציין אזור שירות."
        />
        <NeighborhoodField
          defaultValue={business.neighborhood ?? ""}
          disabled={isPending}
          extraHelperText={
            isNeighborhoodRelevant({
              address: business.address,
              service_area_note: business.service_area_note,
              service_area_type: serviceAreaType,
              service_mode: serviceMode,
            })
              ? undefined
              : "לאופן השירות הזה אין צורך בשכונה, ו״ללא״ הוא ערך תקין."
          }
        />
      </div>

      <ServiceAreaFields
        business={business}
        type={serviceAreaType}
        mode={serviceMode}
        disabled={isPending}
        onTypeChange={setServiceAreaType}
        onModeChange={setServiceMode}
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
        helperText="טקסט כמו '24 שעות' מוצג לציבור, אבל לא מחשב פתוח/סגור בלי שעות מובנות."
        placeholder="א׳–ה׳ 09:00–18:00 / בתיאום מראש / זמינות משתנה"
        presets={[
          { label: "בתיאום מראש", value: "בתיאום מראש" },
          { label: "שירות 24 שעות ביממה", value: "שירות 24 שעות ביממה" },
        ]}
      />

      <AvailabilityFields
        business={business}
        mode={availabilityMode}
        disabled={isPending}
        onModeChange={setAvailabilityMode}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          label="אתר אינטרנט"
          name="website_url"
          inputMode="url"
          defaultValue={business.website_url ?? ""}
          disabled={isPending}
          placeholder="example.co.il"
        />
        <Field
          label="קישור להזמנה אונליין"
          name="ordering_url"
          inputMode="url"
          defaultValue={business.ordering_url ?? ""}
          disabled={isPending}
          placeholder="tabitisrael.co.il/..."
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
          className="rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-4 py-2 text-base font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#1C1E33] disabled:cursor-not-allowed disabled:opacity-60"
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
        <h3 className="text-base font-semibold text-[#EEF0FF]">
          זמינות מובנית
        </h3>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          כאן קובעים אם האתר יכול להציג פתוח/סגור. רק מצב “שעות קבועות” עם
          שעות מלאות מחשב זמינות אוטומטית.
        </p>
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-semibold text-[#9DA3C8]">
          מצב זמינות
        </span>
        <select
          name="availability_mode"
          value={mode}
          disabled={disabled}
          onChange={(event) =>
            onModeChange(normalizeAvailabilityMode(event.target.value))
          }
          className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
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
          <h4 className="text-base font-semibold text-[#EEF0FF]">שעות פעילות</h4>
          <p className="text-sm leading-6 text-[#9DA3C8]">
            הסירו סימון בתיבת “פתוח” כדי לסמן יום סגור. אפשר להוסיף יותר מטווח
            אחד באותו יום (למשל בוקר וצהריים).
          </p>
          <StructuredHoursEditor defaultValue={structured} disabled={disabled} />
        </div>
      ) : null}

      <TextareaField
        label="הערת זמינות"
        name="availability_note"
        defaultValue={business.availability_note ?? ""}
        disabled={disabled}
        placeholder="לדוגמה: מומלץ לתאם מראש לפני הגעה."
        presets={[
          {
            label: "מומלץ לוודא זמינות לפני הזמנה",
            value: "מומלץ לוודא זמינות לפני הזמנה.",
          },
          {
            label: "זמינות משתנה - מומלץ לתאם מראש",
            value: "זמינות משתנה - מומלץ לתאם מראש.",
          },
        ]}
      />
    </section>
  );
}

function ServiceAreaFields({
  business,
  type,
  mode,
  disabled,
  onTypeChange,
  onModeChange,
}: {
  business: BusinessRow;
  type: ServiceAreaType;
  mode: string;
  disabled?: boolean;
  onTypeChange: (type: ServiceAreaType) => void;
  onModeChange: (mode: string) => void;
}) {
  const isCustomerLocationMode = CUSTOMER_LOCATION_SERVICE_MODES.has(mode);
  const hasServiceAreaNote = (business.service_area_note ?? "").trim().length > 0;

  return (
    <section className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3">
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-[#EEF0FF]">
          אזור שירות
        </h3>
        <p className="text-sm leading-6 text-[#9DA3C8]">
          כאן מסמנים אם העסק נמצא בבאר יעקב או שהוא עסק קרוב שנותן שירות לתושבי העיר.
          זה מוצג לציבור כדי לשמור על שקיפות.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-semibold text-[#9DA3C8]">
            סוג מיקום / שירות
          </span>
          <select
            name="service_area_type"
            value={type}
            disabled={disabled}
            onChange={(event) =>
              onTypeChange(normalizeServiceAreaType(event.target.value))
            }
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            <option value="local">{SERVICE_AREA_TYPE_LABEL.local}</option>
            <option value="serves_beer_yaakov">
              {SERVICE_AREA_TYPE_LABEL.serves_beer_yaakov}
            </option>
            <option value="unknown">{SERVICE_AREA_TYPE_LABEL.unknown}</option>
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-semibold text-[#9DA3C8]">
            אופן שירות
          </span>
          <select
            name="service_mode"
            value={mode}
            disabled={disabled}
            onChange={(event) => onModeChange(event.target.value)}
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            <option value="">לא צוין</option>
            <option value="at_business">
              {SERVICE_MODE_LABEL.at_business}
            </option>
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
        helperText={
          isCustomerLocationMode && hasServiceAreaNote
            ? "ההערה הזו תוצג ככרטיס 'אזור שירות' הציבורי במקום שכונה/כתובת."
            : undefined
        }
        presetSeparator=" / "
        presets={[
          { label: "שירות לכל באר יעקב", value: "שירות לכל באר יעקב" },
          {
            label: "מגיע לבית הלקוח בבאר יעקב והסביבה",
            value: "מגיע לבית הלקוח בבאר יעקב והסביבה",
          },
          {
            label: "מגיע לבית הלקוח בכל באר יעקב",
            value: "מגיע לבית הלקוח בכל באר יעקב",
          },
          { label: "משלוחים לבאר יעקב", value: "משלוחים לבאר יעקב" },
          {
            label: "שירות אונליין לתושבי באר יעקב",
            value: "שירות אונליין לתושבי באר יעקב",
          },
        ]}
      />
    </section>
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
  helperText,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  inputMode?: "text" | "url" | "tel" | "email" | "numeric";
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-[#9DA3C8]">
        {label}
        {required ? <span className="mr-1 text-[#FCA5A5]">*</span> : null}
      </span>

      {helperText ? (
        <span className="block text-sm leading-5 text-[#9DA3C8]">
          {helperText}
        </span>
      ) : null}

      <input
        name={name}
        defaultValue={defaultValue}
        type={type}
        inputMode={inputMode}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] shadow-sm placeholder:text-[#9DA3C8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      />
    </label>
  );
}

type TextareaPreset = { label: string; value: string };

function TextareaField({
  label,
  name,
  defaultValue,
  required,
  disabled,
  placeholder,
  helperText,
  presets,
  presetSeparator = "\n",
}: {
  label: string;
  name: string;
  defaultValue: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
  presets?: TextareaPreset[];
  presetSeparator?: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const applyPreset = (value: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const current = textarea.value;
    const trimmed = current.trim();
    if (trimmed.length === 0) {
      textarea.value = value;
    } else if (!current.includes(value)) {
      const needsSeparator =
        presetSeparator === "\n"
          ? !current.endsWith("\n")
          : !current.endsWith(presetSeparator);
      textarea.value = `${current}${needsSeparator ? presetSeparator : ""}${value}`;
    }
    textarea.focus();
  };

  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-[#9DA3C8]">
        {label}
        {required ? <span className="mr-1 text-[#FCA5A5]">*</span> : null}
      </span>
      {helperText ? (
        <span className="block text-sm leading-5 text-[#9DA3C8]">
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
        className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] shadow-sm placeholder:text-[#9DA3C8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      />
      {presets && presets.length > 0 ? (
        <span className="flex flex-wrap gap-1.5 pt-1">
          {presets.map((preset) => (
            <button
              key={preset.value}
              type="button"
              disabled={disabled}
              onClick={() => applyPreset(preset.value)}
              className="rounded-full border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-2.5 py-1 text-sm font-medium text-[#9DA3C8] transition hover:border-[#4F6FE8] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              + {preset.label}
            </button>
          ))}
        </span>
      ) : null}
    </label>
  );
}

function NeighborhoodField({
  defaultValue,
  disabled,
  extraHelperText,
}: {
  defaultValue: string;
  disabled?: boolean;
  extraHelperText?: string;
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
      <span className="text-sm font-semibold text-[#9DA3C8]">
        {NEIGHBORHOOD_FIELD_LABEL}
      </span>
      <span className="block text-sm leading-5 text-[#9DA3C8]">
        {NEIGHBORHOOD_FIELD_HELPER}
      </span>
      {extraHelperText ? (
        <span className="block text-sm leading-5 text-[#8EA2FF]">
          {extraHelperText}
        </span>
      ) : null}
      <select
        name="neighborhood"
        defaultValue={isCanonical ? defaultValue : ""}
        disabled={disabled}
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
      >
        <option value="">— ללא —</option>
        {ALL_NEIGHBORHOOD_VALUES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {showLegacy ? (
        <span className="block text-sm leading-5 text-[#FBBF24]">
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
      <span className="text-sm font-semibold text-[#9DA3C8]">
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
        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] shadow-sm placeholder:text-[#9DA3C8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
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
        className="text-sm font-medium text-[#2DD4BF]"
      >
        הפרטים עודכנו.
      </p>
    );
  }
  return (
    <p
      role="status"
      aria-live="polite"
      className="text-sm font-medium text-[#FCA5A5]"
    >
      {FAILURE_LABEL[state.reason]}
    </p>
  );
}
