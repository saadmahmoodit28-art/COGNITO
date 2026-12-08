import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { HistoryClient } from "@/components/pages/HistoryClient";

export default async function HistoryPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 14);

  return (
    <HistoryClient
      activities={data.activities}
      dailySeries={data.charts.dailySeries}
    />
  );
}
