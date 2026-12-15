import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Business, Profile } from "@/types/database";

export interface SessionContext {
  userId: string;
  email: string | null;
  role: AppRole;
  profile: Profile | null;
  business: Business | null;
}

export interface ClientSessionContext extends SessionContext {
  business: Business;
}

/**
 * Resolves the authenticated user id + email as cheaply as possible.
 *
 * `getClaims()` verifies the JWT locally when the project uses asymmetric
 * signing keys (the Supabase default for new projects) -- no network round
 * trip. For legacy HS256 projects it transparently falls back to getUser().
 */
async function resolveUser(supabase: Awaited<ReturnType<typeof createClient>>) {
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (!error && data?.claims?.sub) {
      return { id: data.claims.sub as string, email: (data.claims.email as string | undefined) ?? null };
    }
  } catch {
    // fall through to getUser
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { id: user.id, email: user.email ?? null } : null;
}

/**
 * Loads the current authenticated user plus their role, profile, and primary
 * business.
 *
 * Wrapped in React `cache()` so the layout AND the page of the same request
 * share ONE result. Previously every navigation re-ran the auth lookup and
 * three queries in the layout and again in the page.
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createClient();
  const user = await resolveUser(supabase);
  if (!user) return null;

  const [{ data: roleRow }, { data: profile }, { data: business }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    userId: user.id,
    email: user.email,
    role: (roleRow?.role as AppRole) ?? "client",
    profile: (profile as Profile | null) ?? null,
    business: (business as Business | null) ?? null,
  };
});

/** Where a signed-in user should land, based on role and onboarding state. */
export function homePathFor(ctx: Pick<SessionContext, "role" | "business">): string {
  if (ctx.role === "admin" || ctx.role === "staff") return "/admin";
  if (!ctx.business || !ctx.business.onboarding_completed) return "/onboarding";
  return "/dashboard";
}

/** Redirects to /auth/login if there's no session. */
export async function requireSession(): Promise<SessionContext> {
  const ctx = await getSessionContext();
  if (!ctx) redirect("/auth/login");
  return ctx;
}

/**
 * For every /dashboard page. Layouts and pages render in PARALLEL in the App
 * Router, so a redirect in the layout does not stop the page from running.
 * Each page must guard itself, otherwise `ctx.business.id` crashes when the
 * client hasn't finished onboarding.
 */
export async function requireClientBusiness(): Promise<ClientSessionContext> {
  const ctx = await requireSession();
  if (ctx.role !== "client") redirect("/admin");
  if (!ctx.business || !ctx.business.onboarding_completed) redirect("/onboarding");
  return ctx as ClientSessionContext;
}

/** Redirects non-admin/staff users away from admin pages. */
export async function requireStaff(): Promise<SessionContext> {
  const ctx = await requireSession();
  if (ctx.role !== "admin" && ctx.role !== "staff") redirect("/dashboard");
  return ctx;
}

/** Redirects non-admin users away from admin-only pages (settings, audit logs). */
export async function requireAdmin(): Promise<SessionContext> {
  const ctx = await requireSession();
  if (ctx.role !== "admin") redirect("/admin");
  return ctx;
}
