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
  isOpen,
  todayHoursLabel,
}: BusinessPreviewCardProps) {
  const reportLink = `mailto:hello@beeryaakovplus.co.il?subject=${encodeURIComponent(
    `דיווח על טעות: ${business.name}`
  )}&body=${encodeURIComponent(`שלום, רציתי לדווח על טעות בכרטיס של ${business.name}.`)}`;

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-[rgba(99,108,200,0.18)] bg-[#161728] p-4 shadow-[0_14px_34px_rgba(0,0,0,0.2)] transition hover:-translate-y-0.5 hover:border-[rgba(99,108,200,0.45)] hover:shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {categoryLabel ? (
            <span className="rounded-full bg-[rgba(79,111,232,0.12)] px-2.5 py-1 text-xs font-medium text-[#4F6FE8]">
              {categoryLabel}
            </span>
          ) : null}

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              isOpen
                ? "bg-[rgba(45,212,191,0.12)] text-[#2DD4BF]"
                : "bg-[rgba(251,191,36,0.12)] text-[#FBBF24]"
            }`}
          >
            {isOpen ? "פתוח עכשיו" : "סגור כרגע"}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-[#EEF0FF]">{business.name}</h3>
          <p className="line-clamp-2 text-sm leading-6 text-[#9DA3C8]">{business.description}</p>
        </div>

        <dl className="space-y-1.5 text-sm text-[#9DA3C8]">
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-[#EEF0FF]">אזור:</dt>
            <dd>{business.neighborhood || business.address}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="shrink-0 font-medium text-[#EEF0FF]">שעות היום:</dt>
            <dd>{todayHoursLabel}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-sm font-medium">
          <a
            href={`https://wa.me/${business.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F6FE8] to-[#8B5CF6] px-3 py-2.5 text-center text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <span aria-hidden="true">💬</span>
            <span>וואטסאפ</span>
          </a>
          <a
            href={business.wazeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.4)] bg-[#1C1E33] px-3 py-2.5 text-center text-[#EEF0FF] shadow-sm transition hover:border-[#4F6FE8] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <span aria-hidden="true">🧭</span>
            <span>וויז</span>
          </a>
          <a
            href={`tel:${business.phone}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(99,108,200,0.25)] bg-[#1C1E33] px-3 py-2.5 text-center text-[#9DA3C8] transition hover:border-[rgba(99,108,200,0.5)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
          >
            <span aria-hidden="true">📞</span>
            <span>חיוג מהיר</span>
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6080]">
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
