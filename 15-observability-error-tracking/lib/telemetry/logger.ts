const PII_KEYS = ["password", "token", "secret", "pin", "bvn", "authorization", "cookie", "card"];

export function scrubPii(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(scrubPii);
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (PII_KEYS.some((p) => k.toLowerCase().includes(p))) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = scrubPii(v);
      }
    }
    return out;
  }
  return input;
}

export type LogLevel = "info" | "warn" | "error";

export function logEvent(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>,
  correlationId?: string
) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    correlationId: correlationId ?? crypto.randomUUID(),
    message,
    ...(meta ? { meta: scrubPii(meta) } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export async function reportException(err: unknown, context?: Record<string, unknown>) {
  const errorObj = err instanceof Error ? { name: err.name, message: err.message, stack: err.stack } : { raw: err };
  logEvent("error", "Unhandled exception captured", { error: errorObj, context });
  // Hook external Sentry/LogRocket DSN forwarder here if process.env.SENTRY_DSN is set
}
