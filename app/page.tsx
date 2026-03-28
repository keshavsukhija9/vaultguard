import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface-dim text-on-background">
      <div className="pointer-events-none absolute inset-0 node-grid opacity-60" />
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-6 pb-20 pt-24 md:pt-32">
        <header className="mb-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-semibold tracking-tighter">
            <span className="h-6 w-6 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
            VaultGuard
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-on-surface-variant transition-colors hover:text-on-surface"
            >
              Sign in
            </Link>
            <Button asChild size="sm">
              <Link href="/signup">Get started</Link>
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xl space-y-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              Time-locked secret sharing
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-on-surface md:text-5xl">
              Encrypted vaults with a single emergency handover.
            </h1>
            <p className="text-base leading-relaxed text-on-surface-variant">
              Secrets are encrypted in your browser (AES-256 + PBKDF2). If you miss
              your deadline, VaultGuard emails your trusted contact a one-time link —
              never the plaintext.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href="/signup">Create an account</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/login">I already have an account</Link>
              </Button>
            </div>
          </div>

          <div className="glass-panel w-full max-w-md rounded-xl border border-outline-variant/15 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  shield_lock
                </span>
                <span className="text-sm font-semibold">How it works</span>
              </div>
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            </div>
            <ol className="space-y-3 text-sm text-on-surface-variant">
              <li className="flex gap-2">
                <span className="font-mono text-primary">1.</span>
                Encrypt locally with a password only you know.
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-primary">2.</span>
                Set a deadline and a trusted contact email.
              </li>
              <li className="flex gap-2">
                <span className="font-mono text-primary">3.</span>
                After the deadline, a Supabase Edge Function sends a Resend email with
                a one-time access link.
              </li>
            </ol>
          </div>
        </main>
      </div>
    </div>
  );
}
