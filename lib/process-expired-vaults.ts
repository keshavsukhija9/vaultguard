import { sendReleaseEmail } from "@/lib/email";
import { isPostgresUniqueViolation } from "@/lib/pg-errors";
import { createAdminClient } from "@/lib/supabase/admin";
import type { VaultRow } from "@/lib/types";

function appBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  );
}

export async function processExpiredVaults(): Promise<{
  processed: number;
  errors: string[];
}> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { data: expiredVaults, error } = await admin
    .from("vaults")
    .select("*")
    .eq("status", "active")
    .lt("deadline", now);

  if (error) {
    throw error;
  }

  const errors: string[] = [];
  let processed = 0;

  const list = (expiredVaults ?? []) as VaultRow[];

  for (const vault of list) {
    if (!vault.trusted_contact_email) {
      errors.push(`Vault ${vault.id}: missing trusted contact`);
      continue;
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const { data: insertedAccess, error: tokenError } = await admin
      .from("access_tokens")
      .insert({
        vault_id: vault.id,
        token,
        expires_at: expiresAt.toISOString(),
      })
      .select("id")
      .single();

    if (tokenError) {
      if (isPostgresUniqueViolation(tokenError)) {
        continue;
      }
      errors.push(
        `Vault ${vault.id}: ${tokenError.message ?? "token insert failed"}`,
      );
      continue;
    }
    if (!insertedAccess) {
      errors.push(`Vault ${vault.id}: token insert returned no row`);
      continue;
    }

    const accessLink = `${appBaseUrl()}/access/${token}`;
    const emailResult = await sendReleaseEmail({
      to: vault.trusted_contact_email,
      vaultTitle: vault.title,
      accessLink,
      expiresAt: expiresAt.toLocaleString(),
    });

    if (!emailResult.success) {
      await admin.from("access_tokens").delete().eq("id", insertedAccess.id);
      errors.push(
        `Vault ${vault.id}: email failed — ${emailResult.error ?? "unknown"}`,
      );
      continue;
    }

    const { data: updatedVault, error: updateError } = await admin
      .from("vaults")
      .update({ status: "expired", updated_at: new Date().toISOString() })
      .eq("id", vault.id)
      .eq("status", "active")
      .select("id")
      .maybeSingle();

    if (updateError) {
      await admin.from("access_tokens").delete().eq("id", insertedAccess.id);
      errors.push(`Vault ${vault.id}: ${updateError.message}`);
      continue;
    }

    if (!updatedVault) {
      await admin.from("access_tokens").delete().eq("id", insertedAccess.id);
      continue;
    }

    await admin.from("audit_logs").insert({
      user_id: vault.user_id,
      vault_id: vault.id,
      action: "vault_released_email",
    });

    processed += 1;
  }

  return { processed, errors };
}
