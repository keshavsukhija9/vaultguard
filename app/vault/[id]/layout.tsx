import { AppShell } from "@/components/app-shell";
import { VaultMockShell } from "@/components/vault-mock-shell";
import { isMockMode } from "@/lib/config";
import { getMockUser } from "@/lib/mock/session";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";

function isLikelyUuid(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id,
  );
}

export default async function VaultDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const { id } = params;

  if (isMockMode()) {
    const user = await getMockUser();
    if (!user) {
      redirect("/login");
    }
    return (
      <VaultMockShell user={user} vaultId={id}>
        {children}
      </VaultMockShell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!isLikelyUuid(id)) {
    notFound();
  }

  const { data: vault } = await supabase
    .from("vaults")
    .select("title")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!vault) {
    notFound();
  }

  return (
    <AppShell
      user={user}
      title={vault.title}
      subtitle="Decrypt locally with your password."
    >
      {children}
    </AppShell>
  );
}
