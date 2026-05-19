"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import {
    buildSubmissionSuccessMessage,
    hasEnoughDigits,
    hasValidContact,
    initialBusinessSubmissionFormState,
    isLikelyValidUrl,
    looksLikeDigitOnlyAddress,
    looksLikePlaceholderUrl,
    normalizeUrl,
    submissionCategories,
    submissionServiceModeOptions,
    type BusinessSubmissionFormState,
    type SubmissionServiceAreaType,
    type SubmissionServiceMode,
    type SubmitterType,
} from "@/lib/submissions";
import {
    ALL_NEIGHBORHOOD_VALUES,
    NEIGHBORHOOD_FIELD_LABEL,
    normalizeNeighborhood,
} from "@/lib/neighborhoods";
import type { BusinessRow } from "@/lib/businesses";
import { FACEBOOK_PAGE_URL } from "@/lib/social-links";
import PublicIcon from "@/components/shared/public-icon";

type Props = {
    publishedBusinesses: BusinessRow[];
};

type FieldHintTone = "required" | "optional" | "recommended";

const FIELD_HINT_STYLES: Record<FieldHintTone, string> = {
    required:
        "border-[rgba(45,212,191,0.42)] bg-[rgba(45,212,191,0.1)] text-[#5EEAD4]",
    optional:
        "border-[rgba(99,108,200,0.32)] bg-white/[0.04] text-[#9DA3C8]",
    recommended:
        "border-[rgba(251,191,36,0.32)] bg-[rgba(251,191,36,0.08)] text-[#FBBF24]",
};

