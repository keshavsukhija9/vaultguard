import { expect, test } from "@playwright/test";

test.describe("mock auth + vault (requires NEXT_PUBLIC_MOCK_MODE)", () => {
  test("login, create vault, see card", async ({ page }) => {
    const probe = await page.request.get("/api/vaults");
    test.skip(
      probe.status() !== 503,
      "Dev server must run with mock mode (GET /api/vaults should be 503).",
    );

    await page.goto("/login");
    await page.getByLabel(/email/i).fill("e2e@example.com");
    await page.getByLabel(/^password$/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByRole("button", { name: /new vault/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel(/^title$/i).fill("E2E vault");
    await page.getByLabel(/^secret$/i).fill("secret content");
    await page.getByLabel(/^encryption password$/i).fill("enc-pass");
    await page.getByLabel(/trusted contact email/i).fill("trust@example.com");
    await page.getByRole("button", { name: /^create vault$/i }).click();

    await expect(page.getByText("E2E vault")).toBeVisible({ timeout: 15_000 });
  });
});
