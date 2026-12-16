export interface QuoteLineItem {
  id: string;
  label: string;
  amount: number;
}

export interface QuoteNegotiationThread {
  id: string;
  reference: string;
  customerName: string;
  customerContact: string;
  status: "submitted" | "quoted" | "countered" | "accepted" | "declined";
  baseAmount: number;
  addOns: QuoteLineItem[];
}
