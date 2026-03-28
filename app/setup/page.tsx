import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSupabaseDashboardUrl } from "@/lib/supabase/env";

export default function SetupPage() {
  const dashboardUrl = getSupabaseDashboardUrl();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dim px-6 py-16 text-center">
      <h1 className="mb-3 text-2xl font-semibold text-on-surface">
        Configure VaultGuard
      </h1>
      <p className="mb-8 max-w-md text-sm text-on-surface-variant">
        Protected routes need either{" "}
        <strong className="text-on-surface">Supabase</strong> environment variables
        or{" "}
        <strong className="text-on-surface">mock mode</strong> for local UI-only
        development.
      </p>
      <ul className="mb-8 max-w-md list-disc space-y-2 text-left text-sm text-on-surface-variant">
        <li>
          Add <code className="text-primary">NEXT_PUBLIC_MOCK_MODE=true</code> to{" "}
          <code className="text-primary">.env.local</code> to run without a database.
        </li>
        <li>
          Or set <code className="text-primary">NEXT_PUBLIC_SUPABASE_URL</code> and a
          public key:{" "}
          <code className="text-primary">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and/or{" "}
          <code className="text-primary">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>,
          plus <code className="text-primary">SUPABASE_SERVICE_ROLE_KEY</code> on the
          server.
        </li>
        <li>
          Optional: <code className="text-primary">NEXT_PUBLIC_SUPABASE_PROJECT_REF</code>{" "}
          enables the dashboard shortcut below.
        </li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary">
          <Link href="/">Back to home</Link>
        </Button>
        {dashboardUrl ? (
          <Button asChild>
            <Link href={dashboardUrl} target="_blank" rel="noreferrer">
              Open Supabase project
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
