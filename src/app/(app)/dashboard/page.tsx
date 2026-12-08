import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { DashboardClient } from "@/components/pages/DashboardClient";

export default async function DashboardPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  return (
    <DashboardClient
      userName={session.user.name || "Scholar"}
      hasDemoData={data.hasDemoData}
      counts={data.counts}
      documents={data.documents}
      dailySeries={data.charts.dailySeries}
    />
  );
}
