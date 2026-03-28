import { isSupabaseEnvReady } from "@/lib/supabase/env";

/**
 * Local dev without Supabase: set NEXT_PUBLIC_MOCK_MODE=true in .env.local
 * When you add Supabase, set NEXT_PUBLIC_MOCK_MODE=false (or remove) and fill Supabase env vars.
 */
/** Client and server: treat common truthy env spellings as mock mode. */
export function isMockMode(): boolean {
  const v = process.env.NEXT_PUBLIC_MOCK_MODE;
  if (v == null || v === "") {
    return false;
  }
  const s = String(v).trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes";
}

export function isSupabaseConfigured(): boolean {
  return isSupabaseEnvReady();
}
