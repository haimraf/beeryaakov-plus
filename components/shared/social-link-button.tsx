import TrackedLink from "@/components/shared/tracked-link";

type Network =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "x"
  | "generic";

type Props = {
  url: string;
  businessId: string;
  businessSlug: string;
  category: string;
};

/**
 * Visually opinionated social link button. We pick a brand-correct color
 * scheme + SVG glyph per network so the affordance is instantly readable
 * — "this leads to Instagram" — instead of a generic emoji.
 *
 * RTL-aware: the glyph sits on the inside of the button (right side in
 * RTL pages) and the label flows from the start. We pad the label slightly
 * more than the glyph so the button's optical center stays balanced.
 */
export default function SocialLinkButton({
  url,
  businessId,
  businessSlug,
  category,
}: Props) {
  const network = detectNetwork(url);
  const meta = getNetworkMeta(network);

  return (
    <TrackedLink
      href={url}
      eventName="social_click"
      businessId={businessId}
      businessSlug={businessSlug}
      category={category}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl border px-3.5 py-2 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] ${meta.buttonClass}`}
      aria-label={`${meta.label} של העסק (נפתח בחלון חדש)`}
    >
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${meta.glyphBg}`}
      >
        {meta.icon}
      </span>
      <span className="relative z-10 leading-none">{meta.label}</span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${meta.shineClass} opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
      />
    </TrackedLink>
  );
}

function detectNetwork(url: string): Network {
  const normalized = url.toLowerCase();
  if (normalized.includes("instagram.com")) return "instagram";
  if (normalized.includes("facebook.com") || normalized.includes("fb.com"))
    return "facebook";
  if (normalized.includes("tiktok.com")) return "tiktok";
  if (normalized.includes("youtube.com") || normalized.includes("youtu.be"))
    return "youtube";
  if (normalized.includes("linkedin.com")) return "linkedin";
  if (
    normalized.includes("x.com") ||
    normalized.includes("twitter.com")
  )
    return "x";
  return "generic";
}

type NetworkMeta = {
  label: string;
  buttonClass: string;
  glyphBg: string;
  shineClass: string;
  icon: React.ReactNode;
};

