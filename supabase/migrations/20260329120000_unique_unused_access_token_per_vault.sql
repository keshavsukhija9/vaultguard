-- Prevent two cron workers from inserting two pending (unused) tokens for the same vault.
-- Safe to run after deploy: if this fails, check for duplicate (vault_id) rows with used = false and delete extras.
CREATE UNIQUE INDEX IF NOT EXISTS idx_access_tokens_one_unused_per_vault
  ON public.access_tokens (vault_id)
  WHERE used = false;
