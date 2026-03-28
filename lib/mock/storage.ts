"use client";

import type { VaultRow } from "@/lib/types";

const KEY = "vaultguard_mock_vaults";

const CHANGE = "vaultguard-mock-change";

function notify() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CHANGE));
  }
}

function read(): VaultRow[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as VaultRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(rows: VaultRow[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
  notify();
}

export function listMockVaults(): VaultRow[] {
  return read().sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export function getMockVault(id: string): VaultRow | undefined {
  return read().find((v) => v.id === id);
}

export function saveMockVault(row: VaultRow) {
  const rows = read();
  const i = rows.findIndex((v) => v.id === row.id);
  if (i >= 0) {
    rows[i] = row;
  } else {
    rows.push(row);
  }
  write(rows);
}

export function deleteMockVault(id: string) {
  write(read().filter((v) => v.id !== id));
}

export function updateMockVault(
  id: string,
  patch: Partial<Pick<VaultRow, "title" | "trusted_contact_email" | "deadline" | "heartbeat_days" | "updated_at">>,
) {
  const rows = read();
  const i = rows.findIndex((v) => v.id === id);
  if (i < 0) {
    return;
  }
  rows[i] = {
    ...rows[i],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  write(rows);
}
