import type { Business } from "@/lib/types";

type BusinessPreviewCardProps = {
  business: Business;
  categoryLabel?: string;
  isOpen: boolean;
  todayHoursLabel: string;
};

export default function BusinessPreviewCard({
  business,
  categoryLabel,
  todayHoursLabel,
}: BusinessPreviewCardProps) {
  const reportLink = `mailto:hello@beeryaakovplus.co.il?subject=${encodeURIComponent(
    `דיווח על טעות: ${business.name}`
  )}&body=${encodeURIComponent(`שלום, רציתי לדווח על טעות בכרטיס של ${business.name}.`)}`;

  return (
    <article className="by-business-card by-business-card--preview flex h-full flex-col justify-between rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4 shadow-[0_14px_34px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-[rgba(99,108,200,0.45)] hover:shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
      <div className="space-y-3">
        <div className="by-business-card__tags flex flex-wrap items-center gap-1.5">
          {categoryLabel ? (
            <span className="rounded-full bg-[rgba(79,111,232,0.12)] px-2.5 py-1 text-xs font-medium text-[#4F6FE8]">
              {categoryLabel}
            </span>
          ) : null}

          <span className="rounded-full bg-[rgba(99,108,200,0.12)] px-2.5 py-1 text-xs font-medium text-[#9DA3C8]">
            שעות פעילות
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-[#EEF0FF]">{business.name}</h3>
          <p className="line-clamp-2 text-sm leading-6 text-[#9DA3C8]">{business.description}</p>
        </div>

        <dl className="by-business-card__meta space-y-1.5 text-sm text-[#9DA3C8]">
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-[#EEF0FF]">אזור:</dt>
            <dd>{getSafeAddressLabel(business.neighborhood, business.address)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-[#EEF0FF]">שעות היום:</dt>
            <dd>{todayHoursLabel}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 space-y-3">
        <div className="by-business-card__actions grid grid-cols-3 gap-2 text-sm font-medium">
          <a
            href={buildWhatsappLink(business.whatsapp, business.name)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3 py-2.5 text-center text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
          <a
            href={business.wazeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-3 py-2.5 text-center text-[#EEF0FF] shadow-sm transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <span aria-hidden="true">🧭</span>
            <span>ניווט</span>
          </a>
          <a
            href={`tel:${business.phone}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2.5 text-center text-[#9DA3C8] transition hover:border-[rgba(99,108,200,0.5)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <span aria-hidden="true">📞</span>
            <span>חיוג</span>
          </a>
        </div>

        <div className="by-business-card__footer flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6080]">
          <span>{business.lastUpdated}</span>
          <a
            href={reportLink}
            className="font-medium text-[#5B6080] underline decoration-[rgba(99,108,200,0.45)] underline-offset-4 hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          >
            משהו השתנה? תגידו לנו
          </a>
        </div>
      </div>
    </article>
  );
}

function buildWhatsappLink(rawWhatsapp: string, businessName: string): string {
  const digitsOnly = rawWhatsapp.replace(/\D/g, "");
  const message = encodeURIComponent(
    `היי, הגעתי אליכם דרך האתר BY+ באר יעקב פלוס. אשמח לקבל פרטים לגבי ${businessName}.`
  );

  if (
    digitsOnly.startsWith("0") &&
    digitsOnly.length >= 9 &&
    digitsOnly.length <= 10
  ) {
    return `https://wa.me/972${digitsOnly.slice(1)}?text=${message}`;
  }

  return `https://wa.me/${digitsOnly}?text=${message}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
    >
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="fill-current opacity-20"
      />
      <path
        d="M8.9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.4.5c-.1.2-.2.3 0 .5.4.8 1.1 1.5 2 2 .2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.3.4.6 0 .6-.4 1.6-1.1 1.9-.7.4-2.1.3-3.8-.6-2.3-1.2-4.1-3.1-5.1-5.1-.6-1.2-.4-2.1-.1-2.7Z"
        className="fill-current"
      />
      <path
        d="M5.2 18.8 6 15.7a7.3 7.3 0 1 1 2.8 2.6l-3.6.5Z"
        className="stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}


function getSafeAddressLabel(neighborhood?: string, address?: string): string {
  const raw = (neighborhood?.trim() || address?.trim() || "").replace(/�/g, "");
  if (!raw || raw === "-") return "בתיאום מראש";
  return raw;
}
