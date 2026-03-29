import { expect, test } from "@playwright/test";

test.describe("mock vault — clear trusted contact", () => {
  test("save settings with empty trusted email then dashboard shows em dash", async ({
    page,
    request,
  }) => {
    const probe = await request.get("/api/vaults");
    test.skip(
      probe.status() !== 503,
      "Requires mock mode (GET /api/vaults should be 503).",
    );

    await page.goto("/login");
    await page.getByLabel(/email/i).fill("clear-trusted-e2e@example.com");
    await page.getByLabel(/^password$/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByRole("button", { name: /new vault/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel(/^title$/i).fill("Trusted clear E2E");
    await page.getByLabel(/^secret$/i).fill("secret");
    await page.getByLabel(/^encryption password$/i).fill("enc-pass");
    await page.getByLabel(/trusted contact email/i).fill("before@example.com");
    await page.getByRole("button", { name: /^create vault$/i }).click();

    await expect(page.getByText("Trusted clear E2E")).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("link", { name: /Trusted clear E2E/i }).click();
    await expect(page).toHaveURL(/\/vault\//);

    await page.locator("#edit-trusted").fill("");
    await page.getByRole("button", { name: /save changes/i }).click();
    await expect(page.getByText("Saved.")).toBeVisible({ timeout: 10_000 });

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard/);

    const card = page.locator("a", { hasText: "Trusted clear E2E" });
    await expect(card.getByText(/Trusted contact:\s*—/)).toBeVisible();
  });
});
