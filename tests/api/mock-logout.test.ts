import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/mock/logout/route";
import { NextRequest } from "next/server";

describe("POST /api/mock/logout", () => {
  it("redirects to / and clears cookies by name in response", async () => {
    const req = new NextRequest("http://localhost:3000/api/mock/logout", {
      method: "POST",
    });
    const res = await POST(req);
    expect(res.status).toBeGreaterThanOrEqual(300);
    expect(res.status).toBeLessThan(400);
    const loc = res.headers.get("location");
    expect(loc).toMatch(/\/$/);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("vaultguard_mock");
  });
});
