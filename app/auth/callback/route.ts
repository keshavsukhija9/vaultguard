import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

const OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const;

function isEmailOtpType(v: string): v is EmailOtpType {
  return (OTP_TYPES as readonly string[]).includes(v);
}

function safeNext(path: string | null): string {
  const p = path?.trim() || "/dashboard";
  if (!p.startsWith("/") || p.startsWith("//")) {
    return "/dashboard";
  }
  return p;
}

/**
 * Email confirmation / OAuth callback.
 * - PKCE: ?code=... (session cookies must be set on the redirect Response)
 * - Email link: ?token_hash=...&type=signup|email|...
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = url.origin;
  const next = safeNext(url.searchParams.get("next"));

  const authError = url.searchParams.get("error");
  const authErrDesc = url.searchParams.get("error_description");
  if (authError) {
    return NextResponse.redirect(
      `${origin}/login?error=auth&details=${encodeURIComponent(authErrDesc ?? authError)}`,
    );
  }

  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseAnonKey();
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.redirect(`${origin}/login?error=config`);
  }

  const code = url.searchParams.get("code");
  const token_hash = url.searchParams.get("token_hash");
  const typeRaw = url.searchParams.get("type");

  function clientCookies(response: NextResponse) {
    return createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });
  }

  if (code) {
    const response = NextResponse.redirect(`${origin}${next}`);
    const supabase = clientCookies(response);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=auth&message=${encodeURIComponent(error.message)}`,
      );
    }
    return response;
  }

  if (token_hash && typeRaw && isEmailOtpType(typeRaw)) {
    const response = NextResponse.redirect(`${origin}${next}`);
    const supabase = clientCookies(response);
    const { error } = await supabase.auth.verifyOtp({
      type: typeRaw,
      token_hash,
    });
    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=auth&message=${encodeURIComponent(error.message)}`,
      );
    }
    return response;
  }

  return NextResponse.redirect(
    `${origin}/login?error=auth&message=${encodeURIComponent("Invalid or expired confirmation link.")}`,
  );
}
