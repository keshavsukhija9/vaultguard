import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dim px-6 py-16 text-center">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        404
      </p>
      <h1 className="mb-3 text-2xl font-semibold text-on-surface">
        Page not found
      </h1>
      <p className="mb-8 max-w-md text-sm text-on-surface-variant">
        That URL does not exist, or you do not have access to it (for example a vault
        ID that is not yours).
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary">
          <Link href="/">Home</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/dashboard">Vaults</Link>
        </Button>
        <Button asChild>
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
