import { buildBusinessCanonicalUrl, SITE_URL } from "@/lib/share-links";
import type { BusinessRow } from "@/lib/businesses";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const INDEXNOW_TIMEOUT_MS = 5_000;
const INDEXNOW_KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/;

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

type BuildIndexNowPayloadOptions = {
  key: string;
  urls: ReadonlyArray<string>;
  siteUrl?: string;
};

const PUBLIC_BUSINESS_CONTENT_FIELDS = [
  "name",
  "slug",
  "category",
  "description",
  "address",
  "neighborhood",
  "service_area_type",
  "service_mode",
  "service_area_note",
  "public_phone",
  "public_whatsapp",
  "opening_hours_text",
  "availability_mode",
  "opening_hours_structured",
  "availability_note",
  "timezone",
  "website_url",
  "social_url",
  "launch_benefit_text",
] as const satisfies ReadonlyArray<keyof BusinessRow>;

type PublicBusinessContent = Pick<
  BusinessRow,
  (typeof PUBLIC_BUSINESS_CONTENT_FIELDS)[number]
>;

/** Ignores admin-only fields so an internal note does not trigger IndexNow. */
export function hasPublicBusinessContentChanged(
  previous: PublicBusinessContent,
  next: PublicBusinessContent
): boolean {
  return PUBLIC_BUSINESS_CONTENT_FIELDS.some(
    (field) => JSON.stringify(previous[field]) !== JSON.stringify(next[field])
  );
}

/**
 * IndexNow verifies site ownership by requesting this root-level text file.
 * The key is intentionally read only from the server environment: it is
 * public at this verification endpoint by protocol design, but never stored
 * in source control.
 */
export function getIndexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim() ?? "";
  return INDEXNOW_KEY_PATTERN.test(key) ? key : null;
}

export function buildPublicBusinessUrl(
  slug: string,
  siteUrl: string = SITE_URL
): string | null {
  const cleanSlug = slug.trim();
  if (cleanSlug.length === 0) {
    return null;
  }

  try {
    return new URL(`/business/${encodeURIComponent(cleanSlug)}`, siteUrl).toString();
  } catch {
    return null;
  }
}

/** Only canonical business detail URLs on the configured public origin qualify. */
export function isAllowedIndexNowUrl(
  rawUrl: string,
  siteUrl: string = SITE_URL
): boolean {
  try {
    const publicOrigin = new URL(siteUrl);
    const url = new URL(rawUrl);

    if (
      publicOrigin.protocol !== "https:" ||
      url.protocol !== "https:" ||
      url.origin !== publicOrigin.origin ||
      url.search.length > 0 ||
      url.hash.length > 0
    ) {
      return false;
    }

    return /^\/business\/[^/]+$/.test(url.pathname);
  } catch {
    return false;
  }
}

export function dedupeIndexNowUrls(
  urls: ReadonlyArray<string>,
  siteUrl: string = SITE_URL
): string[] {
  const uniqueUrls = new Set<string>();
  for (const url of urls) {
    if (isAllowedIndexNowUrl(url, siteUrl)) {
      uniqueUrls.add(url);
    }
  }
  return Array.from(uniqueUrls);
}

export function buildIndexNowPayload({
  key,
  urls,
  siteUrl = SITE_URL,
}: BuildIndexNowPayloadOptions): IndexNowPayload | null {
  if (!INDEXNOW_KEY_PATTERN.test(key)) {
    return null;
  }

  try {
    const publicOrigin = new URL(siteUrl);
    if (publicOrigin.protocol !== "https:") {
      return null;
    }

    const urlList = dedupeIndexNowUrls(urls, siteUrl);
    if (urlList.length === 0) {
      return null;
    }

    return {
      host: publicOrigin.host,
      key,
      keyLocation: new URL(`/${key}.txt`, publicOrigin).toString(),
      urlList,
    };
  } catch {
    return null;
  }
}

/**
 * Best-effort IndexNow submission. It deliberately never throws so a search
 * engine outage cannot affect an admin save, publish, or unpublish action.
 */
export async function submitIndexNow(
  urls: ReadonlyArray<string>,
  options: {
    key?: string | null;
    siteUrl?: string;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<void> {
  const key = options.key ?? getIndexNowKey();
  if (!key) {
    return;
  }

  const payload = buildIndexNowPayload({
    key,
    urls,
    siteUrl: options.siteUrl,
  });
  if (!payload) {
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), INDEXNOW_TIMEOUT_MS);

  try {
    const response = await (options.fetchImpl ?? fetch)(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(`[IndexNow] submission failed with HTTP ${response.status}`);
    }
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    console.warn(
      isTimeout ? "[IndexNow] submission timed out" : "[IndexNow] submission failed"
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function buildIndexNowBusinessUrl(slug: string): string | null {
  // Keep the IndexNow URL builder tied to the existing canonical route shape.
  const url = buildBusinessCanonicalUrl(slug);
  return isAllowedIndexNowUrl(url) ? url : null;
}
