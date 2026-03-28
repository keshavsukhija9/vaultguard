import { NextRequest, NextResponse } from "next/server";

const MOCK_COOKIE = "vaultguard_mock";
const MOCK_EMAIL_COOKIE = "vaultguard_mock_email";

/** Form POST from AppShell — redirect home after clearing mock session cookies. */
export async function POST(request: NextRequest) {
  const url = new URL("/", request.nextUrl.origin);
  const res = NextResponse.redirect(url);
  res.cookies.delete(MOCK_COOKIE);
  res.cookies.delete(MOCK_EMAIL_COOKIE);
  return res;
}
