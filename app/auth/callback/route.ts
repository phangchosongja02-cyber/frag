import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Google redirects here after the user approves sign-in, with a one-time
// `code` in the query string. We exchange it for a real Supabase session,
// which is written to cookies — the browser never sees the code or tokens.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/account";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Something went wrong (denied consent, expired code, etc).
  return NextResponse.redirect(`${origin}/account?error=auth_failed`);
}
