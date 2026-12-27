"use client";

import { useState } from "react";

import { quoteBusinessName } from "@/lib/business-name";

type Props = {
  businessName: string;
};

export default function CopyVerificationMessageButton({ businessName }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const message = [
      `היי, כאן BY+ באר יעקב פלוס.`,
      `קיבלנו פרטים על ${quoteBusinessName(businessName)} ורוצים לוודא כמה דברים לפני פרסום באתר:`,
      `1. האם אפשר לפרסם את מספר הטלפון/וואטסאפ הזה באתר?`,
      `2. מה אזור השירות או הכתובת המדויקת לפרסום?`,
      `3. מה שעות הפעילות או הזמינות? אם אין שעות קבועות, אפשר לכתוב “בתיאום מראש”.`,
      `4. האם יש משהו שחשוב שיופיע בתיאור העסק?`,
      `הפרסום באתר נעשה רק אחרי בדיקה ואישור. תודה!`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-[rgba(79,111,232,0.25)] bg-[rgba(79,111,232,0.08)] p-3">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#EEF0FF]">
          הודעת אימות לעסק
        </p>
        <p className="text-xs leading-6 text-[#9DA3C8]">
          כשחסרים פרטים, העתק הודעה מוכנה ושלח לבעל העסק בוואטסאפ.
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="rounded-xl border border-[rgba(79,111,232,0.45)] bg-[#1C1E33] px-3 py-2 text-xs font-semibold text-[#EEF0FF] transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#111220]"
      >
        {copied ? "הועתק" : "העתק הודעת אימות"}
      </button>
    </div>
  );
}
