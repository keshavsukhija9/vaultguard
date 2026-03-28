import { describe, expect, it } from "vitest";
import { evaluateMockRouteGate } from "@/lib/mock-route-gate";

describe("evaluateMockRouteGate", () => {
  it("allows public routes without session", () => {
    for (const path of ["/", "/landing", "/login", "/signup", "/setup", "/foo"]) {
      expect(evaluateMockRouteGate(path, false).action).toBe("next");
    }
  });

  it("redirects protected routes to login when no session", () => {
    const g = evaluateMockRouteGate("/dashboard", false);
    expect(g).toEqual({
      action: "redirect",
      destination: "/login",
      nextPath: "/dashboard",
    });

    const v = evaluateMockRouteGate(
      "/vault/550e8400-e29b-41d4-a716-446655440000",
      false,
    );
    expect(v).toMatchObject({
      action: "redirect",
      destination: "/login",
      nextPath: "/vault/550e8400-e29b-41d4-a716-446655440000",
    });
  });

  it("redirects auth pages to dashboard when session exists", () => {
    expect(evaluateMockRouteGate("/login", true)).toEqual({
      action: "redirect",
      destination: "/dashboard",
    });
    expect(evaluateMockRouteGate("/signup", true)).toEqual({
      action: "redirect",
      destination: "/dashboard",
    });
  });

  it("allows dashboard and vault when session exists", () => {
    expect(evaluateMockRouteGate("/dashboard", true).action).toBe("next");
    expect(
      evaluateMockRouteGate(
        "/vault/550e8400-e29b-41d4-a716-446655440000",
        true,
      ).action,
    ).toBe("next");
  });
});
