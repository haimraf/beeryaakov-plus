import { createHash } from "node:crypto";

export const ADMIN_SESSION_COOKIE_NAME = "byplus_admin_session";
export const ADMIN_SESSION_COOKIE_PATH = "/admin/submissions";
export const ADMIN_SESSION_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 8;

export function isAdminTokenValid(provided: string, expected: string): boolean {
  return expected.length > 0 && provided.length > 0 && provided === expected;
}

export function getAdminSessionCookieValue(token: string): string {
  return createHash("sha256")
    .update(`byplus-admin-session:${token}`)
    .digest("hex");
}

export function isAdminSessionCookieValid(
  providedCookieValue: string,
  expectedToken: string
): boolean {
  return (
    expectedToken.length > 0 &&
    providedCookieValue.length > 0 &&
    providedCookieValue === getAdminSessionCookieValue(expectedToken)
  );
}
