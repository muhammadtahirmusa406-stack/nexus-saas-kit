export interface PartnerAccount {
  id: string;
  profileId: string;
  businessName: string;
  partnerTrack: "supplier" | "creator" | "service_provider";
  status: "pending" | "approved" | "suspended";
}

export interface PartnerListing {
  id: string;
  partnerId: string;
  skuCode: string;
  title: string;
  category: string;
  price: number;
  isAvailable: boolean;
  imageUrl?: string | null;
}
