import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null = null;

function cleanSupabaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/);
  const candidate = match?.[0] ?? raw.trim();
  return candidate.length > 0 ? candidate : null;
}

/**
 * Returns a single, shared Supabase browser client. Creating multiple
 * clients in the same tab triggers the "Multiple GoTrueClient instances"
 * warning because they collide on the auth-token storage key.
 *
 * Returns null when the public env vars are missing so callers can
 * silently skip non-essential calls (analytics events, recommendations).
 */
export function getBrowserSupabaseClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (cachedClient) return cachedClient;

  const url = cleanSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;

  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return cachedClient;
}
