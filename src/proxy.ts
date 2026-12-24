import { NextResponse, type NextRequest } from "next/server";

// Only checks that a cookie exists. The dashboard layout and the API check that it is valid
export function proxy(request: NextRequest) {
  if (request.cookies.has("token")) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: "/dashboard/:path*",
};
