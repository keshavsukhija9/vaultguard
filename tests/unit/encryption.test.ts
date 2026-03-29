import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/encryption";

describe("encryptSecret / decryptSecret", () => {
  it("roundtrips ASCII", async () => {
    const { encrypted, iv, salt } = await encryptSecret("hello", "pw");
    expect(await decryptSecret(encrypted, "pw", iv, salt)).toBe("hello");
  });

  it("roundtrips unicode and emoji", async () => {
    const secret = "你好 · 🔐 · αβγ";
    const { encrypted, iv, salt } = await encryptSecret(secret, "pässwörd");
    expect(await decryptSecret(encrypted, "pässwörd", iv, salt)).toBe(secret);
  });

  it("wrong password fails decryption", async () => {
    const { encrypted, iv, salt } = await encryptSecret("x", "right");
    await expect(decryptSecret(encrypted, "wrong", iv, salt)).rejects.toThrow();
  });

  it("produces different ciphertext for same secret (random salt/iv)", async () => {
    const a = await encryptSecret("same", "pw");
    const b = await encryptSecret("same", "pw");
    expect(a.encrypted).not.toBe(b.encrypted);
    expect(a.salt).not.toBe(b.salt);
  });
});
