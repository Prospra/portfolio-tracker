import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function DELETE(_request: NextRequest) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("kite_access_token")?.value;

  if (accessToken) {
    // Invalidate on Kite's side
    await fetch(
      `${process.env.KITE_BASE_URL}/session/token?api_key=${process.env.KITE_API_KEY}&access_token=${accessToken}`,
      {
        method: "DELETE",
        headers: { "X-Kite-Version": process.env.KITE_API_VERSION! },
      },
    );

    cookieStore.delete("kite_access_token");
  }

  return NextResponse.json({ success: true });
}
