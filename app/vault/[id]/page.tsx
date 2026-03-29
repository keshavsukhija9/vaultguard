import { MockVaultDetail } from "@/components/mock-vault-detail";
import { Timeline } from "@/components/timeline";
import { VaultDecryptPanel } from "@/components/vault-decrypt-panel";
import { VaultManagePanel } from "@/components/vault-manage-panel";
import { isMockMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { VaultRow } from "@/lib/types";
import { notFound, redirect } from "next/navigation";

export default async function VaultPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;

  if (isMockMode()) {
    return <MockVaultDetail vaultId={id} />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: vault } = await supabase
    .from("vaults")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!vault) {
    notFound();
  }

  const v = vault as VaultRow;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-8 lg:col-span-2">
        <VaultDecryptPanel vault={v} />
        <VaultManagePanel
          vaultId={v.id}
          initialTitle={v.title}
          initialTrustedEmail={v.trusted_contact_email ?? ""}
        />
      </div>
      <div>
        <Timeline vault={v} />
      </div>
    </div>
  );
}
