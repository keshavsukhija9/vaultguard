/**
 * Local dev without Supabase: set NEXT_PUBLIC_MOCK_MODE=true in .env.local
 * When you add Supabase, set NEXT_PUBLIC_MOCK_MODE=false (or remove) and fill Supabase env vars.
 */
export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_MOCK_MODE === "true";
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && key);
}
