export type BusinessExternalLinkKind = "wolt" | "social" | "website";

type BusinessExternalLinkMeta = {
  kind: BusinessExternalLinkKind;
  label: string;
  subtitle: string;
};

export function getBusinessExternalLinkMeta(url: string): BusinessExternalLinkMeta {
  const host = getHostname(url);

  if (matchesDomain(host, "wolt.com")) {
    return {
      kind: "wolt",
      label: "הזמנה ב־Wolt",
      subtitle: "פתיחת הזמנה",
    };
  }

  if (matchesDomain(host, "facebook.com") || matchesDomain(host, "instagram.com")) {
    return {
      kind: "social",
      label: "עמוד העסק",
      subtitle: "פתיחת עמוד חיצוני",
    };
  }

  return {
    kind: "website",
    label: "אתר העסק",
    subtitle: "פתיחה באתר חיצוני",
  };
}

function getHostname(url: string): string {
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
      return value.toLowerCase();
    }
  }
}

function matchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}
