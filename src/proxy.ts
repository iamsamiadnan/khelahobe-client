import { NextResponse, type NextRequest } from "next/server";
import { dashboardPath, safeNextPath } from "@/lib/routes";

const apiUrl = process.env.API_URL ?? "http://localhost:5000";

// The role behind the login cookie, asked from the API before any page is sent.
// Expired, blocked and unreachable all count as logged out
async function findRole(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get("token");
  if (!token) return null;
  try {
    const response = await fetch(`${apiUrl}/api/auth/me`, {
      headers: { cookie: `token=${token.value}` },
      signal: AbortSignal.timeout(3000),
    });
    return response.ok ? (await response.json()).role : null;
  } catch {
    return null;
  }
}

// Decides which page a visitor may see. The API still checks every request itself
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const role = await findRole(request);
  const redirect = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (pathname.startsWith("/dashboard")) {
    if (!role) return redirect(`/login?next=${encodeURIComponent(pathname + search)}`);
    // Encoded the same way as pathname, so an unusual role name cannot cause a redirect loop
    const home = new URL(dashboardPath(role), request.url).pathname;
    const own = pathname === home || pathname.startsWith(`${home}/`);
    return own ? NextResponse.next() : redirect(home);
  }

  if (role) {
    const next = pathname === "/" ? null : safeNextPath(searchParams.get("next"));
    return redirect(next ?? dashboardPath(role));
  }
  return pathname === "/" ? redirect("/login") : NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/register", "/dashboard/:path*"],
};
