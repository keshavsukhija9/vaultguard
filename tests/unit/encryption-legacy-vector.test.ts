import { describe, expect, it } from "vitest";
import { decryptSecret } from "@/lib/encryption";

/**
 * Ciphertext produced by the former CryptoJS stack (PBKDF2-SHA256, 1000 iters;
 * salt passed to PBKDF2 as UTF-8 of the hex salt string; AES-CBC + PKCS7).
 */
const LEGACY = {
  plain: "legacy-vector-plain",
  password: "legacy-vector-pw",
  encrypted: "sRGoWX0vZdS8Z+hxXSZGLCCQ6sZA/Mf1RLlZ6S6/HXI=",
  iv: "14bac23e04b66e81ad2d77916d5dbe67",
  salt: "b81d5c535a678b50a7c7efa8b35c5211",
} as const;

describe("legacy CryptoJS wire format", () => {
  it("decrypts vectors encrypted with CryptoJS", async () => {
    const out = await decryptSecret(
      LEGACY.encrypted,
      LEGACY.password,
      LEGACY.iv,
      LEGACY.salt,
    );
    expect(out).toBe(LEGACY.plain);
  });
});
