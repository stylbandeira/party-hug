import { APP_ROUTES } from "./routes/app-routes";
import { AUTH_COOKIE } from "./routes/auth-routes";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(AUTH_COOKIE)) {
    return NextResponse.redirect(new URL(APP_ROUTES.login, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Next.js requires matcher values to be static literals for build-time analysis.
  matcher: ["/admin/:path*", "/dashboard/:path*", "/historico/:path*"],
};
