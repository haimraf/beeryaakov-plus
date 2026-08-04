export type BusinessExternalLinkKind =
  | "directory"
  | "map"
  | "source"
  | "social"
  | "tabit"
  | "website"
  | "wolt";

export type BusinessExternalLinkIcon = "external-link" | "globe" | "map-pin" | "shopping-bag";

export type BusinessExternalLinkMeta = {
  kind: BusinessExternalLinkKind;
  label: string;
  subtitle: string;
  icon: BusinessExternalLinkIcon;
};

export function getBusinessExternalLinkMeta(url: string): BusinessExternalLinkMeta {
  const parsedUrl = getParsedUrl(url);
  const host = parsedUrl?.hostname.toLowerCase().replace(/^www\./, "") ?? "";
  const pathname = parsedUrl?.pathname.toLowerCase() ?? "";

  if (matchesDomain(host, "wolt.com")) {
    return {
      kind: "wolt",
      label: "הזמנה ב־Wolt",
      subtitle: "פתיחת הזמנה",
      icon: "shopping-bag",
    };
  }

  if (matchesDomain(host, "tabitisrael.co.il")) {
    return {
      kind: "tabit",
      label: "הזמנה אונליין",
      subtitle: "הזמנה ב־Tabit",
      icon: "shopping-bag",
    };
  }
  if (matchesDomain(host, "facebook.com") || matchesDomain(host, "instagram.com")) {
    return {
      kind: "social",
      label: "עמוד העסק",
      subtitle: "פתיחה ברשת חברתית",
      icon: "external-link",
    };
  }

  if (matchesDomain(host, "easy.co.il")) {
    return {
      kind: "directory",
      label: "כרטיס באיזי",
      subtitle: "פתיחת מקור חיצוני",
      icon: "external-link",
    };
  }

  if (matchesDomain(host, "d.co.il")) {
    return {
      kind: "directory",
      label: "כרטיס בדפי זהב",
      subtitle: "פתיחת מקור חיצוני",
      icon: "external-link",
    };
  }

  if (matchesDomain(host, "b144.co.il")) {
    return {
      kind: "directory",
      label: "כרטיס ב־B144",
      subtitle: "פתיחת מקור חיצוני",
      icon: "external-link",
    };
  }

  if (isGoogleMapsUrl(host, pathname)) {
    return {
      kind: "map",
      label: "מיקום בגוגל",
      subtitle: "פתיחה במפה",
      icon: "map-pin",
    };
  }

  if (matchesDomain(host, "freepost.co.il") || matchesDomain(host, "zips.co.il")) {
    return {
      kind: "source",
      label: "מקור חיצוני",
      subtitle: "פתיחת מקור בדיקה",
      icon: "external-link",
    };
  }

  return {
    kind: "website",
    label: "אתר העסק",
    subtitle: "פתיחה באתר חיצוני",
    icon: "globe",
  };
}

function getParsedUrl(url: string): URL | null {
  const value = url.trim();
  if (!value) {
    return null;
  }

  try {
    return new URL(value);
  } catch {
    try {
      return new URL(`https://${value}`);
    } catch {
      return null;
    }
  }
}

function matchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

function isGoogleMapsUrl(host: string, pathname: string): boolean {
  return (
    matchesDomain(host, "maps.app.goo.gl") ||
    (matchesDomain(host, "google.com") && pathname.startsWith("/maps")) ||
    (matchesDomain(host, "google.co.il") && pathname.startsWith("/maps"))
  );
}
