import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  ADMIN_SESSION_COOKIE_MAX_AGE_SECONDS,
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_PATH,
  getAdminSessionCookieValue,
  isAdminTokenValid,
} from "@/lib/admin-session";

export function proxy(request: NextRequest) {
  const providedToken = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (providedToken.length === 0) {
    return NextResponse.next();
  }

  const tokenlessUrl = request.nextUrl.clone();
  tokenlessUrl.searchParams.delete("token");

  const response = NextResponse.redirect(tokenlessUrl);
  const expectedToken = process.env.ADMIN_PANEL_TOKEN?.trim() ?? "";

  if (isAdminTokenValid(providedToken, expectedToken)) {
    response.cookies.set({
      name: ADMIN_SESSION_COOKIE_NAME,
      value: getAdminSessionCookieValue(providedToken),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ADMIN_SESSION_COOKIE_MAX_AGE_SECONDS,
      path: ADMIN_SESSION_COOKIE_PATH,
    });
  } else {
    response.cookies.set({
      name: ADMIN_SESSION_COOKIE_NAME,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: ADMIN_SESSION_COOKIE_PATH,
    });
  }

  return response;
}

export const config = {
  matcher: "/admin/submissions/:path*",
};
