import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types";

// For use in Server Components / Route Handlers / Server Actions. Reads the staff
// session from cookies (set by middleware.ts) so RLS policies see the right role —
// public pages that don't need auth can also just use supabaseBrowser()-style anon
// reads via this same client, it works either way.
export async function supabaseServer() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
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
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component that can't set cookies — middleware.ts
            // already refreshes the session on every request, so this is safe to ignore.
          }
        },
      },
    },
  );
}
