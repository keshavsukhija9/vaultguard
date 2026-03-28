import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/encryption";

describe("encryption stress", () => {
  it("roundtrips many random payloads", () => {
    const pw = "stress-password-🔑";
    for (let i = 0; i < 40; i += 1) {
      const secret = `msg-${i}-${Math.random().toString(36).slice(2)}-你好`;
      const { encrypted, iv, salt } = encryptSecret(secret, pw);
      expect(decryptSecret(encrypted, pw, iv, salt)).toBe(secret);
    }
  });
});
