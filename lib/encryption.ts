/**
 * AES-256-CBC + PBKDF2 (SHA-256, 1000 iterations) via the Web Crypto API.
 * Wire-compatible with the previous CryptoJS implementation (same salt/iv/ciphertext encoding).
 */

const PBKDF2_ITERATIONS = 1000;
const KEY_BITS = 256;
const IV_BYTES = 16;
const SALT_BYTES = 16;

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("Web Crypto (crypto.subtle) is not available in this environment.");
  }
  return subtle;
}

function bytesToHexLower(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 1) {
    s += bytes[i]!.toString(16).padStart(2, "0");
  }
  return s;
}

function hexToBytes(hex: string): Uint8Array {
  const len = hex.length;
  if (len % 2 !== 0) {
    throw new Error("Invalid hex length.");
  }
  const out = new Uint8Array(len / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/** Base64 without spread (safe for larger ciphertexts). */
function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

async function deriveAesKey(password: string, saltHex: string): Promise<CryptoKey> {
  const subtle = getSubtle();
  const enc = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const rawKey = await subtle.deriveBits(
    {
      name: "PBKDF2",
      /** Matches CryptoJS: PBKDF2 salt is UTF-8 bytes of the stored hex string. */
      salt: enc.encode(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    KEY_BITS,
  );
  return subtle.importKey("raw", rawKey, "AES-CBC", false, ["encrypt", "decrypt"]);
}

export async function encryptSecret(
  secret: string,
  password: string,
): Promise<{ encrypted: string; iv: string; salt: string }> {
  const subtle = getSubtle();
  const enc = new TextEncoder();
  const saltRaw = new Uint8Array(SALT_BYTES);
  globalThis.crypto.getRandomValues(saltRaw);
  const salt = bytesToHexLower(saltRaw);

  const ivRaw = new Uint8Array(IV_BYTES);
  globalThis.crypto.getRandomValues(ivRaw);
  const iv = bytesToHexLower(ivRaw);

  const aesKey = await deriveAesKey(password, salt);
  const ivCopy = new Uint8Array(ivRaw);
  const ciphertext = await subtle.encrypt(
    { name: "AES-CBC", iv: ivCopy },
    aesKey,
    enc.encode(secret),
  );
  const encrypted = uint8ToBase64(new Uint8Array(ciphertext));

  return { encrypted, iv, salt };
}

export async function decryptSecret(
  encrypted: string,
  password: string,
  ivHex: string,
  saltHex: string,
): Promise<string> {
  const subtle = getSubtle();
  const aesKey = await deriveAesKey(password, saltHex);
  const ivRaw = hexToBytes(ivHex);
  if (ivRaw.length !== IV_BYTES) {
    throw new Error("Invalid IV.");
  }
  const ct = base64ToUint8(encrypted);
  const plaintext = await subtle.decrypt(
    { name: "AES-CBC", iv: new Uint8Array(ivRaw) },
    aesKey,
    new Uint8Array(ct),
  );
  return new TextDecoder().decode(plaintext);
}
