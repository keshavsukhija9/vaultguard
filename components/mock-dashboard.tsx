"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CreateVaultModal } from "@/components/create-vault-modal";
import { VaultCard } from "@/components/vault-card";
import { listMockVaults } from "@/lib/mock/storage";
import type { VaultRow } from "@/lib/types";

export function MockDashboard() {
  const router = useRouter();
  const [vaults, setVaults] = React.useState<VaultRow[]>([]);

  const refresh = React.useCallback(() => {
    setVaults(listMockVaults());
    router.refresh();
  }, [router]);

  React.useEffect(() => {
    setVaults(listMockVaults());
  }, []);

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "vaultguard_mock_vaults") {
        setVaults(listMockVaults());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-on-surface-variant">
          Mock mode: vaults live in this browser only (
          <code className="rounded bg-surface-container px-1 text-xs">localStorage</code>
          ). Add Supabase later for real persistence and email release.
        </p>
        <CreateVaultModal onCreated={refresh} />
      </div>

      {!vaults.length ? (
        <div className="rounded-xl border border-dashed border-outline-variant/25 bg-surface-container/40 px-8 py-16 text-center">
          <p className="text-on-surface-variant">
            No vaults yet. Create one to try encryption and deadlines locally.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vaults.map((v) => (
            <VaultCard key={v.id} vault={v} />
          ))}
        </div>
      )}

      <section
        id="activity"
        className="mt-12 scroll-mt-24 border-t border-outline-variant/15 pt-10"
      >
        <h2 className="mb-2 text-lg font-semibold text-on-surface">
          Recent activity
        </h2>
        <p className="text-sm text-on-surface-variant">
          Mock mode does not sync audit events. After you connect Supabase, vault
          actions will appear in this section.
        </p>
      </section>
    </div>
  );
}
