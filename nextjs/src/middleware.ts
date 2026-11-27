import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/auth";

// Role-to-path mapping
const ROLE_PATHS: Record<string, string> = {
  student: "/student",
  teacher: "/teacher",
  admin: "/admin",
};

const PROTECTED_PATHS = ["/student", "/teacher", "/admin"];

export default auth(function middleware(req: NextRequest & { auth?: { user?: { role?: string } } }) {
  const { nextUrl, auth: session } = req as NextRequest & {
    auth?: { user?: { role?: string; id?: string } };
  };
  const pathname = nextUrl.pathname;

  // Check if path is protected
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  // Not logged in → redirect to login
  if (!session?.user) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = session.user.role;
  const allowedPath = role ? ROLE_PATHS[role] : null;

  // Check access to the right role path
  if (!allowedPath) {
    return NextResponse.redirect(new URL("/login", nextUrl.origin));
  }

  // Trying to access wrong role path
  if (!pathname.startsWith(allowedPath)) {
    return NextResponse.redirect(new URL(allowedPath, nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/student/:path*", "/teacher/:path*", "/admin/:path*"],
};
