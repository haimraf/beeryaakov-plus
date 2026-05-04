import { buildBusinessShareUrl } from "@/lib/share-links";

type WhatsAppShareButtonProps = {
  businessName: string;
  slug: string;
  className?: string;
};

export default function WhatsAppShareButton({
  businessName,
  slug,
  className,
}: WhatsAppShareButtonProps) {
  return (
    <a
      href={buildBusinessShareUrl(businessName, slug)}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex items-center justify-center rounded-full border border-[rgba(45,212,191,0.35)] bg-[rgba(45,212,191,0.08)] px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[rgba(45,212,191,0.14)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#161728]"
      }
    >
      שתפו עסק
    </a>
  );
}
