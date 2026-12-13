import { NextResponse } from "next/server";
import { getDailyFxRates } from "@/lib/fxRates";

export async function GET() {
  const payload = await getDailyFxRates();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=43200, stale-while-revalidate=86400",
    },
  });
}
