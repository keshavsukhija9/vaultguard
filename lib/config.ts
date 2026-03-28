import { isSupabaseEnvReady } from "@/lib/supabase/env";

/**
 * Local dev without Supabase: set NEXT_PUBLIC_MOCK_MODE=true in .env.local
 * When you add Supabase, set NEXT_PUBLIC_MOCK_MODE=false (or remove) and fill Supabase env vars.
 */
export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_MOCK_MODE === "true";
}

export function isSupabaseConfigured(): boolean {
  return isSupabaseEnvReady();
}
