import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function emailHtml(vaultTitle: string, accessLink: string, expiresAt: string) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1a1a;">Emergency vault access</h2>
      <p>A vault has been released to you due to inactivity.</p>
      <div style="background: #f5f5f5; padding: 16px; border-radius: 4px; margin: 16px 0;">
        <strong>Vault:</strong> ${vaultTitle}<br/>
        <strong>Link expires:</strong> ${expiresAt}
      </div>
      <a href="${accessLink}"
        style="display: inline-block; background: #1a1a1a; color: #ffffff;
               padding: 12px 24px; text-decoration: none; border-radius: 4px;">
        Access secret
      </a>
      <p style="color: #666; font-size: 12px; margin-top: 24px;">
        This link expires in 24 hours and can only be used once.
      </p>
    </div>
  `;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const appUrl = (Deno.env.get("APP_URL") ?? "").replace(/\/$/, "");

    const supabase = createClient(supabaseUrl, serviceKey);

    const now = new Date().toISOString();
    const { data: expiredVaults, error } = await supabase
      .from("vaults")
      .select("*")
      .eq("status", "active")
      .lt("deadline", now);

    if (error) {
      throw error;
    }

    let released = 0;

    for (const vault of expiredVaults ?? []) {
      if (!vault.trusted_contact_email) {
        continue;
      }

      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const { data: insertedAccess, error: tokenError } = await supabase
        .from("access_tokens")
        .insert({
          vault_id: vault.id,
          token,
          expires_at: expiresAt.toISOString(),
        })
        .select("id")
        .single();

      if (tokenError) {
        if (tokenError.code === "23505") {
          continue;
        }
        console.error(tokenError);
        continue;
      }

      if (!insertedAccess) {
        continue;
      }

      const accessLink = `${appUrl}/access/${token}`;
      const from =
        Deno.env.get("RESEND_FROM") ?? "VaultGuard <onboarding@resend.dev>";

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from,
          to: [vault.trusted_contact_email],
          subject: `Vault release: ${vault.title}`,
          html: emailHtml(vault.title, accessLink, expiresAt.toLocaleString()),
        }),
      });

      if (!res.ok) {
        const t = await res.text();
        console.error("Resend failed", res.status, t);
        await supabase.from("access_tokens").delete().eq("id", insertedAccess.id);
        continue;
      }

      const { data: updatedVault, error: updateErr } = await supabase
        .from("vaults")
        .update({ status: "expired", updated_at: new Date().toISOString() })
        .eq("id", vault.id)
        .eq("status", "active")
        .select("id")
        .maybeSingle();

      if (updateErr) {
        console.error(updateErr);
        await supabase.from("access_tokens").delete().eq("id", insertedAccess.id);
        continue;
      }

      if (!updatedVault) {
        await supabase.from("access_tokens").delete().eq("id", insertedAccess.id);
        continue;
      }

      await supabase.from("audit_logs").insert({
        user_id: vault.user_id,
        vault_id: vault.id,
        action: "vault_released_email",
      });

      released += 1;
    }

    return new Response(JSON.stringify({ released, scanned: expiredVaults?.length ?? 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
