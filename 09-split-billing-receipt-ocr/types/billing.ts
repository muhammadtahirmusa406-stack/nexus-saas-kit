export interface SplitPaymentPlan {
  planCode: "DEPOSIT_SPLIT" | "FULL_UPFRONT";
  upfrontPercent: number;
  balancePercent: number;
  totalAmount: number;
  amountPaid: number;
}
