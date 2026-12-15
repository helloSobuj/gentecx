"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { loginSchema, signupSchema, forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations/auth";

export interface AuthResult {
  success: boolean;
  error?: string;
  /** Where the client should navigate next (login / signup). */
  redirectTo?: string;
  /** Signup only: true when Supabase requires email confirmation first. */
  needsConfirmation?: boolean;
}

/**
 * Base URL for links inside auth emails. Prefers NEXT_PUBLIC_SITE_URL, then
 * Vercel's URL, then the incoming request's host -- so a missing env var no
 * longer produces "undefined/auth/callback" and a failed signup.
 */
async function siteUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv && /^https?:\/\//.test(fromEnv)) return fromEnv.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    return `${proto}://${host}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/** Only allow same-site relative redirects (blocks open-redirects like //evil.com). */
function safeRedirect(target: unknown): string | null {
  if (typeof target !== "string") return null;
  if (!target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return null;
  if (target.startsWith("/auth/")) return null;
  return target;
}

/** Translates Supabase auth errors into messages a client can act on. */
function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first — check your inbox (and spam folder) for the confirmation link.";
  if (m.includes("user already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Try logging in instead.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("password should be") || m.includes("weak password"))
    return "Password is too weak. Use at least 8 characters with letters and numbers.";
  if (m.includes("fetch failed") || m.includes("network"))
    return "Couldn't reach the authentication server. Please check your connection and try again.";
  if (m.includes("signups not allowed")) return "New signups are currently disabled.";
  return message;
}

function configError(): AuthResult | null {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      success: false,
      error: "The site isn't connected to its database yet (missing Supabase environment variables).",
    };
  }
  return null;
}

/** Decides the landing page for a freshly signed-in user. */
async function landingPathFor(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  requested: string | null
): Promise<string> {
  const [{ data: roleRow }, { data: business }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
    supabase
      .from("businesses")
      .select("onboarding_completed")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const role = roleRow?.role ?? "client";
  if (role === "admin" || role === "staff") {
    return requested?.startsWith("/admin") ? requested : "/admin";
  }
  if (!business?.onboarding_completed) return "/onboarding";
  return requested && !requested.startsWith("/admin") ? requested : "/dashboard";
}

export async function loginAction(formData: FormData): Promise<AuthResult> {
  const cfg = configError();
  if (cfg) return cfg;

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: formData.get("password"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error || !data.user) {
      return { success: false, error: friendlyAuthError(error?.message ?? "Couldn't sign you in.") };
    }
    const redirectTo = await landingPathFor(supabase, data.user.id, safeRedirect(formData.get("redirect")));
    return { success: true, redirectTo };
  } catch (e) {
    return { success: false, error: friendlyAuthError(e instanceof Error ? e.message : "Couldn't sign you in.") };
  }
}

export async function signupAction(formData: FormData): Promise<AuthResult> {
  const cfg = configError();
  if (cfg) return cfg;

  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    phone: formData.get("phone"),
    password: formData.get("password"),
    companyName: formData.get("companyName"),
    businessType: formData.get("businessType"),
    website: formData.get("website") || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const { data } = parsed;

  try {
    const supabase = await createClient();
    const { data: result, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
          phone: data.phone,
          company_name: data.companyName,
          business_type: data.businessType,
          website: data.website || null,
        },
        emailRedirectTo: `${await siteUrl()}/auth/callback?next=/onboarding`,
      },
    });

    if (error) return { success: false, error: friendlyAuthError(error.message) };

    // Supabase returns a user with an empty identities array when the email
    // is already registered (to avoid leaking which emails exist).
    if (result.user && Array.isArray(result.user.identities) && result.user.identities.length === 0) {
      return { success: false, error: "An account with this email already exists. Try logging in instead." };
    }

    // Email confirmation disabled in Supabase -> we already have a session.
    if (result.session) return { success: true, redirectTo: "/onboarding" };

    return { success: true, needsConfirmation: true };
  } catch (e) {
    return { success: false, error: friendlyAuthError(e instanceof Error ? e.message : "Couldn't create your account.") };
  }
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function forgotPasswordAction(formData: FormData): Promise<AuthResult> {
  const cfg = configError();
  if (cfg) return cfg;

  const parsed = forgotPasswordSchema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  // The link must go through /auth/callback first: it exchanges the one-time
  // code for a session, THEN lands on the reset form. Pointing straight at
  // /auth/reset-password left the user without a session, so updating the
  // password always failed with "Auth session missing".
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/auth/reset-password`,
  });

  if (error) return { success: false, error: friendlyAuthError(error.message) };
  return { success: true };
}

export async function resetPasswordAction(formData: FormData): Promise<AuthResult> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Your reset link has expired. Please request a new one from “Forgot password”." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { success: false, error: friendlyAuthError(error.message) };

  // Sign out so the user logs in fresh with the new password.
  await supabase.auth.signOut();
  return { success: true };
}

/**
 * In-dashboard password change. Verifies the current password first, then
 * updates it WITHOUT signing the user out (unlike the email reset flow).
 */
export async function changePasswordAction(formData: FormData): Promise<AuthResult> {
  const current = String(formData.get("currentPassword") ?? "");
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  if (!current) return { success: false, error: "Enter your current password." };
  if (current === parsed.data.password) return { success: false, error: "New password must be different." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { success: false, error: "Your session has expired. Please log in again." };

  // Verify the current password with a throw-away client so the user's real
  // cookie session is not replaced (a replaced session gets revoked by the
  // password update and the user would be kicked out of the dashboard).
  const verifier = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error: verifyError } = await verifier.auth.signInWithPassword({ email: user.email, password: current });
  if (verifyError) return { success: false, error: "Your current password is incorrect." };
  await verifier.auth.signOut({ scope: "local" }).catch(() => undefined);

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { success: false, error: friendlyAuthError(error.message) };
  return { success: true };
}
