import { describe, expect, it } from "vitest";
import { credentialsMatch, deriveSessionPassword, sanitizedServerError } from "./student-session.server";

describe("student session security", () => {
  it("derives a valid 64-character session key even from a short configured secret", () => {
    expect(deriveSessionPassword("short-test-secret")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("derives deterministic keys without using the configured secret directly", () => {
    const secret = "test-only-session-secret";
    expect(deriveSessionPassword(secret)).toBe(deriveSessionPassword(secret));
    expect(deriveSessionPassword(secret)).not.toBe(secret);
    expect(deriveSessionPassword(`${secret}-other`)).not.toBe(deriveSessionPassword(secret));
  });

  it("compares credentials without a length-dependent timing comparison", () => {
    expect(credentialsMatch("same-login", "same-login")).toBe(true);
    expect(credentialsMatch("wrong-login", "same-login")).toBe(false);
  });

  it("redacts configured values while retaining an actionable server error", () => {
    const message = sanitizedServerError(new Error("Session failed for private-login and private-password"), ["private-login", "private-password"]);
    expect(message).toBe("Error: Session failed for [redacted] and [redacted]");
  });
});
