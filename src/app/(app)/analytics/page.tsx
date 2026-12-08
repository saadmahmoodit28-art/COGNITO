import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { AnalyticsClient } from "@/components/pages/AnalyticsClient";

export default async function AnalyticsPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  return (
    <AnalyticsClient
      counts={data.counts}
      charts={data.charts}
      documents={data.documents}
      activities={data.activities}
    />
  );
}
