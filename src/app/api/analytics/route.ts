import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";

export async function GET(req: Request) {
  const { userId, response } = await requireApiUser();
  if (response || !userId) return response!;

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period");
  const days = period === "all" ? 90 : period === "30d" ? 30 : 7;

  const data = await getUserDashboardAndAnalytics(userId, days);
  return NextResponse.json(data);
}
