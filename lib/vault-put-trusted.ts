export type VaultPutTrustedResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

/**
 * Applies `trusted_contact_email` from a vault PUT JSON body into `updates`.
 * - Omitted key → no change
 * - `null`, `""`, whitespace-only string → store `null`
 * - Valid email string → normalized value
 * - Invalid non-empty string → 400
 */
export function applyTrustedContactFromPutBody(
  updates: Record<string, string | number | null>,
  body: Record<string, unknown>,
): VaultPutTrustedResult {
  if (!("trusted_contact_email" in body)) {
    return { ok: true };
  }
  const v = body.trusted_contact_email;
  if (v === null) {
    updates.trusted_contact_email = null;
    return { ok: true };
  }
  if (typeof v === "string") {
    const e = v.trim();
    if (!e) {
      updates.trusted_contact_email = null;
      return { ok: true };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      return {
        ok: false,
        error: "Invalid trusted_contact_email",
        status: 400,
      };
    }
    updates.trusted_contact_email = e;
    return { ok: true };
  }
  return { ok: true };
}
