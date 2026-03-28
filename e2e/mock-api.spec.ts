import { expect, test } from "@playwright/test";

test("GET /api/vaults returns 503 when mock mode is on", async ({
  request,
}) => {
  const res = await request.get("/api/vaults");
  expect(res.status()).toBe(503);
});
