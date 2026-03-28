import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/mock/login/route";

describe("POST /api/mock/login", () => {
  it("400 when body invalid", async () => {
    const res = await POST(
      new Request("http://localhost/api/mock/login", {
        method: "POST",
        body: "not-json",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("400 when email or password missing", async () => {
    const res = await POST(
      new Request("http://localhost/api/mock/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "", password: "" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("200 and sets cookies for valid credentials", async () => {
    const res = await POST(
      new Request("http://localhost/api/mock/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "u@example.com", password: "secret" }),
      }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok?: boolean };
    expect(body.ok).toBe(true);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("vaultguard_mock");
    expect(setCookie).toContain("vaultguard_mock_email");
  });
});
