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
    | "website"
    | "wolt";
  buttonClassName: string;
  prominentButtonClassName: string;
  iconWrapperClassName: string;
  iconClassName: string;
  subtitleClassName: string;
};

const themes: Record<BusinessExternalLinkTheme["provider"], BusinessExternalLinkTheme> = {
  website: {
    provider: "website",
    buttonClassName:
      "border-[rgba(45,212,191,0.32)] bg-[rgba(45,212,191,0.07)] text-[#D7FFF8] shadow-sm hover:border-[rgba(94,234,212,0.72)] hover:bg-[rgba(45,212,191,0.13)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(45,212,191,0.3)] bg-[linear-gradient(135deg,rgba(45,212,191,0.13),rgba(126,139,230,0.07))] text-white hover:border-[rgba(94,234,212,0.66)] hover:shadow-[0_18px_38px_rgba(45,212,191,0.14)]",
    iconWrapperClassName: "bg-[#D7FFF8] text-[#071018]",
    iconClassName: "text-[#D7FFF8]",
    subtitleClassName: "text-[#D7FFF8]",
  },
  wolt: {
    provider: "wolt",
    buttonClassName:
      "border-[rgba(45,212,191,0.38)] bg-[linear-gradient(135deg,rgba(45,212,191,0.12),rgba(14,165,233,0.08))] text-[#D9FFFB] shadow-sm hover:border-[rgba(103,232,249,0.72)] hover:bg-[rgba(45,212,191,0.15)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(45,212,191,0.36)] bg-[linear-gradient(135deg,rgba(45,212,191,0.16),rgba(14,165,233,0.08),rgba(126,139,230,0.05))] text-white hover:border-[rgba(103,232,249,0.7)] hover:shadow-[0_18px_38px_rgba(45,212,191,0.16)]",
    iconWrapperClassName: "bg-[rgba(45,212,191,0.18)] text-[#67E8F9]",
    iconClassName: "text-[#67E8F9]",
    subtitleClassName: "text-[#BFFAF2]",
  },
  easy: {
    provider: "easy",
    buttonClassName:
      "border-[rgba(251,191,36,0.34)] bg-[rgba(251,191,36,0.08)] text-[#FFE7A3] shadow-sm hover:border-[rgba(251,191,36,0.66)] hover:bg-[rgba(251,191,36,0.13)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(251,191,36,0.34)] bg-[linear-gradient(135deg,rgba(251,191,36,0.14),rgba(126,139,230,0.06))] text-white hover:border-[rgba(251,191,36,0.68)] hover:shadow-[0_18px_38px_rgba(251,191,36,0.12)]",
    iconWrapperClassName: "bg-[rgba(251,191,36,0.18)] text-[#F8C95A]",
    iconClassName: "text-[#F8C95A]",
    subtitleClassName: "text-[#FFE7A3]",
  },
  directory: {
    provider: "directory",
    buttonClassName:
      "border-[rgba(126,139,230,0.34)] bg-[rgba(79,111,232,0.09)] text-[#DDE3FF] shadow-sm hover:border-[rgba(154,169,255,0.64)] hover:bg-[rgba(79,111,232,0.15)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(126,139,230,0.34)] bg-[linear-gradient(135deg,rgba(79,111,232,0.14),rgba(139,92,246,0.07))] text-white hover:border-[rgba(154,169,255,0.68)] hover:shadow-[0_18px_38px_rgba(79,111,232,0.14)]",
    iconWrapperClassName: "bg-[rgba(126,139,230,0.18)] text-[#AFC0FF]",
    iconClassName: "text-[#AFC0FF]",
    subtitleClassName: "text-[#C8D0F2]",
  },
  "google-maps": {
    provider: "google-maps",
    buttonClassName:
      "border-[rgba(34,197,94,0.28)] bg-[linear-gradient(135deg,rgba(34,197,94,0.1),rgba(14,165,233,0.07))] text-[#DDFDE8] shadow-sm hover:border-[rgba(74,222,128,0.6)] hover:bg-[rgba(34,197,94,0.14)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(34,197,94,0.3)] bg-[linear-gradient(135deg,rgba(34,197,94,0.13),rgba(14,165,233,0.08),rgba(126,139,230,0.05))] text-white hover:border-[rgba(74,222,128,0.62)] hover:shadow-[0_18px_38px_rgba(34,197,94,0.12)]",
    iconWrapperClassName: "bg-[rgba(34,197,94,0.17)] text-[#86EFAC]",
    iconClassName: "text-[#86EFAC]",
    subtitleClassName: "text-[#C7F9D4]",
  },
  facebook: {
    provider: "facebook",
    buttonClassName:
      "border-[rgba(59,130,246,0.34)] bg-[rgba(37,99,235,0.1)] text-[#DBEAFE] shadow-sm hover:border-[rgba(96,165,250,0.66)] hover:bg-[rgba(37,99,235,0.16)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(59,130,246,0.34)] bg-[linear-gradient(135deg,rgba(37,99,235,0.14),rgba(126,139,230,0.07))] text-white hover:border-[rgba(96,165,250,0.66)] hover:shadow-[0_18px_38px_rgba(37,99,235,0.14)]",
    iconWrapperClassName: "bg-[rgba(59,130,246,0.18)] text-[#93C5FD]",
    iconClassName: "text-[#93C5FD]",
    subtitleClassName: "text-[#DBEAFE]",
  },
  instagram: {
    provider: "instagram",
    buttonClassName:
      "border-[rgba(236,72,153,0.3)] bg-[linear-gradient(135deg,rgba(236,72,153,0.1),rgba(139,92,246,0.08))] text-[#FCE7F3] shadow-sm hover:border-[rgba(244,114,182,0.62)] hover:bg-[rgba(236,72,153,0.14)] hover:text-white",
    prominentButtonClassName:
      "border-[rgba(236,72,153,0.3)] bg-[linear-gradient(135deg,rgba(236,72,153,0.13),rgba(139,92,246,0.09),rgba(126,139,230,0.04))] text-white hover:border-[rgba(244,114,182,0.64)] hover:shadow-[0_18px_38px_rgba(236,72,153,0.13)]",
    iconWrapperClassName: "bg-[rgba(236,72,153,0.17)] text-[#F9A8D4]",
    iconClassName: "text-[#F9A8D4]",
    subtitleClassName: "text-[#FCE7F3]",
  },
  source: {
    provider: "source",
    buttonClassName:
      "border-[rgba(148,163,184,0.26)] bg-[#1C1E33]/75 text-[#C8D0F2] shadow-sm hover:border-[rgba(148,163,184,0.5)] hover:bg-[#222541]/80 hover:text-[#EEF0FF]",
    prominentButtonClassName:
      "border-[rgba(148,163,184,0.24)] bg-[linear-gradient(135deg,rgba(148,163,184,0.1),rgba(79,111,232,0.05))] text-white hover:border-[rgba(148,163,184,0.52)] hover:shadow-[0_18px_38px_rgba(148,163,184,0.1)]",
    iconWrapperClassName: "bg-white/10 text-[#C8D0F2]",
    iconClassName: "text-[#C8D0F2]",
    subtitleClassName: "text-[#C8D0F2]",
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
