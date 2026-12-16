import type { TransactionalEmailPayload } from "../../types/notifications";

export async function sendTransactionalEmail(
  payload: TransactionalEmailPayload
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.TRANSACTIONAL_FROM_EMAIL || "notifications@example.com";

  if (!apiKey) {
    console.warn("[notifications] RESEND_API_KEY missing; skipping external email send.");
    return { success: false, error: "Email provider not configured." };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [payload.to],
      subject: payload.subject,
      html: payload.html,
      reply_to: payload.replyTo,
    }),
  });

  const json = await res.json();
  if (!res.ok) {
    return { success: false, error: json?.message || "Failed to send email." };
  }
  return { success: true, messageId: json?.id };
}
