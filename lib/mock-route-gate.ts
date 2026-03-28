/**
 * Mock-auth routing rules (cookie `vaultguard_mock=1`). Used by middleware and unit tests.
 */
export type MockRouteGateResult =
  | { action: "next" }
  | {
      action: "redirect";
      destination: "/login" | "/dashboard";
      /** For /login redirect: value for `next` search param */
      nextPath?: string;
    };

export function evaluateMockRouteGate(
  pathname: string,
  hasMockSession: boolean,
): MockRouteGateResult {
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/vault");
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (isProtected && !hasMockSession) {
    return {
      action: "redirect",
      destination: "/login",
      nextPath: pathname,
    };
  }

  if (isAuthPage && hasMockSession) {
    return { action: "redirect", destination: "/dashboard" };
  }

  return { action: "next" };
}
