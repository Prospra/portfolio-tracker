import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  // Where to send the user after the OAuth round-trip completes.
  // Falls back to /dashboard if not specified.
  const returnTo = searchParams.get("returnTo") ?? "/kite-holdings";

  const loginUrl = new URL(process.env.KITE_LOGIN_URL!);
  loginUrl.searchParams.set("v", process.env.KITE_API_VERSION!);
  loginUrl.searchParams.set("api_key", process.env.KITE_API_KEY!);

  // Kite passes redirect_params back to your callback URL as-is.
  // Encode returnTo inside it so the callback knows where to redirect.
  loginUrl.searchParams.set(
    "redirect_params",
    new URLSearchParams({ returnTo }).toString(),
  );

  return NextResponse.redirect(loginUrl.toString());
}
