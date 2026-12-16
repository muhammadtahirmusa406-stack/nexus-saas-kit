export function formatCurrency(
  amount: number | string | null | undefined,
  options?: { symbol?: string; locale?: string; compact?: boolean }
): string {
  const numeric = typeof amount === "string" ? Number(amount.replace(/[^0-9.-]/g, "")) : Number(amount ?? 0);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const symbol = options?.symbol ?? "₦";
  const locale = options?.locale ?? "en-NG";

  if (options?.compact && Math.abs(safe) >= 1_000_000) {
    return `${symbol}${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (options?.compact && Math.abs(safe) >= 1_000) {
    return `${symbol}${(safe / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return `${symbol}${Math.round(safe).toLocaleString(locale)}`;
}

export function normalizePhoneE164(raw: string | null | undefined, countryCode = "234"): string {
  if (!raw) return "";
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith(countryCode) && digits.length === countryCode.length + 10) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+${countryCode}${digits.slice(1)}`;
  if (digits.length === 10) return `+${countryCode}${digits}`;
  return raw.trim();
}

export function generateHumanCode(prefix: string, digits = 4): string {
  const clean = prefix.replace(/[^A-Za-z0-9]/g, "").toUpperCase() || "REF";
  const min = Math.pow(10, Math.max(2, digits - 1));
  const max = Math.pow(10, Math.max(2, digits)) - 1;
  return `${clean}-${Math.floor(min + Math.random() * (max - min + 1))}`;
}
