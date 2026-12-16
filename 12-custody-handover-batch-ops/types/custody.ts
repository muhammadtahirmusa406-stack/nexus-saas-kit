export interface CustodyHandoverToken {
  recordId: string;
  reference: string;
  qrPayload: string;
  pinCode: string;
  verifiedAt?: string | null;
}
