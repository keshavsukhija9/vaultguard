/**
 * Single place for Supabase env used by the Next.js app.
 * Anon JWT is preferred; falls back to the newer publishable key if set.
 */

function env(name: string) {
  return process.env[name]?.trim() ?? "";
}

export function getSupabaseUrl(): string {
  return env("NEXT_PUBLIC_SUPABASE_URL");
}

/** Public client key: legacy anon JWT or new `sb_publishable_…` key. */
export function getSupabaseAnonKey(): string {
  return (
    env("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
    env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
  );
}

export function getSupabaseServiceRoleKey(): string {
  return env("SUPABASE_SERVICE_ROLE_KEY");
}

/** Dashboard “Project ref” (subdomain before .supabase.co). */
export function getSupabaseProjectRef(): string | undefined {
  const ref = env("NEXT_PUBLIC_SUPABASE_PROJECT_REF");
  return ref || undefined;
}

export function getSupabaseDashboardUrl(): string | undefined {
  const ref = getSupabaseProjectRef();
  if (!ref) {
    return undefined;
  }
  return `https://supabase.com/dashboard/project/${ref}`;
}

export function isSupabaseEnvReady(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}
