"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { isMockMode } from "@/lib/config";
import { isSupabaseEnvReady } from "@/lib/supabase/env";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");
    setLoading(true);
    if (!isSupabaseEnvReady()) {
      setLoading(false);
      setError(
        "Supabase is not configured. Use mock mode for local-only sign-in or add env vars — see /setup.",
      );
      return;
    }
    const supabase = createClient();
    const origin = window.location.origin;
    const { error: signErr } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    setLoading(false);
    if (signErr) {
      setError(signErr.message);
      return;
    }
    setMessage(
      "Check your email to confirm your account, or sign in if confirmations are disabled.",
    );
    router.refresh();
  }

  if (isMockMode()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dim px-4">
        <div className="w-full max-w-md rounded-xl border border-outline-variant/15 bg-surface-container-low p-8 text-center shadow-2xl">
          <div className="mb-4 flex justify-center">
            <span className="h-8 w-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
          </div>
          <h1 className="mb-2 text-xl font-semibold text-on-surface">
            Mock mode
          </h1>
          <p className="mb-6 text-sm text-on-surface-variant">
            Sign-up is not used without Supabase. Use{" "}
            <strong className="text-on-surface">Sign in</strong> with any email and
            password to create a local session.
          </p>
          <Button asChild>
            <Link href="/login">Go to sign in</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!isSupabaseEnvReady()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-dim px-4">
        <div className="w-full max-w-md rounded-xl border border-outline-variant/15 bg-surface-container-low p-8 text-center shadow-2xl">
          <div className="mb-4 flex justify-center">
            <span className="h-8 w-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
          </div>
          <h1 className="mb-2 text-xl font-semibold text-on-surface">
            Configuration required
          </h1>
          <p className="mb-6 text-sm text-on-surface-variant">
            Add Supabase URL and anon key (or enable mock mode) before you can
            create an account.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href="/setup">Setup</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dim px-4">
      <div className="w-full max-w-md rounded-xl border border-outline-variant/15 bg-surface-container-low p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mb-3 flex justify-center">
            <span className="h-8 w-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
          </div>
          <h1 className="text-xl font-semibold text-on-surface">Create account</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Start creating time-locked vaults
          </p>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          {error ? (
            <p className="text-sm text-error" role="alert">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="text-sm text-on-surface-variant" role="status">
              {message}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Sign up"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-on-surface-variant">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
