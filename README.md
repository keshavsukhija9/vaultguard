# VaultGuard

Time-locked secret sharing: **AES-256 in the browser via the Web Crypto API** (wire-compatible with earlier CryptoJS vaults), optional **Supabase** for auth and data, **Resend** for release emails, and **Supabase Edge Functions** (or Vercel) to process expired vaults.

## Run without Supabase (finish this first)

You can develop the full UI and encryption flow before wiring a database.

1. Copy `.env.example` to `.env.local`.
2. Set **`NEXT_PUBLIC_MOCK_MODE=true`** (leave Supabase vars empty or commented).
3. `npm run dev` → open `/login` and sign in with **any email and password** (stored in a cookie only).
4. Vaults are kept in **`localStorage`** in this browser (not synced, not secure for real secrets).

When you are ready to integrate Supabase:

1. Set **`NEXT_PUBLIC_MOCK_MODE=false`** or remove it.
2. Fill **`NEXT_PUBLIC_SUPABASE_URL`** and **`NEXT_PUBLIC_SUPABASE_ANON_KEY`** (and server keys below).
3. Run **`supabase/schema.sql`** in the Supabase SQL editor.
4. The app switches to real auth, **`/api/vaults`**, and Postgres.

If you open `/dashboard` without mock mode and without Supabase env vars, you are redirected to **`/setup`**.

## Stack

- Next.js 14 (App Router)
- Supabase Auth + PostgreSQL (RLS) when not in mock mode
- Resend for transactional email
- Optional host config: `vercel.json` (API timeout + security headers) when you deploy

## Setup (with Supabase)

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Environment** — copy `.env.example` to `.env.local` and set:

   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose to the client)
   - `NEXT_PUBLIC_APP_URL` (production URL, used in release links)
   - `RESEND_API_KEY`, optional `RESEND_FROM`
   - `CRON_SECRET` (for `POST /api/trigger-release`)

3. **Database** — in the Supabase **SQL Editor**, run **`supabase/schema.sql`** end-to-end (new projects). It creates tables, RLS, the `profiles` trigger, indexes, and the **partial unique index** on `access_tokens (vault_id) WHERE used = false` so concurrent release jobs cannot double-insert tokens.  
   If you upgraded from an older schema **without** that index, run **`supabase/migrations/20260329120000_unique_unused_access_token_per_vault.sql`** once.  
   More detail: **`supabase/README.md`**.

4. **Supabase Auth** — **Authentication → URL configuration**: set **Site URL** to your app (e.g. `http://localhost:3000`) and add **Redirect URLs** including:
   - `http://localhost:3000/auth/callback`
   - `http://127.0.0.1:3000/auth/callback`
   - `https://<your-domain>/auth/callback`

5. **Edge function (recommended for cron)** — deploy `supabase/functions/check-expired-vaults` and configure secrets:

   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`, `RESEND_API_KEY`, optional `RESEND_FROM`

   Schedule it in **Edge Functions → Schedules** (e.g. `*/5 * * * *` for demos).

## Scripts

```bash
npm run dev       # local dev
npm run build     # production build (set env vars as needed)
npm run start     # run production server
npm run lint
npm run test      # Vitest (unit / contract)
npm run test:e2e  # Playwright (install Chromium once: npm run test:e2e:install)
```

**Optional Supabase smoke (local):** with mock mode off in `.env.local` and a real test user, run:

`E2E_SUPABASE=1 E2E_SUPABASE_EMAIL=... E2E_SUPABASE_PASSWORD=... npm run test:e2e -- e2e/supabase-live.spec.ts`

See **`SECURITY.md`** for threat model, non-goals, and operational notes.

## API

| Method | Path | Purpose |
|--------|------|---------|
| `GET` / `POST` | `/api/vaults` | List vaults / create vault (session cookie); **503 in mock mode** |
| `GET` / `PUT` / `DELETE` | `/api/vaults/[id]` | Read, update metadata, delete |
| `POST` | `/api/mock/login` | Mock session cookie (when `NEXT_PUBLIC_MOCK_MODE`) |
| `POST` | `/api/mock/logout` | Clear mock session |
| `GET` | `/api/verify-access?token=` | One-time link verification (service role) |
| `POST` | `/api/trigger-release` | Process expired vaults; header `x-cron-secret: CRON_SECRET` |

With Supabase enabled, creating a vault from the UI encrypts on the client, then **POST `/api/vaults`** stores ciphertext and writes an audit row.

## Demo flow (Supabase + Resend)

1. Sign up / sign in → **Dashboard**.
2. **New vault** — short “minutes until deadline” (e.g. 2), your email as trusted contact for testing.
3. After the deadline, either wait for the Edge schedule or call:

   ```bash
   curl -X POST https://<your-app>/api/trigger-release \
     -H "x-cron-secret: YOUR_CRON_SECRET"
   ```

4. Open the email link → **`/access/[token]`** → enter the encryption passphrase to decrypt. After the link is used, the vault moves from **`expired`** to **`released`** in the database and an audit row is written.

## Security notes

- Plaintext and encryption passwords stay in the browser; the API only sees ciphertext, IV, and salt. **Web Crypto** is used for AES-CBC and PBKDF2; older ciphertext remains decryptable.
- Do not put `SUPABASE_SERVICE_ROLE_KEY` in client code; it is used in `verify-access`, `trigger-release`, and the Edge function.
- `access_tokens` has no public SELECT policy; verification goes through the API with the service role.
- Mock mode is for **local development only**; do not ship `NEXT_PUBLIC_MOCK_MODE=true` to production.

Fuller discussion: **`SECURITY.md`**.

## License

Private / your choice.
