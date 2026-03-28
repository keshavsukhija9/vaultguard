import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/encryption";

describe("encryptSecret / decryptSecret", () => {
  it("roundtrips ASCII", () => {
    const { encrypted, iv, salt } = encryptSecret("hello", "pw");
    expect(decryptSecret(encrypted, "pw", iv, salt)).toBe("hello");
  });

  it("roundtrips unicode and emoji", () => {
    const secret = "你好 · 🔐 · αβγ";
    const { encrypted, iv, salt } = encryptSecret(secret, "pässwörd");
    expect(decryptSecret(encrypted, "pässwörd", iv, salt)).toBe(secret);
  });

  it("wrong password does not recover plaintext", () => {
    const { encrypted, iv, salt } = encryptSecret("x", "right");
    let out = "";
    try {
      out = decryptSecret(encrypted, "wrong", iv, salt);
    } catch {
      return;
    }
    expect(out).not.toBe("x");
  });

  it("produces different ciphertext for same secret (random salt/iv)", () => {
    const a = encryptSecret("same", "pw");
    const b = encryptSecret("same", "pw");
    expect(a.encrypted).not.toBe(b.encrypted);
    expect(a.salt).not.toBe(b.salt);
  });
});
