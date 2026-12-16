import type { FeatureFlagRule } from "../../types/flags";

function hashPercent(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % 100;
}

export function evaluateFlag(
  rule: FeatureFlagRule | undefined,
  userId?: string | null
): boolean {
  if (!rule || !rule.enabled) return false;
  if (userId && rule.allowedUserIds?.includes(userId)) return true;
  if (rule.rolloutPercent >= 100) return true;
  if (rule.rolloutPercent <= 0) return false;
  const bucket = hashPercent(`${rule.key}:${userId || "anonymous"}`);
  return bucket < rule.rolloutPercent;
}
