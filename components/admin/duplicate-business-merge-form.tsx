"use client";

import { useActionState, useMemo, useState } from "react";

import {
  mergeDuplicateBusinessDraftFromForm,
  type DuplicateBusinessMergeResult,
} from "@/app/admin/submissions/actions";
import AdminReturnToInput from "@/components/admin/admin-return-to-input";
import type { BusinessRow } from "@/lib/businesses";
import { findLikelyDuplicateBusinesses } from "@/lib/submissions";

const MERGE_FIELDS = [
  ["description", "תיאור"],
  ["address", "כתובת"],
  ["neighborhood", "אזור"],
  ["service_area_type", "סוג שירות"],
  ["service_mode", "אופן שירות"],
  ["service_area_note", "הערת שירות"],
  ["public_phone", "טלפון"],
  ["public_whatsapp", "וואטסאפ"],
  ["opening_hours_text", "שעות טקסט"],
  ["availability_mode", "מצב זמינות"],
  ["opening_hours_structured", "שעות מובנות"],
  ["availability_note", "הערת זמינות"],
  ["website_url", "אתר"],
  ["ordering_url", "קישור הזמנה"],
  ["social_url", "אינסטגרם / רשת חברתית"],
] as const;

type MergeField = (typeof MERGE_FIELDS)[number][0];

const FAILURE_LABEL: Record<
  Extract<DuplicateBusinessMergeResult, { ok: false }> ["reason"],
  string
> = {
  forbidden: "אין הרשאה לבצע מיזוג עסקים.",
  invalid: "נתוני המיזוג אינם תקינים.",
  confirmation_required: "יש לאשר במפורש דריסה של שדה קיים.",
  config: "חסרה הגדרת שרת נדרשת.",
  not_found: "טיוטת המקור או עסק היעד לא נמצאו.",
  wrong_state: "רק טיוטה פעילה יכולה להתמזג לעסק פעיל.",
  same_business: "עסק המקור ועסק היעד חייבים להיות שונים.",
  no_fields: "בחרו לפחות שדה אחד בעל ערך להעברה.",
  db: "שמירת המיזוג נכשלה. נסו שוב או בדקו את הנתונים.",
};

type Props = {
  source: BusinessRow;
  candidates: BusinessRow[];
};

function hasValue(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined;
}

function valueFor(business: BusinessRow, field: MergeField): unknown {
  const value = business[field];
  return field === "availability_mode" && value === "unknown" ? null : value;
}

function valueLabel(value: unknown): string {
  if (!hasValue(value)) return "ריק";
  return typeof value === "object" ? "ערך מובנה" : String(value);
}

