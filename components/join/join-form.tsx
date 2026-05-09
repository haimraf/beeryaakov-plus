"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { getBrowserSupabaseClient } from "@/lib/supabase-browser";
import {
    buildSubmissionSuccessMessage,
    initialBusinessSubmissionFormState,
    submissionCategories,
    type BusinessSubmissionFormState,
    type BusinessSubmissionInsert,
} from "@/lib/submissions";
import type { BusinessRow } from "@/lib/businesses";

type Props = {
    publishedBusinesses: BusinessRow[];
};

export default function JoinForm({ publishedBusinesses }: Props) {
    const hasLeadCaptureConfig = Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    );

    const intentHandledRef = useRef(false);
    const [formData, setFormData] = useState<BusinessSubmissionFormState>(
        initialBusinessSubmissionFormState
    );
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState("");

    const isBusinessSubmission = formData.submitter_type === "business";
    const isOtherCategorySelected = formData.suggested_category === "אחר";

    const businessesBySlug = useMemo(() => {
        const map = new Map<string, BusinessRow>();
        for (const business of publishedBusinesses) {
            map.set(business.slug, business);
            map.set(encodeURIComponent(business.slug), business);
        }
        return map;
    }, [publishedBusinesses]);

    useEffect(() => {
        if (intentHandledRef.current) return;

        const params = new URLSearchParams(window.location.search);
        const intent = params.get("intent");
        const rawSlug = params.get("business");

        if (
            (intent !== "business-update" && intent !== "report-mistake") ||
            !rawSlug
        ) {
            return;
        }

        intentHandledRef.current = true;

        const decodedSlug = decodeURIComponent(rawSlug);
        const relatedBusiness =
            businessesBySlug.get(decodedSlug) ?? businessesBySlug.get(rawSlug);
        const businessName = relatedBusiness?.name ?? decodedSlug;
        const isUpdateIntent = intent === "business-update";

        window.setTimeout(() => {
            setSubmitted(false);
            setNotice(null);
            setSuccessMessage("");
            setFormData((current) => ({
                ...current,
                submitter_type: isUpdateIntent ? "business" : "resident",
                suggested_business_name: isUpdateIntent ? businessName : "",
                request_details: isUpdateIntent
                    ? `עדכון פרטים עבור: ${businessName} (${decodedSlug})`
                    : `דיווח על טעות עבור: ${businessName} (${decodedSlug})`,
            }));
        }, 0);
    }, [businessesBySlug]);

    function updateFormData(nextFormData: Partial<BusinessSubmissionFormState>) {
        setFormData((current) => ({
            ...current,
            ...nextFormData,
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setNotice(null);

        const nativeFormData = new FormData(event.currentTarget);
        const honeypot = String(nativeFormData.get("homepage_url") ?? "").trim();

        if (honeypot.length > 0) {
            setSuccessMessage(
                "תודה! קיבלנו את הפרטים. אם נצטרך מידע נוסף, נחזור אליכם."
            );
            setSubmitted(true);
            setFormData(initialBusinessSubmissionFormState);
            return;
        }

        if (!formData.consent_given) {
            setNotice(
                "כדי לשלוח את הפרטים צריך לאשר שימוש בהם לצורך חזרה אליכם ובדיקת הפנייה."
            );
            return;
        }

        const selectedCategory =
            formData.suggested_category === "אחר"
                ? formData.custom_category.trim()
                : formData.suggested_category;

        if (isOtherCategorySelected && selectedCategory.length === 0) {
            setNotice("בחרתם “אחר” — כתבו לנו בקצרה איזו קטגוריה מתאימה.");
            return;
        }

        setLoading(true);

        try {
            if (!hasLeadCaptureConfig) {
                setNotice("משהו השתבש בשליחה. נסו שוב בעוד רגע.");
                return;
            }

            const supabase = getBrowserSupabaseClient();

            if (!supabase) {
                throw new Error("Missing Supabase public configuration.");
            }

            const submission: BusinessSubmissionInsert = {
                submitter_type: formData.submitter_type,
                submitter_name: formData.submitter_name.trim(),
                contact_info: formData.contact_info.trim(),
                request_details: formData.request_details.trim(),
                suggested_business_name: isBusinessSubmission
                    ? formData.suggested_business_name.trim() || null
                    : null,
                suggested_category: selectedCategory || null,
                city: "באר יעקב",
                status: "pending",
                source: "homepage",
                consent_given: formData.consent_given,

                business_address: null,
                neighborhood: null,
                public_phone: null,
                public_whatsapp: null,
                opening_hours_text: null,
                website_url: null,
                social_url: null,
                service_area_type: isBusinessSubmission ? "unknown" : null,
                service_mode: null,
                service_area_note: null,
            };

            const { error } = await supabase
                .from("business_submissions")
                .insert([submission]);

            if (error) {
                throw error;
            }

            setSuccessMessage(buildSubmissionSuccessMessage(submission));
            setSubmitted(true);
            setFormData(initialBusinessSubmissionFormState);
        } catch (error) {
            console.error("Join submission error:", error);
            setNotice("משהו השתבש בשליחה. נסו שוב בעוד רגע.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section
            className="rounded-3xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.2)] sm:p-7"
            aria-labelledby="join-form-title"
        >
            {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-[#4F6FE8]">
                            טופס הצטרפות
                        </p>
                        <h2
                            id="join-form-title"
                            className="text-2xl font-semibold leading-tight text-[#EEF0FF]"
                        >
                            שליחת עסק לבדיקה
                        </h2>
                        <p className="text-sm leading-7 text-[#9DA3C8]">
                            מלאו את הפרטים הבסיסיים, ונבדוק ידנית אם העסק מתאים למאגר.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label
                            className="block text-sm font-semibold text-[#EEF0FF]"
                            htmlFor="join-type"
                        >
                            איך נגדיר אתכם?
                        </label>
                        <select
                            id="join-type"
                            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            value={formData.submitter_type}
                            onChange={(event) =>
                                updateFormData({
                                    submitter_type:
                                        event.target.value as BusinessSubmissionFormState["submitter_type"],
                                    suggested_business_name:
                                        event.target.value === "resident"
                                            ? ""
                                            : formData.suggested_business_name,
                                })
                            }
                        >
                            <option value="resident">תושב/ת</option>
                            <option value="business">בעל/ת עסק</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label
                            className="block text-sm font-semibold text-[#EEF0FF]"
                            htmlFor="join-name"
                        >
                            {isBusinessSubmission ? "שם איש קשר" : "שם מלא"}
                        </label>
                        <input
                            id="join-name"
                            required
                            type="text"
                            value={formData.submitter_name}
                            onChange={(event) =>
                                updateFormData({ submitter_name: event.target.value })
                            }
                            placeholder={
                                isBusinessSubmission ? "שם האדם שנוכל לדבר איתו" : "שם מלא"
                            }
                            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                    </div>

                    {isBusinessSubmission ? (
                        <div className="space-y-2">
                            <label
                                className="block text-sm font-semibold text-[#EEF0FF]"
                                htmlFor="join-business-name"
                            >
                                שם העסק
                            </label>
                            <input
                                id="join-business-name"
                                required
                                type="text"
                                value={formData.suggested_business_name}
                                onChange={(event) =>
                                    updateFormData({
                                        suggested_business_name: event.target.value,
                                    })
                                }
                                placeholder="שם העסק כפי שתרצו שיופיע בהמשך"
                                className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            />
                        </div>
                    ) : null}

                    <div className="space-y-2">
                        <label
                            className="block text-sm font-semibold text-[#EEF0FF]"
                            htmlFor="join-contact"
                        >
                            איך חוזרים אליכם?
                        </label>
                        <input
                            id="join-contact"
                            required
                            type="text"
                            value={formData.contact_info}
                            onChange={(event) =>
                                updateFormData({ contact_info: event.target.value })
                            }
                            placeholder="טלפון / וואטסאפ / אימייל"
                            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                    </div>

                    <div className="space-y-2">
                        <label
                            className="block text-sm font-semibold text-[#EEF0FF]"
                            htmlFor="join-category"
                        >
                            {isBusinessSubmission ? "קטגוריה" : "קטגוריה משוערת"}
                        </label>
                        <select
                            id="join-category"
                            className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            value={formData.suggested_category}
                            onChange={(event) =>
                                updateFormData({
                                    suggested_category:
                                        event.target
                                            .value as BusinessSubmissionFormState["suggested_category"],
                                    custom_category:
                                        event.target.value === "אחר" ? formData.custom_category : "",
                                })
                            }
                        >
                            <option value="">
                                {isBusinessSubmission
                                    ? "בחרו קטגוריה"
                                    : "בחרו קטגוריה אם מתאים"}
                            </option>
                            {submissionCategories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    {isOtherCategorySelected ? (
                        <div className="space-y-2">
                            <label
                                className="block text-sm font-semibold text-[#EEF0FF]"
                                htmlFor="join-custom-category"
                            >
                                כתבו קטגוריה מתאימה
                            </label>
                            <input
                                id="join-custom-category"
                                required
                                type="text"
                                value={formData.custom_category}
                                onChange={(event) =>
                                    updateFormData({ custom_category: event.target.value })
                                }
                                placeholder="לדוגמה: חנות משקאות, קיוסק, סטודיו לעיצוב..."
                                className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            />
                        </div>
                    ) : null}

                    <div className="space-y-2">
                        <label
                            className="block text-sm font-semibold text-[#EEF0FF]"
                            htmlFor="join-request"
                        >
                            {isBusinessSubmission
                                ? "מה העסק עושה?"
                                : "על איזה עסק, שירות או בעל מקצוע תרצו להמליץ?"}
                        </label>
                        <textarea
                            id="join-request"
                            required
                            value={formData.request_details}
                            onChange={(event) =>
                                updateFormData({ request_details: event.target.value })
                            }
                            placeholder={
                                isBusinessSubmission
                                    ? "ספרו בקצרה מה העסק מציע, למי השירות מתאים, ואיפה הוא ניתן."
                                    : "לדוגמה: מספרה, טכנאי מזגנים, חוג ילדים, קפה שכונתי..."
                            }
                            className="min-h-32 w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                    </div>

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
                    >
                        <label htmlFor="homepage_url">Homepage URL</label>
                        <input
                            id="homepage_url"
                            name="homepage_url"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            defaultValue=""
                        />
                    </div>

                    <label className="flex items-start gap-3 rounded-2xl border border-[rgba(99,108,200,0.25)] bg-[#111220] p-3 text-sm leading-7 text-[#9DA3C8]">
                        <input
                            required
                            type="checkbox"
                            checked={formData.consent_given}
                            onChange={(event) =>
                                updateFormData({ consent_given: event.target.checked })
                            }
                            className="mt-1 h-4 w-4 rounded border-[rgba(99,108,200,0.45)] bg-[#1C1E33] accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                        <span>
                            אני מאשר/ת שימוש בפרטים לצורך חזרה אליי ובדיקת הפנייה במסגרת BY+.
                        </span>
                    </label>

                    <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-xs leading-6 text-[#9DA3C8]">
                        ההופעה הבסיסית ב־BY+ היא בחינם. הפרטים נבדקים ידנית לפני פרסום,
                        ולא יוצגו באתר בלי בדיקה ואישור.
                    </p>

                    <div className="flex justify-center pt-1">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex w-full min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-7 py-3 text-sm font-black text-white shadow-[0_12px_30px_rgba(79,111,232,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(79,111,232,0.34)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {loading
                                ? "שולחים..."
                                : isBusinessSubmission
                                    ? "שלחו עסק לבדיקה"
                                    : "שלחו המלצה לבדיקה"}
                        </button>
                    </div>

                    {notice ? (
                        <p className="rounded-2xl border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.08)] px-4 py-3 text-sm leading-7 text-[#FBBF24]">
                            {notice}
                        </p>
                    ) : null}
                </form>
            ) : (
                <div className="space-y-3 py-6 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#2DD4BF] bg-[rgba(45,212,191,0.12)] text-3xl text-[#2DD4BF]">
                        ✓
                    </div>
                    <p
                        aria-live="polite"
                        className="mx-auto max-w-md text-base font-semibold leading-7 text-[#EEF0FF] sm:text-lg sm:leading-8"
                    >
                        {successMessage}
                    </p>
                    <p className="mx-auto max-w-md text-xs leading-6 text-[#9DA3C8]">
                        הפרטים לא יפורסמו באתר לפני בדיקה ואישור.
                    </p>
                </div>
            )}
        </section>
    );
}