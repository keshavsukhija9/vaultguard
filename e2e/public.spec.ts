import { expect, test } from "@playwright/test";

test.describe("public pages", () => {
  test("landing marketing renders", async ({ page }) => {
    await page.goto("/landing");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /Encrypted vaults/i,
    );
  });

  test("unknown route shows not-found UI", async ({ page }) => {
    const res = await page.goto("/this-route-should-not-exist-xyz");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /not found/i })).toBeVisible();
  });
});
