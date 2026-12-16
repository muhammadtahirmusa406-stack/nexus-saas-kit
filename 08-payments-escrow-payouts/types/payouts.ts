export interface SettlementAccount {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  recipientCode?: string;
}

export interface EscrowPayoutItem {
  id: string;
  reference: string;
  recipientId: string;
  amount: number;
  schedule: "instant" | "daily_batch";
  status: "held_in_escrow" | "queued" | "paid" | "failed";
}
