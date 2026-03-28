"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface-dim text-on-background">
        <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Error
          </p>
          <h1 className="mb-3 text-2xl font-semibold text-on-surface">
            Something went wrong
          </h1>
          <p className="mb-8 max-w-md text-sm text-on-surface-variant">
            {error.message || "The app hit a fatal error."}
          </p>
          <button
            type="button"
            className="rounded-lg border border-outline-variant/25 bg-primary px-4 py-2 text-sm font-medium text-on-primary"
            onClick={() => reset()}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
