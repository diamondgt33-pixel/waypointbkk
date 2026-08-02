import { supabaseBrowser } from "@/lib/supabase/browserClient";

// The public chat widget needs a real (if anonymous) Supabase Auth session so RLS can
// scope `chats`/`chat_messages` rows to the browser that created them — see is_staff()
// and the chat policies in supabase/schema.sql. Call this before any chat read/write.
export async function ensureAnonymousSession() {
  const supabase = supabaseBrowser();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session) return session;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.session;
}
