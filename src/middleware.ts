import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

/**
 * Routes the `admin.` subdomain to /admin/* and keeps the storefront on the
 * root domain. Works locally with `admin.localhost:3000` and in production
 * with `admin.splinemotion.com`.
 *
 * Also gates admin pages behind a valid session cookie — unauthenticated
 * requests are sent to /admin/login. The login page and login API are exempt.
 */
export async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const host = req.headers.get("host") ?? "";
  const hostname = host.split(":")[0];

  const isAdminHost =
    hostname === "admin.localhost" || hostname.startsWith("admin.");

  if (isAdminHost) {
    // Map the admin subdomain onto the /admin path space.
    const path = url.pathname.startsWith("/admin")
      ? url.pathname
      : `/admin${url.pathname}`;

    const isLoginPage = path === "/admin/login";
    const isAuthed = await verifySessionToken(
      req.cookies.get(ADMIN_COOKIE)?.value
    );

    // Unauthenticated: force to login (except the login page itself).
    if (!isAuthed && !isLoginPage) {
      url.pathname = "/admin/login";
      return NextResponse.rewrite(url);
    }
    // Already authed and sitting on login: bounce to dashboard.
    if (isAuthed && isLoginPage) {
      url.pathname = "/admin";
      return NextResponse.redirect(url);
    }

    if (!url.pathname.startsWith("/admin")) {
      url.pathname = path;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Root domain: block direct access to /admin.
  if (url.pathname.startsWith("/admin")) {
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Note: /api is excluded here, so /api/admin/login is reachable. That login
  // route validates the password itself; all other admin APIs call isAdmin().
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
