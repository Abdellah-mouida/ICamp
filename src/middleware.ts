import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PROTECTED_BANK_SEGMENTS = new Set([
  "dashboard",
  "transfer",
  "call-guardian",
  "link-checker",
  "coach",
  "academy",
  "reports",
]);

export default function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const parts = pathname.split("/").filter(Boolean);

  if (
    parts.length >= 2 &&
    (parts[0] === "fr" || parts[0] === "en" || parts[0] === "ar")
  ) {
    if (parts[1] === "shield") {
      const target = new URL(`/${parts[0]}/link-checker`, request.url);
      target.search = request.nextUrl.search;
      return NextResponse.redirect(target, 301);
    }

    if (PROTECTED_BANK_SEGMENTS.has(parts[1] ?? "")) {
      const hasCookie = Boolean(request.cookies.get("wafa_demo_user")?.value);
      if (!hasCookie) {
        const loginUrl = new URL(`/${parts[0]}/login`, request.url);
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
