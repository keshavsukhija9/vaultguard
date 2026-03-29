# Security model

VaultGuard is a **demo-oriented** time-locked secret-sharing app. This document states what the design **does and does not** protect against so reviewers can assess risk honestly.

## Trust boundaries

| Location | What exists |
|----------|-------------|
| **Browser** | Passphrase, plaintext secret, decrypt. Uses **Web Crypto** (AES-256-CBC, PBKDF2-HMAC-SHA-256, 1000 iterations). |
| **App server / Supabase** | Ciphertext, IV, salt, metadata (title, deadlines, emails). **No** possession of the user’s encryption passphrase under normal use. |
| **Service role** (server) | Bypasses RLS to verify one-time access tokens and run release jobs. Must stay **server-only**. |

## What this design intends to protect

- **Operator / database compromise (ciphertext at rest):** An attacker with a copy of Postgres rows but **not** the user’s encryption passphrase should not be able to recover the secret from `encrypted_secret` + `iv` + `salt` with practical effort (subject to passphrase strength).
- **Minimal metadata in email:** Release emails use expiring links; the **encryption passphrase is not** sent by email (only the trusted contact flow you configure).
- **Auth isolation (Supabase):** Row Level Security policies scope vaults to the owning `user_id`.

## Non-goals and known limitations

- **Not a regulated HSM or enterprise DLP product.** There is no independent key ceremony, no hardware root of trust, and no formal certification.
- **PBKDF2 with 1000 iterations** is **low by modern password-hardening standards** (OWASP suggests much higher work factors). It is kept for **wire compatibility** with ciphertext already stored using this parameter set. New deployments should plan a **v3** format with higher iteration counts or Argon2 before claiming “strong” passphrases against offline attack.
- **Server sees metadata** (titles, deadlines, contact emails). Traffic analysis and correlation are **not** hidden.
- **Supabase Auth** stores account credentials under Supabase’s threat model. Compromise of Supabase Auth sessions could allow **deletes / listing vault metadata**; it does **not** directly reveal ciphertext without DB access, but pairing session + DB access is a realistic attacker path for a hosted SaaS.
- **Mock mode** stores demo data in cookies / `localStorage` and must **never** be enabled in production for real secrets.
- **Client-side crypto** cannot protect against a **fully malicious browser extension** or malware on the user’s device reading memory or the DOM.

## Operational checklist

1. Never expose `SUPABASE_SERVICE_ROLE_KEY` or `CRON_SECRET` to clients or public repos.
2. Run `supabase/schema.sql` (and migrations) so RLS and indexes match the app; review policies after changes.
3. Use HTTPS everywhere; set Supabase Auth redirect URLs explicitly (no wildcard production callbacks).
4. For production releases, set `NEXT_PUBLIC_MOCK_MODE` off and validate Resend/Edge/cron secrets rotation.

## Reporting

If you believe you found a vulnerability in this repository, open a **private** channel with the maintainer (do not file public issues with exploit details until coordinated disclosure is agreed).
