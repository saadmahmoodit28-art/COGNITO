import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { SummariesClient } from "@/components/pages/SummariesClient";

export default async function SummariesPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  return (
    <SummariesClient
      documents={data.documents.map((d) => ({
        id: d.id,
        title: d.title,
        wordCount: d.wordCount,
      }))}
      allSummaries={data.summaries}
    />
  );
}
