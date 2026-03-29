# Supabase — database & local config

## Hosted project (production / staging)

1. Create a project in [Supabase Dashboard](https://supabase.com/dashboard).
2. **SQL** → run the full script in order:
   - **`schema.sql`** — tables, RLS, indexes, profile trigger, and the partial unique index on `access_tokens` (one unused token per vault for safe concurrent cron).
3. If you already applied an **older** `schema.sql` without the access-token index, run the migration file:
   - **`migrations/20260329120000_unique_unused_access_token_per_vault.sql`**
4. **Authentication** → **URL configuration**:
   - **Site URL**: your app origin (e.g. `http://localhost:3000` for dev).
   - **Redirect URLs**: include `http://localhost:3000/auth/callback`, `https://<your-domain>/auth/callback`, and the same for `127.0.0.1` if you use it.

## Environment variables (see repo root `.env.example`)

| Variable | Role |
|----------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only: `verify-access`, `trigger-release`, Edge function |

Never expose the service role key to the client.

## Vault status lifecycle (Postgres)

| Status | Meaning |
|--------|---------|
| `active` | Before deadline; owner can decrypt. |
| `expired` | Deadline passed; release email sent; trusted contact gets a one-time link. |
| `released` | Trusted contact successfully opened the link (`GET /api/verify-access` claimed the token). |

## Local CLI (optional)

```bash
npm run supabase:link
# or: npx supabase@latest link --project-ref <your-project-ref>
```

`config.toml` is tuned for local dev redirects; mirror the same callback URLs in the hosted project when not using CLI.
