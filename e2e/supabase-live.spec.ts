import { expect, test } from "@playwright/test";

/**
 * Optional smoke test against a real Supabase project (not run in default CI).
 *
 * Prerequisites:
 * 1. `.env.local` with real Supabase URL/keys and `NEXT_PUBLIC_MOCK_MODE=false` (or unset).
 * 2. `E2E_SUPABASE=1 npx playwright test e2e/supabase-live.spec.ts`
 * 3. `E2E_SUPABASE_EMAIL` / `E2E_SUPABASE_PASSWORD` for a user that exists in that project.
 */
const email = process.env.E2E_SUPABASE_EMAIL ?? "";
const password = process.env.E2E_SUPABASE_PASSWORD ?? "";
const enabled = process.env.E2E_SUPABASE === "1" && email && password;

test.describe("Supabase live smoke (optional)", () => {
  test.skip(
    !enabled,
    "Set E2E_SUPABASE=1, E2E_SUPABASE_EMAIL, E2E_SUPABASE_PASSWORD, and run with .env.local pointing at Supabase (mock mode off).",
  );

  test("sign in with Supabase and reach dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
    await expect(
      page.getByRole("heading", { name: /^vaults$/i }),
    ).toBeVisible({ timeout: 15_000 });
  });
});