function getNetworkMeta(network: Network): NetworkMeta {
  switch (network) {
    case "instagram":
      return {
        label: "Instagram",
        buttonClass:
          "border-[rgba(236,72,153,0.3)] bg-[linear-gradient(135deg,rgba(236,72,153,0.14),rgba(139,92,246,0.1),rgba(17,18,32,0.92))] text-[#FCE7F3] shadow-[0_14px_30px_rgba(236,72,153,0.14)] hover:border-[rgba(244,114,182,0.62)] hover:shadow-[0_20px_40px_rgba(236,72,153,0.2)]",
        glyphBg: "bg-[rgba(236,72,153,0.17)] text-[#F9A8D4]",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(244,114,182,0.2),transparent_46%)]",
        icon: <InstagramGlyph />,
      };
    case "facebook":
      return {
        label: "Facebook",
        buttonClass:
          "border-[rgba(59,130,246,0.34)] bg-[linear-gradient(135deg,rgba(37,99,235,0.15),rgba(17,24,39,0.92))] text-[#DBEAFE] shadow-[0_14px_28px_rgba(37,99,235,0.14)] hover:border-[rgba(96,165,250,0.66)] hover:shadow-[0_20px_38px_rgba(37,99,235,0.22)]",
        glyphBg: "bg-[rgba(59,130,246,0.18)] text-[#93C5FD]",
        shineClass:
          "bg-[radial-gradient(circle_at_80%_20%,rgba(96,165,250,0.2),transparent_44%)]",
        icon: <FacebookGlyph />,
      };
    case "tiktok":
      return {
        label: "TikTok",
        buttonClass:
          "border-white/15 bg-[linear-gradient(135deg,#101015,#1a1a23)] text-white shadow-[0_14px_28px_rgba(0,0,0,0.34)] hover:border-[rgba(254,44,85,0.36)] hover:shadow-[0_20px_38px_rgba(254,44,85,0.18)]",
        glyphBg:
          "bg-[linear-gradient(135deg,rgba(37,244,238,0.24),rgba(254,44,85,0.22))] text-white",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(254,44,85,0.2),transparent_46%)]",
        icon: <TikTokGlyph />,
      };
    case "youtube":
      return {
        label: "YouTube",
        buttonClass:
          "border-[rgba(239,68,68,0.34)] bg-[linear-gradient(135deg,rgba(239,68,68,0.15),rgba(17,24,39,0.92))] text-[#FEE2E2] shadow-[0_14px_28px_rgba(239,68,68,0.14)] hover:border-[rgba(248,113,113,0.62)] hover:shadow-[0_20px_38px_rgba(239,68,68,0.22)]",
        glyphBg: "bg-[rgba(239,68,68,0.18)] text-[#FCA5A5]",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(248,113,113,0.2),transparent_46%)]",
        icon: <YouTubeGlyph />,
      };
    case "linkedin":
      return {
        label: "LinkedIn",
        buttonClass:
          "border-[rgba(14,165,233,0.34)] bg-[linear-gradient(135deg,rgba(14,165,233,0.14),rgba(17,24,39,0.92))] text-[#E0F2FE] shadow-[0_14px_28px_rgba(14,165,233,0.14)] hover:border-[rgba(56,189,248,0.62)] hover:shadow-[0_20px_38px_rgba(14,165,233,0.22)]",
        glyphBg: "bg-[rgba(14,165,233,0.18)] text-[#7DD3FC]",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(56,189,248,0.2),transparent_46%)]",
        icon: <LinkedInGlyph />,
      };
    case "x":
      return {
        label: "X",
        buttonClass:
          "border-white/20 bg-[#0A0A0F] text-white shadow-[0_14px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_38px_rgba(255,255,255,0.12)]",
        glyphBg: "bg-white/12 text-white",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.18),transparent_46%)]",
        icon: <XGlyph />,
      };
    case "generic":
    default:
      return {
        label: "רשת חברתית",
        buttonClass:
          "border-[rgba(126,139,230,0.32)] bg-[linear-gradient(135deg,rgba(79,111,232,0.22),rgba(139,92,246,0.18))] text-[#EEF0FF] shadow-[0_14px_28px_rgba(79,111,232,0.22)] hover:shadow-[0_20px_38px_rgba(79,111,232,0.32)]",
        glyphBg: "bg-white/12 text-[#C8D0F2]",
        shineClass:
          "bg-[radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.18),transparent_46%)]",
        icon: <GenericLinkGlyph />,
      };
  }
}

function InstagramGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13 22v-8h2.7l.4-3.2H13V8.7c0-.9.3-1.6 1.6-1.6h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.7H7.4v3.2H10V22z" />
    </svg>
  );
}

function TikTokGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.6 8.7c-1.7 0-3.2-.9-4-2.2v8.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.7a2.6 2.6 0 1 0 1.8 2.4V3h2.5c0 2 1.6 3.7 3.7 3.7h.3z" />
    </svg>
  );
}

function YouTubeGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.2v-6.4l5.2 3.2z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8h4.55v14H.22zM7.34 8h4.36v1.92h.06c.61-1.16 2.1-2.38 4.32-2.38 4.62 0 5.47 3.04 5.47 7v7.46h-4.55v-6.62c0-1.58-.03-3.6-2.2-3.6-2.2 0-2.54 1.72-2.54 3.5V22H7.34z" />
    </svg>
  );
}

function XGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h3l-7.5 8.6L22 22h-7l-5.4-7.1L3.6 22H1l8-9.2L1 2h7l4.9 6.5z" />
    </svg>
  );
}

function GenericLinkGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
