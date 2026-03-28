import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-dim px-4">
      <div className="w-full max-w-md rounded-xl border border-outline-variant/15 bg-surface-container-low p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mb-3 flex justify-center">
            <span className="h-8 w-8 rounded-sm bg-gradient-to-br from-primary to-primary-dim" />
          </div>
          <h1 className="text-xl font-semibold text-on-surface">Sign in</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Access your encrypted vaults
          </p>
        </div>
        <Suspense
          fallback={<p className="text-center text-sm text-on-surface-variant">Loading…</p>}
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
