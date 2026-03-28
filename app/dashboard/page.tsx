import { MockDashboard } from "@/components/mock-dashboard";
import { CreateVaultModal } from "@/components/create-vault-modal";
import { VaultCard } from "@/components/vault-card";
import { isMockMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { VaultRow } from "@/lib/types";

export default async function DashboardPage() {
  if (isMockMode()) {
    return <MockDashboard />;
  }

  const supabase = await createClient();
  const { data: vaults } = await supabase
    .from("vaults")
    .select("*")
    .order("created_at", { ascending: false });

  const list = (vaults ?? []) as VaultRow[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div />
        <CreateVaultModal />
      </div>

      {!list.length ? (
        <div className="rounded-xl border border-dashed border-outline-variant/25 bg-surface-container/40 px-8 py-16 text-center">
          <p className="text-on-surface-variant">
            No vaults yet. Create one to store an encrypted secret and a release
            deadline.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((v) => (
            <VaultCard key={v.id} vault={v} />
          ))}
        </div>
      )}
    </div>
  );
}
