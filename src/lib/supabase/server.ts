import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server Supabase client for Server Components, Server Actions and Route
 * Handlers. Reads/writes the auth cookie via Next's cookies() API so the
 * session survives across requests. Still uses the anon key -- every query
 * made with this client is still subject to RLS, scoped to whichever user's
 * session cookie is present.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no writable cookie jar
            // (e.g. a pure render pass) -- middleware will refresh the
            // session on the next request instead.
          }
        },
      },
    }
  );
}
