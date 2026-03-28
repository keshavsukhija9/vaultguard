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

  const { data: auditRows } = await supabase
    .from("audit_logs")
    .select("id, action, vault_id, timestamp")
    .order("timestamp", { ascending: false })
    .limit(25);

  const audits =
    (auditRows ?? []) as {
      id: string;
      action: string;
      vault_id: string | null;
      timestamp: string;
    }[];

  return (
    <>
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

      <section
        id="activity"
        className="mt-12 scroll-mt-24 border-t border-outline-variant/15 pt-10"
      >
        <h2 className="mb-4 text-lg font-semibold text-on-surface">
          Recent activity
        </h2>
        {!audits.length ? (
          <p className="text-sm text-on-surface-variant">
            No audit events yet. Actions on vaults will show up here.
          </p>
        ) : (
          <ul className="space-y-3 text-sm">
            {audits.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-0.5 rounded-lg border border-outline-variant/15 bg-surface-container/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-medium text-on-surface">{row.action}</span>
                <span className="text-xs text-on-surface-variant">
                  {new Date(row.timestamp).toLocaleString()}
                  {row.vault_id ? (
                    <span className="ml-2 font-mono opacity-80">
                      · {row.vault_id.slice(0, 8)}…
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
