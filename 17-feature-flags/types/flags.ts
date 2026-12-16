export interface FeatureFlagRule {
  key: string;
  enabled: boolean;
  rolloutPercent: number; // 0 to 100
  allowedUserIds?: string[];
  description?: string;
}