function FieldHint({ tone, children }: { tone: FieldHintTone; children: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none ${FIELD_HINT_STYLES[tone]}`}
        >
            {children}
        </span>
    );
}

function FieldHelp({
    title,
    children,
}: {
    title: string;
    children: string;
}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDetailsElement | null>(null);

    useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: PointerEvent) {
            if (!containerRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown() {
            setOpen(false);
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <details
            ref={containerRef}
            open={open}
            className="group relative inline-block text-right"
        >
            <summary
                onClick={(event) => {
                    event.preventDefault();
                    setOpen((current) => !current);
                }}
                className="inline-flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-full border border-[rgba(45,212,191,0.45)] bg-[rgba(45,212,191,0.12)] text-[#5EEAD4] shadow-[0_0_0_3px_rgba(45,212,191,0.04)] transition hover:-translate-y-0.5 hover:bg-[rgba(45,212,191,0.18)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#0D0E1A] [&::-webkit-details-marker]:hidden"
                aria-label={title}
            >
                <PublicIcon name="help-circle" className="h-4 w-4" />
            </summary>
            <div className="mt-2 rounded-2xl border border-[rgba(45,212,191,0.28)] bg-[#0B1220] p-3 text-xs leading-6 text-[#C8D0F2] shadow-[0_16px_38px_rgba(2,6,20,0.45)] sm:absolute sm:right-0 sm:top-8 sm:z-20 sm:w-72">
                <p className="font-black text-[#5EEAD4]">{title}</p>
                <p className="mt-1">{children}</p>
            </div>
        </details>
    );
}

export default function JoinForm({ publishedBusinesses }: Props) {
    const hasLeadCaptureConfig = Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
    );

    const intentHandledRef = useRef(false);
    const consentAreaRef = useRef<HTMLLabelElement | null>(null);
    const consentInputRef = useRef<HTMLInputElement | null>(null);
    const [formData, setFormData] = useState<BusinessSubmissionFormState>(
        initialBusinessSubmissionFormState
    );
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState("");
    // Captured at submit time so the success view can branch on flow type
    // even after we reset formData.
    const [submittedAsBusiness, setSubmittedAsBusiness] = useState(false);

    const isBusinessSubmission = formData.submitter_type === "business";
    const isOtherCategorySelected = formData.suggested_category === "אחר";
    const isExternalProvider =
        isBusinessSubmission &&
        (formData.service_area_type === "serves_beer_yaakov" ||
            formData.service_mode === "nearby_location");
    const publicPhoneLooksShort =
        formData.public_phone.trim().length > 0 &&
        !hasEnoughDigits(formData.public_phone);
    const publicWhatsappLooksShort =
        isBusinessSubmission &&
        formData.public_whatsapp.trim().length > 0 &&
        !hasEnoughDigits(formData.public_whatsapp);
    const addressLooksLikeDigits = looksLikeDigitOnlyAddress(
        formData.business_address
    );
    const websiteLooksLikePlaceholder = looksLikePlaceholderUrl(
        formData.website_url
    );
    const socialLooksLikePlaceholder =
        isBusinessSubmission && looksLikePlaceholderUrl(formData.social_url);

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
        const isBusinessSubmitterParam = params.get("submitter") === "business";
        const rawQuery = params.get("q");

        if (
            (intent === "business-update" || intent === "report-mistake") &&
            rawSlug
        ) {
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

            return;
        }

        const query = rawQuery?.trim();

        if (query) {
            intentHandledRef.current = true;

            window.setTimeout(() => {
                setSubmitted(false);
                setNotice(null);
                setSuccessMessage("");
                setFormData((current) => ({
                    ...current,
                    submitter_type: isBusinessSubmitterParam
                        ? "business"
                        : "resident",
                    request_details: isBusinessSubmitterParam
                        ? `אני נותן/ת שירות שמתאים לחיפוש: ${query}. אשמח להופיע במאגר BY+ אם זה מתאים.`
                        : `חיפשתי באתר ולא מצאתי: ${query}. אשמח שתבדקו אם יש עסק מתאים להוסיף למאגר.`,
                }));
            }, 0);

            return;
        }

        if (isBusinessSubmitterParam) {
            intentHandledRef.current = true;
            window.setTimeout(() => {
                setFormData((current) => ({
                    ...current,
                    submitter_type: "business",
                }));
            }, 0);
        }
    }, [businessesBySlug]);

    function updateFormData(nextFormData: Partial<BusinessSubmissionFormState>) {
        setFormData((current) => ({
            ...current,
            ...nextFormData,
        }));
    }

    function appendServiceAreaChip(chipText: string) {
        setFormData((current) => {
            const existing = current.service_area_note.trim();
            if (existing.length === 0) {
                return { ...current, service_area_note: chipText };
            }
            if (existing.includes(chipText)) {
                return current;
            }
            return {
                ...current,
                service_area_note: `${existing} / ${chipText}`,
            };
        });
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
                "כדי לשלוח את הפנייה צריך לאשר שימוש בפרטים לצורך בדיקת הפנייה וחזרה אליכם."
            );
            requestAnimationFrame(() => {
                consentAreaRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                });
                consentInputRef.current?.focus({ preventScroll: true });
            });
            return;
        }

        if (!hasValidContact(formData.contact_info)) {
            setNotice(
                "כתבו טלפון/וואטסאפ עם לפחות 9 ספרות או אימייל תקין, כדי שנוכל לחזור אליכם."
            );
            return;
        }

        const selectedCategory =
            formData.suggested_category === "אחר"
                ? formData.custom_category.trim()
                : formData.suggested_category;

        if (isOtherCategorySelected && selectedCategory.length === 0) {
            setNotice("בחרתם “אחר”, כתבו לנו בקצרה איזו קטגוריה מתאימה.");
            return;
        }

        const hasResidentBusinessClue =
            selectedCategory.length > 0 ||
            formData.request_details.trim().length > 0 ||
            formData.suggested_business_name.trim().length > 0 ||
            formData.business_address.trim().length > 0 ||
            formData.public_phone.trim().length > 0 ||
            formData.website_url.trim().length > 0;

        if (!isBusinessSubmission && !hasResidentBusinessClue) {
            setNotice(
                "כדי שנדע את מי לבדוק, הוסיפו לפחות שם עסק, קישור, טלפון או משפט קצר. לא צריך למלא הכל."
            );
            return;
        }

        if (!isLikelyValidUrl(formData.website_url)) {
            setNotice(
                isBusinessSubmission
                    ? "הקישור לאתר / Wolt / Google נראה לא תקין. אפשר להשאיר ריק או לתקן ולנסות שוב."
                    : "הקישור לעסק נראה לא תקין. אפשר להשאיר ריק או לתקן ולנסות שוב."
            );
            return;
        }

        if (isBusinessSubmission) {
            if (!isLikelyValidUrl(formData.social_url)) {
                setNotice(
                    "הקישור לפייסבוק / אינסטגרם נראה לא תקין. אפשר להשאיר ריק או לתקן ולנסות שוב."
                );
                return;
            }
        }

        setLoading(true);

        try {
            if (!hasLeadCaptureConfig) {
                setNotice("משהו השתבש בשליחה. נסו שוב בעוד רגע.");
                return;
            }

            const response = await fetch("/api/public-submissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    suggested_category: selectedCategory || null,
                    website_url: normalizeUrl(formData.website_url),
                    social_url: normalizeUrl(formData.social_url),
                    neighborhood: normalizeNeighborhood(formData.neighborhood),
                    homepage_url: honeypot,
                }),
            });

            const payload = (await response.json().catch(() => null)) as
                | { ok?: boolean; reason?: string; message?: string }
                | null;

            if (!response.ok || !payload?.ok) {
                if (payload?.reason === "throttled" && payload.message) {
                    setNotice(payload.message);
                    return;
                }
                throw new Error("Submission failed");
            }

            const successPayload = {
                submitter_type: formData.submitter_type,
                submitter_name: formData.submitter_name.trim(),
                contact_info: formData.contact_info.trim(),
                request_details: formData.request_details.trim(),
                suggested_business_name: formData.suggested_business_name.trim() || null,
                suggested_category: selectedCategory || null,
                city: "באר יעקב" as const,
                status: "pending" as const,
                source: "homepage" as const,
                consent_given: formData.consent_given,
                business_address: formData.business_address.trim() || null,
                neighborhood: isBusinessSubmission
                    ? normalizeNeighborhood(formData.neighborhood)
                    : null,
                public_phone: formData.public_phone.trim() || null,
                public_whatsapp: isBusinessSubmission
                    ? formData.public_whatsapp.trim() || null
                    : null,
                opening_hours_text: isBusinessSubmission
                    ? formData.opening_hours_text.trim() || null
                    : null,
                website_url: normalizeUrl(formData.website_url),
                social_url: isBusinessSubmission ? normalizeUrl(formData.social_url) : null,
                service_area_type: isBusinessSubmission
                    ? formData.service_mode === "nearby_location"
                        ? "serves_beer_yaakov"
                        : formData.service_area_type
                    : null,
                service_mode: formData.service_mode || null,
                service_area_note: isBusinessSubmission
                    ? formData.service_area_note.trim() || null
                    : null,
            };

            setSuccessMessage(buildSubmissionSuccessMessage(successPayload));
            setSubmittedAsBusiness(isBusinessSubmission);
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
                            שליחת עסק, בעל מקצוע או נותן שירות לבדיקה
                        </h2>
                        <p className="text-sm leading-7 text-[#9DA3C8]">
                            מלאו את הפרטים, ונבדוק ידנית אם זה מתאים למאגר.
                        </p>
                        <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-sm leading-7 text-[#C8D0F2]">
                            הכרטיס הבסיסי ב־BY+ הוא ללא עלות, בכפוף לבדיקה ואישור.
                        </p>
                    </div>

                    <fieldset className="space-y-3">
                        <legend className="block text-sm font-semibold text-[#EEF0FF]">
                            מה אתם רוצים לשלוח?
                        </legend>
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs leading-6 text-[#9DA3C8]">
                                בחרו את המסלול שמתאים לפנייה.
                            </p>
                            <FieldHelp title="לא בטוחים מה לבחור?">
                                אם זה העסק שלכם, בחרו בעל/ת עסק. אם אתם רק ממליצים על עסק שמכירים, בחרו תושב/ת.
                            </FieldHelp>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {[
                                {
                                    value: "resident" as SubmitterType,
                                    title: "אני תושב/ת שממליץ/ה על עסק",
                                    helper:
                                        "ממליצים על עסק או נותן שירות שאתם מכירים. גם פרטים חלקיים מספיקים.",
                                },
                                {
                                    value: "business" as SubmitterType,
                                    title: "אני בעל/ת עסק או נותן שירות",
                                    helper:
                                        "שולחים את העסק או השירות שלכם לבדיקה לקראת פרסום.",
                                },
                            ].map((option) => {
                                const selected =
                                    formData.submitter_type === option.value;
                                return (
                                    <label
                                        key={option.value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-right transition ${
                                            selected
                                                ? "border-[#2DD4BF] bg-[rgba(45,212,191,0.08)] shadow-[0_10px_26px_rgba(45,212,191,0.16)]"
                                                : "border-[rgba(99,108,200,0.22)] bg-[#111220] hover:border-[rgba(45,212,191,0.4)]"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="submitter_type"
                                            value={option.value}
                                            checked={selected}
                                            onChange={() =>
                                                updateFormData({
                                                    submitter_type: option.value,
                                                })
                                            }
                                            className="mt-1 h-4 w-4 accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                        />
                                        <span className="block space-y-1">
                                            <span className="block text-sm font-semibold text-[#EEF0FF]">
                                                {option.title}
                                            </span>
                                            <span className="block text-xs leading-6 text-[#9DA3C8]">
                                                {option.helper}
                                            </span>
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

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
                            <div className="flex flex-wrap items-center gap-2">
                                <label
                                    className="flex items-center gap-2 text-sm font-semibold text-[#EEF0FF]"
                                    htmlFor="join-business-name"
                                >
                                    <span>שם העסק / נותן השירות</span>
                                    <FieldHint tone="required">חובה</FieldHint>
                                </label>
                                <FieldHelp title="אין שם עסק רשמי?">
                                    אפשר לכתוב שם פרטי + תחום, למשל “דנה קונדיטוריה ביתית” או “יוסי טכנאי מזגנים”.
                                </FieldHelp>
                            </div>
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
                                placeholder="שם העסק או נותן השירות כפי שתרצו שיופיע בהמשך"
                                className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            />
                        </div>
                    ) : null}

                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="flex items-center gap-2 text-sm font-semibold text-[#EEF0FF]"
                                htmlFor="join-contact"
                            >
                                <span>איך חוזרים אליכם?</span>
                                <FieldHint tone="required">חובה</FieldHint>
                            </label>
                            <FieldHelp title="זה לא בהכרח יוצג באתר">
                                זה פרט לחזרה אליכם לצורך בדיקה. מספר לפרסום באתר נמצא בהמשך ונבדק לפני פרסום.
                            </FieldHelp>
                        </div>
                        <p className="text-xs leading-6 text-[#9DA3C8]">
                            {isBusinessSubmission
                                ? "טלפון, וואטסאפ או אימייל כדי שנוכל לשאול שאלת המשך אם צריך."
                                : "פרטי הקשר שלכם משמשים רק את BY+ לחזרה אליכם אם נצטרך להשלים משהו. הם לא פרטי העסק ולא יפורסמו."}
                        </p>
                        {isBusinessSubmission ? (
                            <p className="text-xs leading-6 text-[#C8D0F2]">
                                זה מספר לחזרה אליכם. פרטי העסק שיופיעו בכרטיס אפשר למלא בהמשך או שנאמת ידנית.
                            </p>
                        ) : null}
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

                    {!isBusinessSubmission ? (
                        <section
                            aria-labelledby="resident-known-business-title"
                            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-4"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <h3
                                        id="resident-known-business-title"
                                        className="text-sm font-semibold text-[#EEF0FF]"
                                    >
                                        פרטי העסק המומלץ, אם ידוע
                                    </h3>
                                    <FieldHint tone="optional">לא חובה</FieldHint>
                                </div>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    גם שם חלקי, טלפון, קישור או משפט קצר יכולים להספיק כדי שנתחיל בדיקה.
                                </p>
                                <p className="text-xs leading-6 text-[#5B6080]">
                                    זו המלצה של תושב/ת, לא פנייה רשמית של בעל העסק.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="block text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-resident-business-name"
                                >
                                    שם העסק / שם בעל המקצוע
                                </label>
                                <input
                                    id="join-resident-business-name"
                                    type="text"
                                    value={formData.suggested_business_name}
                                    onChange={(event) =>
                                        updateFormData({
                                            suggested_business_name: event.target.value,
                                        })
                                    }
                                    placeholder="לדוגמה: המספרה של דנה, יוסי טכנאי מזגנים"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label
                                        className="block text-sm font-medium text-[#EEF0FF]"
                                        htmlFor="join-resident-business-phone"
                                    >
                                        טלפון או וואטסאפ של העסק
                                    </label>
                                    <input
                                        id="join-resident-business-phone"
                                        type="tel"
                                        value={formData.public_phone}
                                        onChange={(event) =>
                                            updateFormData({ public_phone: event.target.value })
                                        }
                                        placeholder="אם ידוע"
                                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                    />
                                    {publicPhoneLooksShort ? (
                                        <p className="text-xs leading-6 text-[#FBBF24]">
                                            המספר נראה קצר מדי. אפשר להשאיר ריק או לתקן.
                                        </p>
                                    ) : null}
                                </div>

                                <div className="space-y-2">
                                    <label
                                        className="block text-sm font-medium text-[#EEF0FF]"
                                        htmlFor="join-resident-business-area"
                                    >
                                        כתובת / אזור שירות
                                    </label>
                                    <input
                                        id="join-resident-business-area"
                                        type="text"
                                        value={formData.business_address}
                                        onChange={(event) =>
                                            updateFormData({
                                                business_address: event.target.value,
                                            })
                                        }
                                        placeholder="כתובת, שכונה או אזור פעילות"
                                        className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                    />
                                    {addressLooksLikeDigits ? (
                                        <p className="text-xs leading-6 text-[#FBBF24]">
                                            זה נראה כמו מספר ולא כתובת. אם אין כתובת לפרסום, אפשר להשאיר ריק ולציין אזור פעילות.
                                        </p>
                                    ) : null}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="block text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-resident-business-link"
                                >
                                    קישור לגוגל / וולט / אינסטגרם / פייסבוק / אתר
                                </label>
                                <input
                                    id="join-resident-business-link"
                                    type="text"
                                    inputMode="url"
                                    autoComplete="url"
                                    value={formData.website_url}
                                    onChange={(event) =>
                                        updateFormData({ website_url: event.target.value })
                                    }
                                    placeholder="אם יש קישור שמצאתם"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {websiteLooksLikePlaceholder ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        זה נראה כמו דוגמה ולא קישור אמיתי. אפשר להשאיר ריק.
                                    </p>
                                ) : null}
                            </div>
                        </section>
                    ) : null}

                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="flex items-center gap-2 text-sm font-semibold text-[#EEF0FF]"
                                htmlFor="join-category"
                            >
                                <span>{isBusinessSubmission ? "קטגוריה" : "קטגוריה משוערת"}</span>
                                {isBusinessSubmission ? (
                                    <FieldHint tone="required">חובה</FieldHint>
                                ) : (
                                    <FieldHint tone="optional">לא חובה</FieldHint>
                                )}
                            </label>
                            <FieldHelp title="איך לבחור קטגוריה?">
                                בחרו את הכי קרובה. אם אין התאמה טובה, בחרו “אחר” וכתבו במילים שלכם.
                            </FieldHelp>
                        </div>
                        <select
                            id="join-category"
                            required={isBusinessSubmission}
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
                        <p className="text-xs leading-6 text-[#9DA3C8]">
                            לא בטוחים? בחרו את הקרוב ביותר. לדוגמה: מתנפחים וימי הולדת תחת ‘אירועים ופנאי’, בייביסיטר תחת ‘משפחה וילדים’.
                        </p>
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
                        <div className="flex flex-wrap items-center gap-2">
                            <label
                                className="flex items-center gap-2 text-sm font-semibold text-[#EEF0FF]"
                                htmlFor="join-request"
                            >
                                <span>
                                    {isBusinessSubmission
                                        ? "מה העסק או השירות מציע, בקצרה?"
                                        : "למה אתם ממליצים על העסק?"}
                                </span>
                                {isBusinessSubmission ? (
                                    <FieldHint tone="required">חובה</FieldHint>
                                ) : null}
                            </label>
                            <FieldHelp title="משפט אחד מספיק">
                                לא צריך טקסט שיווקי מושלם. כתבו מה עושים, למי זה מתאים, ואיפה השירות ניתן.
                            </FieldHelp>
                        </div>
                        {isBusinessSubmission ? (
                            <p className="text-xs leading-6 text-[#9DA3C8]">
                                משפט או שניים מספיקים. לדוגמה: ‘קונדיטוריה ביתית’, ‘טכנאי מזגנים’, ‘חוג לילדים’.
                            </p>
                        ) : (
                            <p className="text-xs leading-6 text-[#9DA3C8]">
                                אפשר לצרף בתיאור קישור לגוגל / וולט / אינסטגרם / פייסבוק / אתר, אם יש.
                            </p>
                        )}
                        <textarea
                            id="join-request"
                            required={isBusinessSubmission}
                            value={formData.request_details}
                            onChange={(event) =>
                                updateFormData({ request_details: event.target.value })
                            }
                            placeholder={
                                isBusinessSubmission
                                    ? "ספרו בקצרה מה העסק או השירות מציע, למי הוא מתאים, ואיפה הוא ניתן."
                                    : "לדוגמה: שירות מצוין ומהיר, מחיר הוגן, מגיעים עד הבית, מומלץ לילדים..."
                            }
                            className="min-h-32 w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                    </div>

                    {isBusinessSubmission ? (
                        <section
                            aria-labelledby="business-optional-title"
                            className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#111220] p-4"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <h3
                                        id="business-optional-title"
                                        className="text-sm font-semibold text-[#EEF0FF]"
                                    >
                                        פרטים שיעזרו לנו לאשר מהר יותר
                                    </h3>
                                    <FieldHint tone="optional">לא חובה</FieldHint>
                                </div>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    לא חייבים לדעת הכל עכשיו. כל פרט שתוסיפו פותח לנו את הבדיקה הידנית. הפרטים האלה יוצגו לציבור רק אחרי אישור.
                                </p>
                            </div>

                            <section
                                aria-labelledby="join-service-area-title"
                                className="space-y-3 rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#1C1E33] p-3"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4
                                            id="join-service-area-title"
                                            className="text-sm font-semibold text-[#EEF0FF]"
                                        >
                                            האם העסק או נותן השירות נמצא בבאר יעקב?
                                        </h4>
                                        <FieldHelp title="גם שירות מבחוץ יכול להתאים">
                                            אם אתם מגיעים לבאר יעקב, עושים משלוחים או נותנים שירות אונליין לתושבים, סמנו את האפשרות השנייה.
                                        </FieldHelp>
                                    </div>
                                    <p className="text-xs leading-6 text-[#9DA3C8]">
                                        אם העסק או נותן השירות נמצא מחוץ לעיר אבל נותן שירות לתושבים, סמנו את האפשרות המתאימה.
                                    </p>
                                    <p className="text-xs leading-6 text-[#9DA3C8]">
                                        גם עסק מחוץ לעיר יכול להופיע אם הוא נותן שירות אמיתי לתושבי באר יעקב.
                                    </p>
                                </div>

                                <fieldset className="space-y-2">
                                    <legend className="sr-only">האם העסק או נותן השירות נמצא בבאר יעקב?</legend>
                                    {[
                                        {
                                            value: "local",
                                            label: "נמצא בבאר יעקב",
                                            helper: null,
                                        },
                                        {
                                            value: "serves_beer_yaakov",
                                            label:
                                                "לא נמצא בבאר יעקב, אבל נותן שירות לתושבי העיר",
                                            helper:
                                                "למשל משלוחים, הגעה לבית הלקוח, אונליין, או מיקום קרוב בתיאום מראש.",
                                        },
                                        {
                                            value: "unknown",
                                            label: "לא בטוח / נבדוק יחד",
                                            helper: null,
                                        },
                                    ].map((option) => (
                                        <label
                                            key={option.value}
                                            className="flex items-start gap-3 rounded-xl border border-[rgba(99,108,200,0.2)] bg-[#111220] p-3 text-sm leading-6 text-[#C3C8E8]"
                                        >
                                            <input
                                                type="radio"
                                                name="service_area_type"
                                                value={option.value}
                                                checked={formData.service_area_type === option.value}
                                                onChange={(event) => {
                                                    const nextType = event.target
                                                        .value as SubmissionServiceAreaType;
                                                    updateFormData({
                                                        service_area_type: nextType,
                                                    });
                                                }}
                                                className="mt-1 h-4 w-4 border-[rgba(99,108,200,0.45)] bg-[#1C1E33] accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                            />
                                            <span className="block space-y-1">
                                                <span className="block">{option.label}</span>
                                                {option.helper ? (
                                                    <span className="block text-xs leading-6 text-[#9DA3C8]">
                                                        {option.helper}
                                                    </span>
                                                ) : null}
                                            </span>
                                        </label>
                                    ))}
                                </fieldset>

                                {isBusinessSubmission ? (
                                    <div className="space-y-3">
                                        <label className="block space-y-2">
                                            <span className="block text-sm font-medium text-[#EEF0FF]">
                                                איך השירות ניתן לתושבי באר יעקב?
                                            </span>
                                            <span className="block text-xs leading-6 text-[#9DA3C8]">
                                                בחרו את האפשרות שהכי מתאימה. לא בטוחים? סמנו ‘לא בטוח’ ואנחנו נבדוק ידנית.
                                            </span>
                                            <span className="block text-xs leading-6 text-[#9DA3C8]">
                                                למשל: מגיעים לעסק, העסק מגיע אליכם, בתיאום מראש, משלוחים או אונליין.
                                            </span>
                                            <select
                                                value={formData.service_mode}
                                                onChange={(event) =>
                                                    updateFormData({
                                                        service_mode: event.target
                                                            .value as SubmissionServiceMode | "",
                                                        service_area_type:
                                                            event.target.value === "nearby_location"
                                                                ? "serves_beer_yaakov"
                                                                : formData.service_area_type,
                                                    })
                                                }
                                                className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                            >
                                                <option value="">בחרו אפשרות</option>
                                                {submissionServiceModeOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <div className="space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <label
                                                    className="block text-sm font-medium text-[#EEF0FF]"
                                                    htmlFor="join-service-area-note"
                                                >
                                                    הערה קצרה על השירות לאזור
                                                </label>
                                                <FieldHelp title="מה לכתוב כאן?">
                                                    כתבו איך תושב מבאר יעקב יכול לקבל את השירות: הגעה לבית, משלוחים, אונליין או בתיאום מראש.
                                                </FieldHelp>
                                            </div>
                                            <textarea
                                                id="join-service-area-note"
                                                value={formData.service_area_note}
                                                onChange={(event) =>
                                                    updateFormData({
                                                        service_area_note: event.target.value,
                                                    })
                                                }
                                                placeholder="לדוגמה: מגיע לבית הלקוח בבאר יעקב והסביבה / משלוחים לבאר יעקב / מקבל לקוחות בתיאום מראש"
                                                className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#111220] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                            />
                                            <div className="flex flex-wrap gap-2">
                                                {[
                                                    "שירות לכל באר יעקב",
                                                    "מגיע לבית הלקוח בבאר יעקב",
                                                    "משלוחים לבאר יעקב",
                                                    "איסוף / הגעה אליי בתיאום מראש",
                                                    "שירות אונליין לתושבי באר יעקב",
                                                ].map((chip) => (
                                                    <button
                                                        key={chip}
                                                        type="button"
                                                        onClick={() => appendServiceAreaChip(chip)}
                                                        className="rounded-full border border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.08)] px-3 py-1 text-xs leading-6 text-[#C8D0F2] transition hover:border-[#2DD4BF] hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                                    >
                                                        {chip}
                                                    </button>
                                                ))}
                                            </div>
                                            <p className="text-xs leading-6 text-[#9DA3C8]">
                                                לחיצה על תווית תוסיף אותה להערה. אפשר גם לכתוב הערה חופשית.
                                            </p>
                                        </div>
                                    </div>
                                ) : null}
                            </section>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <label
                                        className="flex items-center gap-2 text-sm font-medium text-[#EEF0FF]"
                                        htmlFor="join-business-address"
                                    >
                                        <span>כתובת העסק, אם יש</span>
                                        <FieldHint tone="optional">לא חובה</FieldHint>
                                    </label>
                                    <FieldHelp title="מתי להשאיר ריק?">
                                        אם אין מקום שמקבל לקוחות, עדיף להשאיר ריק ולציין אזור שירות במקום לפרסם כתובת לא רלוונטית.
                                    </FieldHelp>
                                </div>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    כתובת מדויקת רק אם לקוחות יכולים להגיע לשם. אם אתם מגיעים ללקוח או נותנים שירות לכל באר יעקב, אפשר להשאיר ריק ולציין זאת באזור השירות.
                                </p>
                                <input
                                    id="join-business-address"
                                    type="text"
                                    value={formData.business_address}
                                    onChange={(event) =>
                                        updateFormData({
                                            business_address: event.target.value,
                                        })
                                    }
                                    placeholder="הרצל 12, באר יעקב"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {addressLooksLikeDigits ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        זה נראה כמו מספר ולא כתובת. אם אין כתובת לפרסום, אפשר להשאיר ריק ולציין אזור פעילות.
                                    </p>
                                ) : null}
                            </div>

                            <div className={`space-y-2 ${isExternalProvider ? "opacity-70" : ""}`}>
                                <label
                                    className="flex items-center gap-2 text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-neighborhood"
                                >
                                    <span>{NEIGHBORHOOD_FIELD_LABEL}</span>
                                    <FieldHint tone={isExternalProvider ? "optional" : "recommended"}>
                                        {isExternalProvider ? "לא חובה" : "מומלץ"}
                                    </FieldHint>
                                </label>
                                <p
                                    id="join-neighborhood-helper"
                                    className="text-xs leading-6 text-[#9DA3C8]"
                                >
                                    {isExternalProvider
                                        ? "אין צורך לבחור שכונה אם אתם נותנים שירות לכל באר יעקב. אפשר להשאיר ריק ולכתוב בהערה: שירות לכל באר יעקב."
                                        : "אזור / בסיס פעילות עוזר לנו להציג את הכרטיס נכון. לא חובה אם לא בטוחים."}
                                </p>
                                <select
                                    id="join-neighborhood"
                                    value={formData.neighborhood}
                                    onChange={(event) =>
                                        updateFormData({ neighborhood: event.target.value })
                                    }
                                    aria-describedby="join-neighborhood-helper"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                >
                                    <option value="">בחרו אזור...</option>
                                    {ALL_NEIGHBORHOOD_VALUES.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <label
                                        className="block text-sm font-medium text-[#EEF0FF]"
                                        htmlFor="join-public-phone"
                                    >
                                        טלפון לפרסום באתר
                                    </label>
                                    <FieldHelp title="מה ההבדל מפרטי חזרה?">
                                        זה המספר שיוכל להופיע בכרטיס העסק אחרי אישור. אם לא בטוחים, אפשר להשאיר ריק ונשלים ידנית.
                                    </FieldHelp>
                                </div>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    לא חובה. יוצג לציבור רק אחרי בדיקה ואישור.
                                </p>
                                <input
                                    id="join-public-phone"
                                    type="tel"
                                    value={formData.public_phone}
                                    onChange={(event) =>
                                        updateFormData({ public_phone: event.target.value })
                                    }
                                    placeholder="03-1234567 או 050-1234567"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {publicPhoneLooksShort ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        המספר נראה קצר מדי. אפשר להשאיר ריק או לתקן.
                                    </p>
                                ) : null}
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="block text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-public-whatsapp"
                                >
                                    וואטסאפ לפרסום באתר
                                </label>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    לא חובה. אם אין וואטסאפ נפרד, אפשר להשאיר ריק.
                                </p>
                                <input
                                    id="join-public-whatsapp"
                                    type="tel"
                                    value={formData.public_whatsapp}
                                    onChange={(event) =>
                                        updateFormData({
                                            public_whatsapp: event.target.value,
                                        })
                                    }
                                    placeholder="050-1234567"
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {publicWhatsappLooksShort ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        המספר נראה קצר מדי. אפשר להשאיר ריק או לתקן.
                                    </p>
                                ) : null}
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <label
                                        className="block text-sm font-medium text-[#EEF0FF]"
                                        htmlFor="join-opening-hours"
                                    >
                                        שעות פעילות / זמינות
                                    </label>
                                    <FieldHelp title="אין שעות קבועות?">
                                        אפשר לכתוב “בתיאום מראש”, “משתנה לפי זמינות” או להשאיר ריק אם זה עדיין לא סגור.
                                    </FieldHelp>
                                </div>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    אפשר לכתוב שעות רגילות, או פשוט ‘בתיאום מראש’.
                                </p>
                                <textarea
                                    id="join-opening-hours"
                                    value={formData.opening_hours_text}
                                    onChange={(event) =>
                                        updateFormData({
                                            opening_hours_text: event.target.value,
                                        })
                                    }
                                    placeholder="ראשון–חמישי 09:00–18:00, שישי 09:00–13:00"
                                    className="min-h-20 w-full resize-y rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="block text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-website"
                                >
                                    אתר / קישור להזמנות, אם יש
                                </label>
                                <p className="text-xs leading-6 text-[#9DA3C8]">
                                    אפשר לצרף אתר, עמוד Wolt, Google, Instagram או Facebook, אם יש.
                                </p>
                                <input
                                    id="join-website"
                                    type="text"
                                    inputMode="url"
                                    autoComplete="url"
                                    value={formData.website_url}
                                    onChange={(event) =>
                                        updateFormData({ website_url: event.target.value })
                                    }
                                    placeholder="example.co.il או wolt.com/..."
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {websiteLooksLikePlaceholder ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        זה נראה כמו דוגמה ולא קישור אמיתי. אפשר להשאיר ריק.
                                    </p>
                                ) : null}
                            </div>

                            <div className="space-y-2">
                                <label
                                    className="block text-sm font-medium text-[#EEF0FF]"
                                    htmlFor="join-social"
                                >
                                    פייסבוק / אינסטגרם, אם יש
                                </label>
                                <input
                                    id="join-social"
                                    type="text"
                                    inputMode="url"
                                    autoComplete="url"
                                    value={formData.social_url}
                                    onChange={(event) =>
                                        updateFormData({ social_url: event.target.value })
                                    }
                                    placeholder="facebook.com/... או instagram.com/..."
                                    className="w-full rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-4 py-3 text-[#EEF0FF] shadow-sm placeholder:text-[#5B6080] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                />
                                {socialLooksLikePlaceholder ? (
                                    <p className="text-xs leading-6 text-[#FBBF24]">
                                        זה נראה כמו דוגמה ולא קישור אמיתי. אפשר להשאיר ריק.
                                    </p>
                                ) : null}
                            </div>
                        </section>
                    ) : null}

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

                    <label
                        ref={consentAreaRef}
                        className="flex items-start gap-3 rounded-2xl border border-[rgba(45,212,191,0.34)] bg-[linear-gradient(140deg,rgba(45,212,191,0.10),rgba(17,18,32,0.92))] p-4 text-sm leading-7 text-[#C8D0F2] shadow-[0_12px_32px_rgba(4,8,24,0.24)]"
                    >
                        <input
                            id="join-consent"
                            ref={consentInputRef}
                            type="checkbox"
                            checked={formData.consent_given}
                            onChange={(event) =>
                                updateFormData({ consent_given: event.target.checked })
                            }
                            className="mt-1 h-4 w-4 rounded border-[rgba(99,108,200,0.45)] bg-[#1C1E33] accent-[#2DD4BF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                        />
                        <span className="block space-y-1">
                            <span className="block font-semibold text-[#EEF0FF]">
                                אני מאשר/ת שימוש בפרטים לצורך בדיקת הפנייה וחזרה אליי.
                            </span>
                            <span className="block text-xs leading-6 text-[#9DA3C8]">
                                הפרטים לא מתפרסמים אוטומטית. כל עסק נבדק ידנית לפני פרסום.
                            </span>
                        </span>
                    </label>

                    <p className="rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-xs leading-6 text-[#9DA3C8]">
                        ההופעה הבסיסית ב־BY+ היא בחינם. כל פרסום עובר בדיקה ידנית
                        ולא יעלה לאתר לפני אישור.
                    </p>

                    <div className="flex justify-center pt-1 sm:justify-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-4 py-2 text-sm font-black text-white shadow-[0_8px_22px_rgba(79,111,232,0.2)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(79,111,232,0.3)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                        >
                            {loading
                                ? "שולחים..."
                                : isBusinessSubmission
                                    ? "שלחו לבדיקה"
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
                <div className="space-y-4 py-6 text-center">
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
                    {submittedAsBusiness ? (
                        <p className="mx-auto max-w-md rounded-2xl border border-[rgba(45,212,191,0.22)] bg-[rgba(45,212,191,0.06)] px-4 py-3 text-xs leading-6 text-[#C8D0F2]">
                            אם העסק יאושר ויפורסם באתר, תקבלו גם ערכת פרסום מוכנה ללא עלות - טקסטים ותמונות שיתוף שיעזרו להפיץ את הכרטיס בקלות.
                        </p>
                    ) : null}
                    <div className="mx-auto w-full max-w-md rounded-2xl border border-[rgba(99,108,200,0.22)] bg-[#111220] p-4 text-right shadow-[0_12px_28px_rgba(0,0,0,0.22)]">
                        <p className="text-sm font-semibold text-[#EEF0FF]">
                            רוצים לעקוב אחרי עסקים ועדכונים מקומיים?
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[#9DA3C8]">
                            עקבו אחרי באר יעקב פלוס בפייסבוק וקבלו עדכונים על עסקים חדשים, כרטיסים שעלו לאתר ודברים שימושיים בעיר.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                            <a
                                href={FACEBOOK_PAGE_URL}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex min-h-9 items-center justify-center rounded-full border border-[rgba(79,111,232,0.4)] bg-[rgba(79,111,232,0.14)] px-3.5 py-1.5 text-xs font-black text-[#EEF0FF] transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.22)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            >
                                עקבו אחרי BY+ בפייסבוק
                            </a>
                            <a
                                href="/businesses"
                                className="inline-flex min-h-9 items-center justify-center rounded-full border border-[rgba(99,108,200,0.22)] bg-[#161728] px-3.5 py-1.5 text-xs font-semibold text-[#C3C8E8] transition hover:-translate-y-0.5 hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                            >
                                חזרה למדריך
                            </a>
                        </div>
                    </div>
                    <p className="mx-auto max-w-md text-xs leading-6 text-[#9DA3C8]">
                        {submittedAsBusiness ? (
                            <>
                                בינתיים אפשר להכיר את{" "}
                                <a
                                    href="/tools"
                                    className="font-semibold text-[#C8D0F2] underline decoration-[rgba(45,212,191,0.5)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                >
                                    כלי BY+ לתושבים ולעסקים
                                </a>
                                : ערכת פרסום, מדריכים וצ׳קליסטים שיעזרו להציג את העסק בצורה ברורה יותר.
                            </>
                        ) : (
                            <>
                                רוצים להמשיך? אפשר להכיר את{" "}
                                <a
                                    href="/tools"
                                    className="font-semibold text-[#C8D0F2] underline decoration-[rgba(45,212,191,0.5)] underline-offset-4 transition hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                                >
                                    כלי BY+ לתושבים ולעסקים
                                </a>
                                : מדריכים קצרים, צ׳קליסטים והמלצה על עסק חסר.
                            </>
                        )}
                    </p>
                </div>
            )}
        </section>
    );
}
