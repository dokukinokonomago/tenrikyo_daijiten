import { NextResponse } from "next/server";
import { getAvailableDays, getAvailableMonths } from "@/lib/date-navigation";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year");
  const month = searchParams.get("month");

  if (!year) {
    return NextResponse.json({ months: [], days: [] });
  }

  if (month) {
    return NextResponse.json({
      months: [],
      days: getAvailableDays(year, month)
    });
  }

  return NextResponse.json({
    months: getAvailableMonths(year),
    days: []
  });
}
