"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client, safe to use inside Client Components.
 * Uses only the public URL + anon key -- RLS is what keeps data safe,
 * not secrecy of these values.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
