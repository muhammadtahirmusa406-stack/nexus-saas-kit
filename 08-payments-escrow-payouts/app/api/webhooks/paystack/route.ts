import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Missing secret" }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");

  if (!signature || signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody);
  const eventType = String(payload?.event || "");
  const reference = String(payload?.data?.reference || "");

  if (!reference) {
    return NextResponse.json({ received: true });
  }

  // Use service role client for idempotent webhook processing
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Idempotency guard: ignore duplicate event deliveries
  const eventKey = `paystack:${eventType}:${reference}`;
  const { error: dupErr } = await admin
    .from("webhook_events")
    .insert({ event_key: eventKey, provider: "paystack", payload });

  if (dupErr) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  if (eventType === "charge.success") {
    // Update your contract / order ledger here using `reference`
    await admin
      .from("billing_contracts")
      .update({ amount_paid: Number(payload.data.amount || 0) / 100 })
      .eq("reference", reference);
  }

  return NextResponse.json({ received: true });
}
