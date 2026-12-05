import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PROTECTED_BANK_SEGMENTS = new Set([
  "bank",
  "keno-call",
  "keno-link",
  "keno-pause",
  "transfer",
  "ask",
  "academy",
  "reports",
]);

const LEGACY_REDIRECTS: Record<string, string> = {
  shield: "keno-link",
  "link-checker": "keno-link",
  "call-guardian": "keno-call",
  coach: "ask",
  dashboard: "bank",
};

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const parts = pathname.split("/").filter(Boolean);

  if (
    parts.length >= 2 &&
    (parts[0] === "fr" || parts[0] === "en" || parts[0] === "ar")
  ) {
    const legacyTarget = LEGACY_REDIRECTS[parts[1] ?? ""];
    if (legacyTarget) {
      const target = new URL(`/${parts[0]}/${legacyTarget}`, request.url);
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
  } else if (parts.length === 1 && LEGACY_REDIRECTS[parts[0] ?? ""]) {
    const target = new URL(`/fr/${LEGACY_REDIRECTS[parts[0]!]}`, request.url);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 301);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
