"use client";

import * as React from "react";
import { notFound, useRouter } from "next/navigation";
import { VaultDecryptPanel } from "@/components/vault-decrypt-panel";
import { VaultManagePanel } from "@/components/vault-manage-panel";
import { Timeline } from "@/components/timeline";
import { getMockVault } from "@/lib/mock/storage";
import type { VaultRow } from "@/lib/types";

export function MockVaultDetail({ vaultId }: { vaultId: string }) {
  const router = useRouter();
  const [ready, setReady] = React.useState(false);
  const [vault, setVault] = React.useState<VaultRow | null>(null);

  React.useEffect(() => {
    const v = getMockVault(vaultId) ?? null;
    setVault(v);
    setReady(true);
  }, [vaultId]);

  React.useEffect(() => {
    const onChange = () => {
      const v = getMockVault(vaultId);
      setVault(v ?? null);
    };
    window.addEventListener("vaultguard-mock-change", onChange);
    return () => window.removeEventListener("vaultguard-mock-change", onChange);
  }, [vaultId]);

  if (!ready) {
    return (
      <div className="text-sm text-on-surface-variant">Loading vault…</div>
    );
  }

  if (!vault) {
    notFound();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-8 lg:col-span-2">
        <VaultDecryptPanel vault={vault} />
        <VaultManagePanel
          vaultId={vault.id}
          initialTitle={vault.title}
          initialTrustedEmail={vault.trusted_contact_email ?? ""}
          mock
          onDeleted={() => {
            router.push("/dashboard");
            router.refresh();
          }}
        />
      </div>
      <div>
        <Timeline vault={vault} />
      </div>
    </div>
  );
}
