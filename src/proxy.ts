import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/onboarding"];
const GUEST_ONLY_PREFIXES = ["/auth/login", "/auth/signup"];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((p) => path.startsWith(p));
  const isGuestOnly = GUEST_ONLY_PREFIXES.some((p) => path.startsWith(p));

  // Public marketing pages never touch Supabase here -- fastest possible path.
  if (!isProtected && !isGuestOnly) return NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    // Misconfigured deployment: fail loudly on protected pages instead of
    // crashing every request with a cryptic error.
    if (isProtected) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("error", "config");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims() refreshes an expired session (writing new cookies via setAll)
  // and verifies the JWT locally when the project uses asymmetric keys.
  // Role checks are NOT done here -- the admin/dashboard layouts already do
  // them, so repeating a database query on every navigation only added latency.
  let userId: string | null = null;
  try {
    const { data } = await supabase.auth.getClaims();
    userId = (data?.claims?.sub as string | undefined) ?? null;
  } catch {
    userId = null;
  }

  if (isProtected && !userId) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", path + request.nextUrl.search);
    return redirectWithCookies(loginUrl, response);
  }

  if (isGuestOnly && userId) {
    // Signed-in users hitting login/signup go straight to their home area.
    const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle();
    const home = roleRow?.role === "admin" || roleRow?.role === "staff" ? "/admin" : "/dashboard";
    return redirectWithCookies(new URL(home, request.url), response);
  }

  return response;
}

/** Keeps any refreshed auth cookies when we redirect. */
function redirectWithCookies(target: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(target);
  from.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$).*)",
  ],
};