export default function DuplicateBusinessMergeForm({ source, candidates }: Props) {
  const mergeCandidates = useMemo(
    () =>
      candidates.filter(
        (candidate) =>
          candidate.id !== source.id && candidate.status !== "duplicate_merged"
      ),
    [candidates, source.id]
  );
  const likelyIds = useMemo(
    () =>
      new Set(
        findLikelyDuplicateBusinesses(source, mergeCandidates).map(
          (match) => match.business.id
        )
      ),
    [mergeCandidates, source]
  );
  const [targetId, setTargetId] = useState([...likelyIds][0] ?? "");
  const [selectedFields, setSelectedFields] = useState<MergeField[]>([]);
  const target =
    mergeCandidates.find((candidate) => candidate.id === targetId) ?? null;
  const availableFields = MERGE_FIELDS.filter(([field]) =>
    hasValue(valueFor(source, field))
  );
  const overwriteCount = target
    ? selectedFields.filter((field) => hasValue(valueFor(target, field))).length
    : 0;
  const [state, formAction, isPending] = useActionState<
    DuplicateBusinessMergeResult | null,
    FormData
  >(mergeDuplicateBusinessDraftFromForm, null);

  if (source.status !== "draft" || mergeCandidates.length === 0) return null;

  return (
    <details className="group rounded-xl border border-[rgba(251,191,36,0.34)] bg-[rgba(251,191,36,0.06)]">
      <summary className="cursor-pointer list-none px-3 py-3 text-base font-semibold text-[#FDE68A] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]">
        <span className="mr-1 inline-block transition-transform group-open:rotate-90">
          ▸
        </span>
        מזג לעסק קיים
      </summary>
      <form action={formAction} className="space-y-3 border-t border-[rgba(251,191,36,0.24)] p-3">
        <input type="hidden" name="source_business_id" value={source.id} />
        <AdminReturnToInput />
        <p className="text-sm leading-6 text-[#D7D9EA]">
          בוחרים עסק יעד ואז רק את הפרטים להעברה. שום שדה אינו נבחר מראש, ושדה מלא בעסק היעד דורש אישור מפורש לפני דריסה.
        </p>

        <label className="block space-y-1 text-sm font-semibold text-[#D7D9EA]">
          <span>עסק יעד</span>
          <select
            name="target_business_id"
            value={targetId}
            onChange={(event) => setTargetId(event.target.value)}
            disabled={isPending}
            className="w-full rounded-xl border border-[rgba(251,191,36,0.34)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          >
            <option value="">בחרו עסק יעד</option>
            {mergeCandidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {likelyIds.has(candidate.id) ? "★ " : ""}
                {candidate.name} · /business/{candidate.slug}
              </option>
            ))}
          </select>
        </label>

        {target ? (
          <>
            <a
              href={`/business/${encodeURIComponent(target.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-lg border border-[rgba(45,212,191,0.32)] px-2.5 py-1.5 text-sm font-semibold text-[#5DE5D2] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
            >
              פתחו את כרטיס היעד
            </a>
            <fieldset className="space-y-2 rounded-xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-3">
              <legend className="px-1 text-sm font-semibold text-[#D7D9EA]">
                תצוגה מקדימה: מה יועבר
              </legend>
              <p className="text-sm leading-5 text-[#9DA3C8]">
                סמנו רק פרטים שנבדקו. צהוב מציין שדה קיים שיישאר ללא שינוי אלא אם תסמנו אותו ותאשרו דריסה.
              </p>
              {availableFields.map(([field, label]) => {
                const selected = selectedFields.includes(field);
                const targetIsFull = hasValue(valueFor(target, field));
                return (
                  <label
                    key={field}
                    className="grid gap-1 rounded-lg border border-[rgba(99,108,200,0.14)] p-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]"
                  >
                    <input
                      type="checkbox"
                      name="merge_field"
                      value={field}
                      checked={selected}
                      onChange={(event) =>
                        setSelectedFields((current) =>
                          event.target.checked
                            ? [...new Set([...current, field])]
                            : current.filter((item) => item !== field)
                        )
                      }
                      disabled={isPending}
                      className="mt-1 h-4 w-4 accent-[#2DD4BF]"
                    />
                    <span className="font-semibold text-[#EEF0FF]">{label}</span>
                    <span
                      className={
                        targetIsFull && !selected
                          ? "text-[#FDE68A]"
                          : "text-[#9DA3C8]"
                      }
                    >
                      מקור: {valueLabel(valueFor(source, field))}
                      <br />
                      יעד: {valueLabel(valueFor(target, field))}
                      {targetIsFull && !selected
                        ? " · נשאר ללא שינוי"
                        : " · יועבר"}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {overwriteCount > 0 ? (
              <label className="flex items-start gap-2 rounded-xl border border-[rgba(251,191,36,0.34)] bg-[rgba(251,191,36,0.08)] p-3 text-sm leading-6 text-[#FDE68A]">
                <input
                  type="checkbox"
                  name="confirm_overwrite"
                  value="true"
                  required
                  disabled={isPending}
                  className="mt-1 h-4 w-4 accent-[#FBBF24]"
                />
                <span>
                  אני מאשר/ת דריסה של {overwriteCount} שדות קיימים בעסק היעד. הבחירה והערת המיזוג יישמרו בהיסטוריה.
                </span>
              </label>
            ) : null}
          </>
        ) : null}

        <label className="block space-y-1 text-sm font-semibold text-[#D7D9EA]">
          <span>הערת אדמין</span>
          <textarea
            name="merge_note"
            rows={2}
            disabled={isPending}
            defaultValue="כפילות של עסק קיים. הפרטים נבדקו ומוזגו לכרטיס הראשי; אין לפרסם את טיוטת המקור."
            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-3 py-2 text-base text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:opacity-60"
          />
        </label>

        {state && !state.ok ? (
          <p role="alert" className="rounded-lg bg-[rgba(248,113,113,0.12)] px-3 py-2 text-sm leading-5 text-[#FCA5A5]">
            {FAILURE_LABEL[state.reason]}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending || !target || selectedFields.length === 0}
          className="rounded-xl bg-[#FBBF24] px-3 py-2 text-base font-semibold text-[#161728] transition hover:bg-[#FCD34D] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "ממזג…" : "שמור מיזוג והעבר להיסטוריה"}
        </button>
      </form>
    </details>
  );
}