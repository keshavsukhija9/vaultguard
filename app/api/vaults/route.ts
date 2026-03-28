import { isMockMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (isMockMode()) {
    return NextResponse.json(
      { error: "Vault API is disabled while NEXT_PUBLIC_MOCK_MODE is on" },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("vaults")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ vaults: data ?? [] });
}

export async function POST(request: Request) {
  if (isMockMode()) {
    return NextResponse.json(
      { error: "Vault API is disabled while NEXT_PUBLIC_MOCK_MODE is on" },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const encrypted_secret =
    typeof body.encrypted_secret === "string" ? body.encrypted_secret : "";
  const iv = typeof body.iv === "string" ? body.iv : "";
  const salt = typeof body.salt === "string" ? body.salt : "";
  const trusted_contact_email =
    typeof body.trusted_contact_email === "string"
      ? body.trusted_contact_email.trim()
      : "";
  const deadline =
    typeof body.deadline === "string" ? body.deadline : "";
  const heartbeat_days = Number(body.heartbeat_days);

  if (!title || !encrypted_secret || !iv || !salt || !deadline) {
    return NextResponse.json(
      { error: "Missing title, ciphertext, iv, salt, or deadline" },
      { status: 400 },
    );
  }

  if (!trusted_contact_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trusted_contact_email)) {
    return NextResponse.json(
      { error: "Valid trusted_contact_email is required" },
      { status: 400 },
    );
  }

  if (!Number.isFinite(heartbeat_days) || heartbeat_days < 1) {
    return NextResponse.json(
      { error: "heartbeat_days must be a positive number" },
      { status: 400 },
    );
  }

  const deadlineDate = new Date(deadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    return NextResponse.json({ error: "Invalid deadline" }, { status: 400 });
  }

  const { data: row, error: insertErr } = await supabase
    .from("vaults")
    .insert({
      user_id: user.id,
      title,
      encrypted_secret,
      iv,
      salt,
      heartbeat_days,
      deadline: deadlineDate.toISOString(),
      status: "active",
      trusted_contact_email,
    })
    .select("id")
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 400 });
  }

  await supabase.from("audit_logs").insert({
    user_id: user.id,
    vault_id: row.id,
    action: "vault_created",
  });

  return NextResponse.json({ vault: row }, { status: 201 });
}
