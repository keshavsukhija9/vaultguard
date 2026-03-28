import { NextResponse } from "next/server";

const MOCK_COOKIE = "vaultguard_mock";
const MOCK_EMAIL_COOKIE = "vaultguard_mock_email";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 },
    );
  }

  const res = NextResponse.json({ ok: true });
  const maxAge = 60 * 60 * 24 * 30;
  const base = {
    path: "/",
    maxAge,
    sameSite: "lax" as const,
    httpOnly: true,
  };

  res.cookies.set(MOCK_COOKIE, "1", base);
  res.cookies.set(MOCK_EMAIL_COOKIE, encodeURIComponent(email), base);

  return res;
}
