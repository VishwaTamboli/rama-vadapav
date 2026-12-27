import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";

export type { Database };
export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Browser client (anon key only — safe for the frontend).
 * Returns null when Supabase env vars are absent; never throws.
 * Auth-aware browser client (@supabase/ssr) arrives with the auth milestone.
 */
export function createBrowserSupabaseClient(): TypedSupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient<Database>(supabaseUrl!, supabaseAnonKey!);
}

/** Server client with the anon key (RLS applies). Null when unconfigured. */
export function createServerSupabaseClient(): TypedSupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * SERVER-ONLY service-role client (bypasses RLS).
 * Never import this from a Client Component and never expose
 * SUPABASE_SERVICE_ROLE_KEY with a NEXT_PUBLIC_ prefix.
 * Reserved for future admin/background jobs — not used in Milestone 3.
 */
export function createServiceRoleSupabaseClient(): TypedSupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("Service-role client must never run in the browser.");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY (or project URL) is not configured on the server.");
  }
  return createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
