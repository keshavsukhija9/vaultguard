# VaultGuard

Time-locked secret sharing: **AES-256 (CryptoJS) in the browser**, optional **Supabase** for auth and data, **Resend** for release emails, and **Supabase Edge Functions** (or Vercel) to process expired vaults.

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

- Next.js 14 (App Router) on Vercel
- Supabase Auth + PostgreSQL (RLS) when not in mock mode
- Resend for transactional email
- `vercel.json`: 60s API timeout + security headers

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

3. **Database** — in the Supabase SQL editor, run `supabase/schema.sql` (extensions, tables, RLS, profile trigger, indexes).

4. **Supabase Auth** — in the dashboard, add redirect URL:  
   `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback` for local dev).

5. **Edge function (recommended for cron)** — deploy `supabase/functions/check-expired-vaults` and configure secrets:

   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `APP_URL`, `RESEND_API_KEY`, optional `RESEND_FROM`

   Schedule it in **Edge Functions → Schedules** (e.g. `*/5 * * * *` for demos).

## Scripts

```bash
npm run dev    # local dev
npm run build  # production build (set env vars as needed)
npm run start  # run production server
npm run lint
```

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

4. Open the email link → **`/access/[token]`** → enter the encryption passphrase to decrypt.

## Security notes

- Plaintext and encryption passwords stay in the browser; the API only sees ciphertext, IV, and salt.
- Do not put `SUPABASE_SERVICE_ROLE_KEY` in client code; it is used in `verify-access`, `trigger-release`, and the Edge function.
- `access_tokens` has no public SELECT policy; verification goes through the API with the service role.
- Mock mode is for **local development only**; do not ship `NEXT_PUBLIC_MOCK_MODE=true` to production.

## License

Private / your choice.
