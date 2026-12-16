export interface MediaDeckItem {
  id: string;
  title: string;
  category: string;
  subtitle?: string;
  imageUrl: string | null;
  badgeText?: string;
}
