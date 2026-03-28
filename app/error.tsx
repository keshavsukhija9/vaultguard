"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dim px-6 py-16 text-center">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        Error
      </p>
      <h1 className="mb-3 text-2xl font-semibold text-on-surface">
        Something went wrong
      </h1>
      <p className="mb-8 max-w-md text-sm text-on-surface-variant">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <Button asChild variant="secondary">
          <Link href="/dashboard">Vaults</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/landing">Landing</Link>
        </Button>
      </div>
    </div>
  );
}
