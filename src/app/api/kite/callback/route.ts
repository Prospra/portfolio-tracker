// app/api/kite/callback/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { generateChecksum } from "@/lib/kite/kite";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const requestToken = searchParams.get("request_token");
  const status = searchParams.get("status");

  // Kite passes redirect_params back as individual query params
  const returnTo = searchParams.get("returnTo") ?? "/kite-holdings";

  if (status !== "success" || !requestToken) {
    // Send the user back to where they came from with an error flag
    const errorUrl = new URL(returnTo, request.url);
    errorUrl.searchParams.set("kite", "error");
    return NextResponse.redirect(errorUrl.toString());
  }

  const checksum = generateChecksum(requestToken);

  const tokenResponse = await fetch(
    `${process.env.KITE_BASE_URL}/session/token`,
    {
      method: "POST",
      headers: {
        "X-Kite-Version": process.env.KITE_API_VERSION!,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        api_key: process.env.KITE_API_KEY!,
        request_token: requestToken,
        checksum,
      }),
    },
  );

  if (!tokenResponse.ok) {
    const errorUrl = new URL(returnTo, request.url);
    errorUrl.searchParams.set("kite", "error");
    return NextResponse.redirect(errorUrl.toString());
  }

  const { data } = await tokenResponse.json();

  const tomorrow6AM = new Date();
  tomorrow6AM.setDate(tomorrow6AM.getDate() + 1);
  tomorrow6AM.setHours(6, 0, 0, 0);

  const cookieStore = await cookies();
  cookieStore.set("kite_access_token", data.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: tomorrow6AM,
    path: "/",
  });

  // Redirect back to the originating page with a success flag
  const successUrl = new URL(returnTo, request.url);
  successUrl.searchParams.set("kite", "success");
  return NextResponse.redirect(successUrl.toString());
}
