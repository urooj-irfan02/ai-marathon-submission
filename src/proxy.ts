import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-session";

/**
 * Optimistic admin gate: bounce unauthenticated visitors to the login page
 * before any admin route renders. This is a convenience, not the security
 * boundary — pages, route handlers and actions re-check via `requireAdmin()`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authenticated = await verifySessionToken(
    request.cookies.get(ADMIN_COOKIE)?.value,
  );

  if (pathname.startsWith("/api/admin")) {
    return authenticated
      ? NextResponse.next()
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Server Actions are authorised inside the action itself (every admin action
  // must call isAdmin()). Redirecting them here would hand the browser an
  // HTML login page instead of an answer, so an admin whose session expired
  // mid-page would see an opaque error rather than "session expired".
  if (!authenticated && request.headers.has("next-action") && pathname !== "/admin/login") {
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return authenticated
      ? NextResponse.redirect(new URL("/admin", request.url))
      : NextResponse.next();
  }

  return authenticated
    ? NextResponse.next()
    : NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
