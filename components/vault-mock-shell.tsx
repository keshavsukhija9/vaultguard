"use client";

import * as React from "react";
import { AppShell } from "@/components/app-shell";
import { getMockVault } from "@/lib/mock/storage";
import type { AppUser } from "@/lib/mock/user";

export function VaultMockShell({
  user,
  vaultId,
  children,
}: {
  user: AppUser;
  vaultId: string;
  children: React.ReactNode;
}) {
  const [title, setTitle] = React.useState("Vault");

  const syncTitle = React.useCallback(() => {
    setTitle(getMockVault(vaultId)?.title ?? "Vault");
  }, [vaultId]);

  React.useEffect(() => {
    syncTitle();
  }, [syncTitle]);

  React.useEffect(() => {
    const onChange = () => syncTitle();
    window.addEventListener("vaultguard-mock-change", onChange);
    return () => window.removeEventListener("vaultguard-mock-change", onChange);
  }, [syncTitle]);

  return (
    <AppShell
      user={user}
      title={title}
      subtitle="Decrypt locally with your password."
      signOutAction="/api/mock/logout"
    >
      {children}
    </AppShell>
  );
}
