export type CookieConsent = {
  analytics: boolean;
  marketing: boolean;
};

export const CONSENT_STORAGE_KEY = "byplus-cookie-consent-v1";
export const CONSENT_CHANGE_EVENT = "byplus-cookie-consent-change";

export const DEFAULT_CONSENT: CookieConsent = {
  analytics: false,
  marketing: false,
};

let cachedRaw: string | null | undefined;
let cachedConsent: CookieConsent | null = null;

function parseConsent(raw: string | null): CookieConsent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsent> | null;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
    };
  } catch {
    return null;
  }
}

export function getConsentSnapshot(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  if (raw === cachedRaw) return cachedConsent;
  cachedRaw = raw;
  cachedConsent = parseConsent(raw);
  return cachedConsent;
}

export function getConsentForAnalytics(): CookieConsent {
  return getConsentSnapshot() ?? DEFAULT_CONSENT;
}

export function hasConsentDecision(): boolean {
  return getConsentSnapshot() !== null;
}

export function setConsent(value: CookieConsent): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function clearConsent(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function subscribeToConsent(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
  };
}
