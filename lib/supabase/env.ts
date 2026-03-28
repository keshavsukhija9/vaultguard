/**
 * Single place for Supabase env used by the Next.js app.
 *
 * IMPORTANT: `NEXT_PUBLIC_*` must be read via static `process.env.NEXT_PUBLIC_*`
 * expressions so Next.js can inline them into the browser bundle. Dynamic
 * `process.env[name]` is NOT inlined and will be empty on the client.
 */

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
}

/** Public client key: legacy anon JWT or new `sb_publishable_…` key. */
export function getSupabaseAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    ""
  );
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

/** Dashboard “Project ref” (subdomain before .supabase.co). */
export function getSupabaseProjectRef(): string | undefined {
  const ref = process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF?.trim();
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
