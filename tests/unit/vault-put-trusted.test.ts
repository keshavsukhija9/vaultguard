import { describe, expect, it } from "vitest";
import { applyTrustedContactFromPutBody } from "@/lib/vault-put-trusted";

describe("applyTrustedContactFromPutBody", () => {
  it("does nothing when key omitted", () => {
    const updates: Record<string, string | number | null> = {};
    expect(applyTrustedContactFromPutBody(updates, { title: "x" })).toEqual({
      ok: true,
    });
    expect(updates.trusted_contact_email).toBeUndefined();
  });

  it("null clears", () => {
    const updates: Record<string, string | number | null> = {};
    expect(applyTrustedContactFromPutBody(updates, { trusted_contact_email: null })).toEqual({
      ok: true,
    });
    expect(updates.trusted_contact_email).toBeNull();
  });

  it("empty string clears", () => {
    const updates: Record<string, string | number | null> = {};
    expect(
      applyTrustedContactFromPutBody(updates, { trusted_contact_email: "  " }),
    ).toEqual({ ok: true });
    expect(updates.trusted_contact_email).toBeNull();
  });

  it("valid email normalizes", () => {
    const updates: Record<string, string | number | null> = {};
    expect(
      applyTrustedContactFromPutBody(updates, {
        trusted_contact_email: "  A@B.co ",
      }),
    ).toEqual({ ok: true });
    expect(updates.trusted_contact_email).toBe("A@B.co");
  });

  it("rejects invalid non-empty email", () => {
    const updates: Record<string, string | number | null> = {};
    const r = applyTrustedContactFromPutBody(updates, {
      trusted_contact_email: "not-an-email",
    });
    expect(r).toEqual({
      ok: false,
      error: "Invalid trusted_contact_email",
      status: 400,
    });
    expect(updates.trusted_contact_email).toBeUndefined();
  });
});
