import { isMockMode } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { isLikelyUuid } from "@/lib/uuid";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

function mockBlocked() {
  return NextResponse.json(
    { error: "Vault API is disabled while NEXT_PUBLIC_MOCK_MODE is on" },
    { status: 503 },
  );
}

export async function GET(_request: Request, { params }: Ctx) {
  if (isMockMode()) {
    return mockBlocked();
  }

  const { id } = params;
  if (!isLikelyUuid(id)) {
    return NextResponse.json({ error: "Invalid vault id" }, { status: 400 });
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
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ vault: data });
}

export async function PUT(request: Request, { params }: Ctx) {
  if (isMockMode()) {
    return mockBlocked();
  }

  const { id } = params;
  if (!isLikelyUuid(id)) {
    return NextResponse.json({ error: "Invalid vault id" }, { status: 400 });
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

  const updates: Record<string, string | number | null> = {};

  if (typeof body.title === "string" && body.title.trim()) {
    updates.title = body.title.trim();
  }
  if (body.trusted_contact_email === null) {
    updates.trusted_contact_email = null;
  } else if (typeof body.trusted_contact_email === "string") {
    const e = body.trusted_contact_email.trim();
    if (!e) {
      updates.trusted_contact_email = null;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      return NextResponse.json(
        { error: "Invalid trusted_contact_email" },
        { status: 400 },
      );
    } else {
      updates.trusted_contact_email = e;
    }
  }
  if (typeof body.deadline === "string") {
    const d = new Date(body.deadline);
    if (Number.isNaN(d.getTime())) {
      return NextResponse.json({ error: "Invalid deadline" }, { status: 400 });
    }
    updates.deadline = d.toISOString();
  }
  if (body.heartbeat_days !== undefined) {
    const n = Number(body.heartbeat_days);
    if (!Number.isFinite(n) || n < 1) {
      return NextResponse.json(
        { error: "heartbeat_days must be >= 1" },
        { status: 400 },
      );
    }
    updates.heartbeat_days = n;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 },
    );
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("vaults")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Not found or update failed" }, { status: 404 });
  }

  await supabase.from("audit_logs").insert({
    user_id: user.id,
    vault_id: id,
    action: "vault_updated",
  });

  return NextResponse.json({ vault: data });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  if (isMockMode()) {
    return mockBlocked();
  }

  const { id } = params;
  if (!isLikelyUuid(id)) {
    return NextResponse.json({ error: "Invalid vault id" }, { status: 400 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing, error: fetchErr } = await supabase
    .from("vaults")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await supabase.from("audit_logs").insert({
    user_id: user.id,
    vault_id: id,
    action: "vault_deleted",
  });

  const { error } = await supabase
    .from("vaults")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
