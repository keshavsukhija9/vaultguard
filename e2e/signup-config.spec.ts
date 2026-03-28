import { expect, test } from "@playwright/test";

test("signup shows mock notice when API reports mock mode", async ({
  page,
  request,
}) => {
  const probe = await request.get("/api/vaults");
  test.skip(probe.status() !== 503, "Requires mock mode (503 from /api/vaults)");

  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: /mock mode/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /go to sign in/i })).toBeVisible();
});
