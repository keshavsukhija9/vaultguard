import { AppShell } from "@/components/app-shell";
import { isMockMode } from "@/lib/config";
import { getMockUser } from "@/lib/mock/session";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isMockMode()) {
    const user = await getMockUser();
    if (!user) {
      redirect("/login");
    }
    return (
      <AppShell
        user={user}
        signOutAction="/api/mock/logout"
        title="Vaults"
        subtitle="Mock mode — data in this browser only until you connect Supabase."
      >
        {children}
      </AppShell>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <AppShell
      user={user}
      title="Vaults"
      subtitle="Encrypted secrets with a single trusted handover path."
    >
      {children}
    </AppShell>
  );
}
