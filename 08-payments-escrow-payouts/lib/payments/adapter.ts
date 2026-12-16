export type PaymentProviderName = "paystack" | "flutterwave" | "stripe";

export interface InitializeCheckoutInput {
  reference: string;
  email: string;
  amountMajor: number;
  currency?: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface InitializeCheckoutResult {
  authorizationUrl: string;
  providerReference: string;
}

export interface PaymentGatewayAdapter {
  provider: PaymentProviderName;
  initializeCheckout(input: InitializeCheckoutInput): Promise<InitializeCheckoutResult>;
  verifyTransaction(reference: string): Promise<{ paid: boolean; amountMajor: number; raw: unknown }>;
}

export class PaystackGatewayAdapter implements PaymentGatewayAdapter {
  provider: PaymentProviderName = "paystack";

  async initializeCheckout(input: InitializeCheckoutInput): Promise<InitializeCheckoutResult> {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not configured.");

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reference: input.reference,
        email: input.email,
        amount: Math.round(input.amountMajor * 100),
        currency: input.currency ?? "NGN",
        callback_url: input.callbackUrl,
        metadata: input.metadata ?? {},
      }),
    });

    const json = await res.json();
    if (!res.ok || !json?.status) {
      throw new Error(json?.message || "Paystack checkout initialization failed.");
    }

    return {
      authorizationUrl: json.data.authorization_url,
      providerReference: json.data.reference,
    };
  }

  async verifyTransaction(reference: string) {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not configured.");

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
    });
    const json = await res.json();
    const paid = Boolean(res.ok && json?.status && json?.data?.status === "success");
    return {
      paid,
      amountMajor: paid ? Number(json.data.amount || 0) / 100 : 0,
      raw: json,
    };
  }
}

export function getPaymentAdapter(provider: PaymentProviderName = "paystack"): PaymentGatewayAdapter {
  switch (provider) {
    case "paystack":
      return new PaystackGatewayAdapter();
    default:
      throw new Error(`Payment adapter "${provider}" is registered for extension.`);
  }
}
