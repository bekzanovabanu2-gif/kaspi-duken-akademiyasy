import { createHash, timingSafeEqual } from "node:crypto";

// TanStack sessions require at least 32 characters. Deriving a fixed-length key
// keeps the configured secret private and works regardless of its original length.
export function deriveSessionPassword(secret: string) {
  return createHash("sha256").update(secret, "utf8").digest("hex");
}

export function credentialsMatch(input: string, expected: string) {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

export function sanitizedServerError(error: unknown, sensitiveValues: (string | undefined)[]) {
  const actionable = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown server error";
  const redacted = sensitiveValues.reduce<string>(
    (message, value) => value ? message.split(value).join("[redacted]") : message,
    actionable,
  );
  return redacted.slice(0, 500);
}
