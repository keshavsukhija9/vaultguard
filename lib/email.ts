import { Resend } from "resend";

function getResend() {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return null;
  }
  return new Resend(key);
}

export async function sendReleaseEmail({
  to,
  vaultTitle,
  accessLink,
  expiresAt,
}: {
  to: string;
  vaultTitle: string;
  accessLink: string;
  expiresAt: string;
}) {
  try {
    const resend = getResend();
    if (!resend) {
      return {
        success: false as const,
        error: "RESEND_API_KEY is not configured",
      };
    }

    const from =
      process.env.RESEND_FROM ?? "VaultGuard <onboarding@resend.dev>";
    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      subject: `Vault release: ${vaultTitle}`,
      html: `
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
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false as const, error: error.message };
    }

    return { success: true as const, data };
  } catch (e) {
    console.error("Email send error:", e);
    return { success: false as const, error: "Failed to send email" };
  }
}
