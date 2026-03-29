import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  try {
    const admin = createAdminClient();

    const { data: row, error } = await admin
      .from("access_tokens")
      .select("id, vault_id, expires_at, used")
      .eq("token", token)
      .maybeSingle();

    if (error || !row) {
      return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    }

    if (row.used) {
      return NextResponse.json({ error: "Token already used" }, { status: 410 });
    }

    if (new Date(row.expires_at) < new Date()) {
      return NextResponse.json({ error: "Token expired" }, { status: 410 });
    }

    const { data: vault, error: vErr } = await admin
      .from("vaults")
      .select(
        "id, user_id, title, encrypted_secret, iv, salt, status, trusted_contact_email",
      )
      .eq("id", row.vault_id)
      .single();

    if (vErr || !vault) {
      return NextResponse.json({ error: "Vault not found" }, { status: 404 });
    }

    const { data: claimed, error: claimErr } = await admin
      .from("access_tokens")
      .update({ used: true })
      .eq("id", row.id)
      .eq("used", false)
      .select("id")
      .maybeSingle();

    if (claimErr || !claimed) {
      return NextResponse.json({ error: "Token already used" }, { status: 410 });
    }

    const { data: releasedRow, error: markReleasedErr } = await admin
      .from("vaults")
      .update({
        status: "released",
        updated_at: new Date().toISOString(),
      })
      .eq("id", vault.id)
      .eq("status", "expired")
      .select("id")
      .maybeSingle();

    if (!markReleasedErr && releasedRow) {
      await admin.from("audit_logs").insert({
        user_id: vault.user_id,
        vault_id: vault.id,
        action: "vault_access_link_opened",
      });
    }

    return NextResponse.json({
      vault: {
        title: vault.title,
        encrypted_secret: vault.encrypted_secret,
        iv: vault.iv,
        salt: vault.salt,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
