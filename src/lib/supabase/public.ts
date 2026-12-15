import { createClient } from "@supabase/supabase-js";

/**
 * Public Supabase client for public/marketing pages.
 *
 * This client never reads or writes auth cookies and never performs an auth
 * lookup. Public tables are protected by their RLS SELECT policies.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}
