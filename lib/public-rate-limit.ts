import { createHash } from "node:crypto";

type PublicRateLimitOptions = {
  scope: string;
  headers: Headers;
};

type Bucket = {
  windowStartedAt: number;
  attempts: number;
};

type RateLimitResult = {
  allowed: boolean;
};

const DEFAULT_WINDOW_SECONDS = 180;
const DEFAULT_MAX_ATTEMPTS = 1;
const CLEANUP_THRESHOLD = 2000;

const globalStore = globalThis as typeof globalThis & {
  __byplusPublicRateLimitStore?: Map<string, Bucket>;
};

function getStore(): Map<string, Bucket> {
  if (!globalStore.__byplusPublicRateLimitStore) {
    globalStore.__byplusPublicRateLimitStore = new Map<string, Bucket>();
  }
  return globalStore.__byplusPublicRateLimitStore;
}

function normalizeHeaderValue(value: string | null): string {
  return (value ?? "").trim().toLowerCase();
}

function getClientIpSignal(headers: Headers): string {
  // Prefer platform-provided client IP headers in this order.
  // `x-vercel-forwarded-for` is preferred on Vercel deployments.
  const xVercelForwardedFor = normalizeHeaderValue(headers.get("x-vercel-forwarded-for"));
  if (xVercelForwardedFor.length > 0) {
    return xVercelForwardedFor.split(",")[0]?.trim() ?? "";
  }

  // Common trusted proxy/client-ip header.
  const xRealIp = normalizeHeaderValue(headers.get("x-real-ip"));
  if (xRealIp.length > 0) {
    return xRealIp;
  }

  // Cloudflare client-ip header (if app is behind Cloudflare).
  const cfConnectingIp = normalizeHeaderValue(headers.get("cf-connecting-ip"));
  if (cfConnectingIp.length > 0) {
    return cfConnectingIp;
  }

  // Fallback only: x-forwarded-for may be spoofable depending on proxy setup.
  const xForwardedFor = normalizeHeaderValue(headers.get("x-forwarded-for"));
  if (xForwardedFor.length > 0) {
    return xForwardedFor.split(",")[0]?.trim() ?? "";
  }

  return "unknown-ip";
}

function buildFingerprint(scope: string, headers: Headers): string {
  const ipSignal = getClientIpSignal(headers);
  const userAgent = normalizeHeaderValue(headers.get("user-agent"));
  const acceptLanguage = normalizeHeaderValue(headers.get("accept-language"));
  const secret =
    process.env.BYPLUS_PUBLIC_RATE_LIMIT_SECRET?.trim() ||
    process.env.ADMIN_PANEL_TOKEN?.trim() ||
    "byplus-public-rate-limit";

  const raw = `${scope}|${ipSignal}|${userAgent}|${acceptLanguage}|${secret}`;
  return createHash("sha256").update(raw).digest("hex");
}

function cleanupStore(store: Map<string, Bucket>, now: number, windowMs: number): void {
  if (store.size < CLEANUP_THRESHOLD) return;
  for (const [key, bucket] of store) {
    if (now - bucket.windowStartedAt > windowMs * 3) {
      store.delete(key);
    }
  }
}

export function enforcePublicCooldown({ scope, headers }: PublicRateLimitOptions): RateLimitResult {
  if (process.env.BYPLUS_DISABLE_PUBLIC_RATE_LIMIT?.trim() === "true") {
    return { allowed: true };
  }

  const windowSeconds = Number.parseInt(
    process.env.BYPLUS_PUBLIC_RATE_LIMIT_WINDOW_SECONDS?.trim() ?? `${DEFAULT_WINDOW_SECONDS}`,
    10
  );
  const maxAttempts = Number.parseInt(
    process.env.BYPLUS_PUBLIC_RATE_LIMIT_MAX_ATTEMPTS?.trim() ?? `${DEFAULT_MAX_ATTEMPTS}`,
    10
  );

  const normalizedWindowSeconds = Number.isFinite(windowSeconds) && windowSeconds > 0
    ? windowSeconds
    : DEFAULT_WINDOW_SECONDS;
  const normalizedMaxAttempts = Number.isFinite(maxAttempts) && maxAttempts > 0
    ? maxAttempts
    : DEFAULT_MAX_ATTEMPTS;

  const windowMs = normalizedWindowSeconds * 1000;
  const now = Date.now();
  const store = getStore();

  cleanupStore(store, now, windowMs);

  const fingerprint = buildFingerprint(scope, headers);
  const key = `${scope}:${fingerprint}`;
  const existing = store.get(key);

  if (!existing || now - existing.windowStartedAt >= windowMs) {
    store.set(key, { attempts: 1, windowStartedAt: now });
    return { allowed: true };
  }

  if (existing.attempts >= normalizedMaxAttempts) {
    return { allowed: false };
  }

  existing.attempts += 1;
  store.set(key, existing);
  return { allowed: true };
}
