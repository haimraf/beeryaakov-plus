import {
  getBusinessExternalLinkMeta,
  type BusinessExternalLinkMeta,
} from "@/lib/business-external-link";

export type BusinessExternalLinkTheme = {
  provider:
    | "directory"
    | "easy"
    | "facebook"
    | "google-maps"
    | "instagram"
    | "source"
    | "tabit"
    | "website"
    | "wolt";
  buttonClassName: string;
  prominentButtonClassName: string;
  primaryButtonClassName: string;
  iconWrapperClassName: string;
  iconClassName: string;
  subtitleClassName: string;
};

const themes: Record<BusinessExternalLinkTheme["provider"], BusinessExternalLinkTheme> = {
  website: {
    provider: "website",
    buttonClassName:
      "border-[#A7D7C5] bg-[#EAF6EE] text-[#0F766E] shadow-sm hover:bg-[#D4F7DF]",
    prominentButtonClassName:
      "border-[#A7D7C5] bg-[#EAF6EE] text-[#0F766E] shadow-sm hover:bg-[#D4F7DF] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#0F8F83] text-white shadow-[0_4px_12px_rgba(15,143,131,0.15)] hover:bg-[#0D7A70]",
    iconWrapperClassName: "bg-[#0F8F83] text-white",
    iconClassName: "text-[#0F766E]",
    subtitleClassName: "text-[#0F766E]",
  },
  wolt: {
    provider: "wolt",
    buttonClassName:
      "border-[#81E3F2] bg-[#E0F9FB] text-[#007A87] shadow-sm hover:bg-[#C2F3F6]",
    prominentButtonClassName:
      "border-[#81E3F2] bg-[#E0F9FB] text-[#007A87] shadow-sm hover:bg-[#C2F3F6] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#00C2E0] text-white shadow-[0_4px_12px_rgba(0,194,224,0.18)] hover:bg-[#00A7C2]",
    iconWrapperClassName: "bg-[#00C2E0] text-white",
    iconClassName: "text-[#007A87]",
    subtitleClassName: "text-[#007A87]",
  },
  tabit: {
    provider: "tabit",
    buttonClassName:
      "border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] shadow-sm hover:bg-[#FFEDD5]",
    prominentButtonClassName:
      "border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] shadow-sm hover:bg-[#FFEDD5] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#EA580C] text-white shadow-[0_4px_12px_rgba(234,88,12,0.18)] hover:bg-[#C2410C]",
    iconWrapperClassName: "bg-[#EA580C] text-white",
    iconClassName: "text-[#C2410C]",
    subtitleClassName: "text-[#C2410C]",
  },
  easy: {
    provider: "easy",
    buttonClassName:
      "border-[#FCD34D] bg-[#FEF3C7] text-[#92400E] shadow-sm hover:bg-[#FDE68A]",
    prominentButtonClassName:
      "border-[#FCD34D] bg-[#FEF3C7] text-[#92400E] shadow-sm hover:bg-[#FDE68A] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#F59E0B] text-white shadow-[0_4px_12px_rgba(245,158,11,0.18)] hover:bg-[#D97706]",
    iconWrapperClassName: "bg-[#F59E0B] text-white",
    iconClassName: "text-[#92400E]",
    subtitleClassName: "text-[#92400E]",
  },
  directory: {
    provider: "directory",
    buttonClassName:
      "border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA] shadow-sm hover:bg-[#E0E7FF]",
    prominentButtonClassName:
      "border-[#C7D2FE] bg-[#EEF2FF] text-[#4338CA] shadow-sm hover:bg-[#E0E7FF] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#4F46E5] text-white shadow-[0_4px_12px_rgba(79,70,229,0.18)] hover:bg-[#4338CA]",
    iconWrapperClassName: "bg-[#4F46E5] text-white",
    iconClassName: "text-[#4338CA]",
    subtitleClassName: "text-[#4338CA]",
  },
  "google-maps": {
    provider: "google-maps",
    buttonClassName:
      "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] shadow-sm hover:bg-[#D1FAE5]",
    prominentButtonClassName:
      "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] shadow-sm hover:bg-[#D1FAE5] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#10B981] text-white shadow-[0_4px_12px_rgba(16,185,129,0.18)] hover:bg-[#059669]",
    iconWrapperClassName: "bg-[#10B981] text-white",
    iconClassName: "text-[#065F46]",
    subtitleClassName: "text-[#065F46]",
  },
  facebook: {
    provider: "facebook",
    buttonClassName:
      "border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF] shadow-sm hover:bg-[#DBEAFE]",
    prominentButtonClassName:
      "border-[#93C5FD] bg-[#EFF6FF] text-[#1E40AF] shadow-sm hover:bg-[#DBEAFE] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#3B82F6] text-white shadow-[0_4px_12px_rgba(59,130,246,0.18)] hover:bg-[#2563EB]",
    iconWrapperClassName: "bg-[#3B82F6] text-white",
    iconClassName: "text-[#1E40AF]",
    subtitleClassName: "text-[#1E40AF]",
  },
  instagram: {
    provider: "instagram",
    buttonClassName:
      "border-[#F9A8D4] bg-[#FDF2F8] text-[#9D174D] shadow-sm hover:bg-[#FCE7F3]",
    prominentButtonClassName:
      "border-[#F9A8D4] bg-[#FDF2F8] text-[#9D174D] shadow-sm hover:bg-[#FCE7F3] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#EC4899] text-white shadow-[0_4px_12px_rgba(236,72,153,0.18)] hover:bg-[#DB2777]",
    iconWrapperClassName: "bg-[#EC4899] text-white",
    iconClassName: "text-[#9D174D]",
    subtitleClassName: "text-[#9D174D]",
  },
  source: {
    provider: "source",
    buttonClassName:
      "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] shadow-sm hover:bg-[#F1F5F9]",
    prominentButtonClassName:
      "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] shadow-sm hover:bg-[#F1F5F9] hover:shadow-md",
    primaryButtonClassName:
      "bg-[#64748B] text-white shadow-[0_4px_12px_rgba(100,116,139,0.18)] hover:bg-[#475569]",
    iconWrapperClassName: "bg-[#64748B] text-white",
    iconClassName: "text-[#475569]",
    subtitleClassName: "text-[#475569]",
  },
};

export function getBusinessExternalLinkTheme(
  url: string,
  meta: BusinessExternalLinkMeta = getBusinessExternalLinkMeta(url)
): BusinessExternalLinkTheme {
  const host = getHost(url);

  if (matchesDomain(host, "wolt.com")) {
    return themes.wolt;
  }

  if (matchesDomain(host, "tabitisrael.co.il")) {
    return themes.tabit;
  }

  if (matchesDomain(host, "instagram.com")) {
    return themes.instagram;
  }

  if (matchesDomain(host, "facebook.com") || matchesDomain(host, "fb.com")) {
    return themes.facebook;
  }

  if (matchesDomain(host, "easy.co.il")) {
    return themes.easy;
  }

  if (matchesDomain(host, "d.co.il") || matchesDomain(host, "b144.co.il")) {
    return themes.directory;
  }

  if (meta.kind === "map") {
    return themes["google-maps"];
  }

  if (meta.kind === "source") {
    return themes.source;
  }

  if (meta.kind === "directory") {
    return themes.directory;
  }

  return themes.website;
}

function getHost(url: string): string {
  const value = url.trim();
  if (!value) {
    return "";
  }

  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    try {
      return new URL(`https://${value}`).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      return "";
    }
  }
}

function matchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}
