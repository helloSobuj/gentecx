import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * SERVICE-ROLE client. Bypasses RLS entirely.
 *
 * Rules for using this file:
 *  - Import it ONLY from Server Actions, Route Handlers, or other
 *    server-only modules. The `server-only` import above makes Next.js
 *    throw a build error if it's ever pulled into a Client Component.
 *  - Every call site MUST perform its own authorization check (verify the
 *    caller is an authenticated admin/staff user) before using this client --
 *    it does not know or care who is asking.
 *  - Typical legitimate uses: assigning a user's role after admin approval,
 *    reading data across RLS boundaries for admin-only aggregate reports,
 *    server-side encryption/decryption of vault secrets.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. The admin client must never be constructed without both."
    );
  }

  return createSupabaseClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
