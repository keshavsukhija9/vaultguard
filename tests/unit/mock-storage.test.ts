/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  deleteMockVault,
  getMockVault,
  listMockVaults,
  saveMockVault,
  updateMockVault,
} from "@/lib/mock/storage";
import type { VaultRow } from "@/lib/types";

function row(id: string, title: string, createdMs: number): VaultRow {
  const iso = new Date(createdMs).toISOString();
  return {
    id,
    user_id: "mock-user",
    title,
    encrypted_secret: "enc",
    iv: "iv",
    salt: "salt",
    heartbeat_days: 7,
    deadline: iso,
    status: "active",
    trusted_contact_email: "t@example.com",
    created_at: iso,
    updated_at: iso,
  };
}

describe("mock storage (localStorage)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("saves and lists vaults newest first", () => {
    saveMockVault(row("00000000-0000-4000-8000-000000000001", "a", 1_000));
    saveMockVault(row("00000000-0000-4000-8000-000000000002", "b", 2_000));
    const list = listMockVaults();
    expect(list.map((v) => v.title)).toEqual(["b", "a"]);
  });

  it("getMockVault returns undefined for unknown id", () => {
    expect(getMockVault("00000000-0000-4000-8000-000000000099")).toBeUndefined();
  });

  it("deleteMockVault removes row", () => {
    const id = "00000000-0000-4000-8000-000000000003";
    saveMockVault(row(id, "x", 3_000));
    deleteMockVault(id);
    expect(listMockVaults()).toHaveLength(0);
  });

  it("updateMockVault patches fields", () => {
    const id = "00000000-0000-4000-8000-000000000004";
    saveMockVault(row(id, "orig", 4_000));
    updateMockVault(id, { title: "new" });
    expect(getMockVault(id)?.title).toBe("new");
  });
});
