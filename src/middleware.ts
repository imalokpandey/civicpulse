import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, verifySession } from "@/lib/auth";

// Route-level RBAC. This is the first line of defense; every API route also re-checks
// the session server-side (see src/app/api/**) because middleware alone can be bypassed
// if a route is ever called directly in a way that skips it (defense in depth).
const AUTHORITY_ONLY_PREFIXES = ["/dashboard/authority"];
const AUTHENTICATED_ONLY_PREFIXES = ["/dashboard/citizen", "/reports/new"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = await verifySession(token);

  const needsAuthority = AUTHORITY_ONLY_PREFIXES.some((p) => pathname.startsWith(p));
  const needsAuth = AUTHENTICATED_ONLY_PREFIXES.some((p) => pathname.startsWith(p));

  if ((needsAuthority || needsAuth) && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (needsAuthority && session && session.role !== "AUTHORITY" && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/reports", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/reports/new"],
};
