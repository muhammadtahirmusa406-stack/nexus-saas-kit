export interface PublicTrackingRecord {
  reference: string;
  status: string;
  totalAmount: number;
  amountPaid: number;
  milestones: { label: string; completed: boolean; timestamp?: string }[];
}
