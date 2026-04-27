// app/api/kite/holdings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthHeader } from "@/lib/kite/kite";

export type KiteHolding = {
  tradingsymbol: string;
  exchange: string;
  instrument_token: number;
  isin: string;
  product: string;
  quantity: number;
  t1_quantity: number;
  realised_quantity: number;
  average_price: number;
  last_price: number;
  close_price: number;
  pnl: number;
  day_change: number;
  day_change_percentage: number;
  collateral_quantity: number;
  collateral_type: string;
  discrepancy: boolean;
};

export async function GET(_request: NextRequest) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("kite_access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      { error: "Not authenticated. Please login via /api/kite/login" },
      { status: 401 },
    );
  }

  const holdingsResponse = await fetch(
    `${process.env.KITE_BASE_URL}/portfolio/holdings`,
    {
      headers: getAuthHeader(accessToken),
      // Disable Next.js caching — holdings data changes throughout the trading day
      cache: "no-store",
    },
  );

  if (!holdingsResponse.ok) {
    const error = await holdingsResponse.json();

    // 403 typically means access_token has been invalidated
    if (holdingsResponse.status === 403) {
      return NextResponse.json(
        { error: "Session expired. Please login again." },
        { status: 401 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch holdings", detail: error },
      { status: holdingsResponse.status },
    );
  }

  const { data: holdings }: { data: KiteHolding[] } =
    await holdingsResponse.json();

  // Optionally enrich the response with computed values
  const enriched = holdings.map((h) => ({
    ...h,
    current_value: h.last_price * h.quantity,
    invested_value: h.average_price * h.quantity,
    total_pnl_percentage:
      ((h.last_price - h.average_price) / h.average_price) * 100,
  }));

  return NextResponse.json({ data: enriched, total: enriched.length });
}
