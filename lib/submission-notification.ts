import { createClient } from "@supabase/supabase-js";

import { SITE_URL } from "@/lib/share-links";

export type SubmissionNotificationInput = {
  submitterType: "business" | "resident";
  businessName?: string | null;
  category?: string | null;
};

type SubmissionNotificationOptions = {
  apiKey?: string;
  to?: string;
  from?: string;
  fetchImpl?: typeof fetch;
  maxPerHour?: number;
  claimSlot?: (maxPerHour: number) => Promise<boolean>;
};

const RESEND_EMAILS_URL = "https://api.resend.com/emails";
const DEFAULT_MAX_NOTIFICATIONS_PER_HOUR = 20;

function clean(value: string | null | undefined): string {
  return String(value ?? "").trim();
}

function cleanFreeText(value: string | null | undefined, maxLength: number): string {
  return clean(value)
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+/gi, "[קישור הוסר]")
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[מייל הוסר]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength)
    .trim();
}

/**
 * Claims one slot from the persistent Supabase notification budget.
 *
 * The RPC is service-role only and serializes claims in Postgres, so the
 * hourly cap holds across server instances. If the budget cannot be checked,
 * skip the email rather than sending without a bound; the submission itself
 * has already been saved.
 */
async function claimPersistentNotificationSlot(maxPerHour: number): Promise<boolean> {
  const url = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!url || !serviceRoleKey) {
    console.warn("[submission-notification] persistent notification budget is not configured; email skipped");
    return false;
  }

  try {
    const supabase = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc("claim_submission_notification", {
      p_max_per_hour: maxPerHour,
    });

    if (error) {
      console.warn("[submission-notification] persistent notification budget check failed; email skipped");
      return false;
    }

    if (data !== true) {
      console.warn("[submission-notification] hourly notification budget reached; email skipped");
      return false;
    }

    return true;
  } catch {
    console.warn("[submission-notification] persistent notification budget check failed; email skipped");
    return false;
  }
}

function resolveMaxPerHour(value: number | undefined): number {
  const configured = value ?? Number.parseInt(
    process.env.SUBMISSION_NOTIFICATION_MAX_PER_HOUR?.trim() ?? "",
    10
  );
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_MAX_NOTIFICATIONS_PER_HOUR;
}

export function buildSubmissionNotificationEmail(input: SubmissionNotificationInput) {
  const businessName = cleanFreeText(input.businessName, 80) || "ללא שם עסק";
  const category = cleanFreeText(input.category, 60);
  const submitterLabel = input.submitterType === "business" ? "בעל/ת עסק" : "תושב/ת";

  return {
    subject: "בקשת הצטרפות חדשה לבאר יעקב פלוס",
    text: [
      "התקבלה בקשת הצטרפות חדשה לבאר יעקב פלוס.",
      "",
      `סוג הפונה: ${submitterLabel}`,
      `שם העסק: ${businessName}`,
      ...(category ? [`קטגוריה: ${category}`] : []),
      "",
      "פרטי הקשר המלאים נשמרו באדמין בלבד ולא נשלחו במייל הזה.",
      `לצפייה וטיפול: ${SITE_URL}/admin/submissions`,
    ].join("\n"),
  };
}

/**
 * Sends an admin email after a public submission is saved.
 *
 * Fail-open by design: missing configuration or a provider error must never
 * turn an already-saved submission into a failed request for the submitter.
 */
export async function notifySubmissionByEmail(
  input: SubmissionNotificationInput,
  options: SubmissionNotificationOptions = {}
): Promise<void> {
  const apiKey = clean(options.apiKey ?? process.env.RESEND_API_KEY);
  const to = clean(options.to ?? process.env.SUBMISSION_NOTIFICATION_EMAIL);
  const from = clean(options.from ?? process.env.SUBMISSION_NOTIFICATION_FROM);

  if (!apiKey || !to || !from) {
    return;
  }

  const maxPerHour = resolveMaxPerHour(options.maxPerHour);
  const claimSlot = options.claimSlot ?? claimPersistentNotificationSlot;
  if (!(await claimSlot(maxPerHour))) {
    return;
  }

  const email = buildSubmissionNotificationEmail(input);
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const response = await fetchImpl(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: email.subject,
        text: email.text,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.warn("[submission-notification] email provider rejected notification", response.status);
    }
  } catch {
    console.warn("[submission-notification] email notification failed");
  }
}
