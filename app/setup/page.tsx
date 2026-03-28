import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SetupPage() {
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
          Or add <code className="text-primary">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="text-primary">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then
          remove mock mode.
        </li>
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
