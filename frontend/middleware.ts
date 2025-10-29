import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value
  const role = request.cookies.get("role")?.value?.toLowerCase()
  const pathname = request.nextUrl.pathname

  const publicRoutes = ["/", "/login", "/signup", "/role-selection"]

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // If no token, redirect to login
  if (!token && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // If token exists but no role cookie, let the page handle it (ProtectedRoute will verify)
  if (token && !role && pathname.startsWith("/dashboard")) {
    return NextResponse.next()
  }

  // Role-based access control
  if (pathname.startsWith("/dashboard/participant") && role !== "participant") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  if (pathname.startsWith("/dashboard/organizer") && role !== "organizer") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
