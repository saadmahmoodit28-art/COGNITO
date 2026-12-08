import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { LibraryClient } from "@/components/pages/LibraryClient";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; upload?: string }>;
}) {
  const session = await requirePageUser();
  const params = await searchParams;
  const data = await getUserDashboardAndAnalytics(session.user.id, 7);

  return (
    <LibraryClient
      initialDocuments={data.documents}
      docsByType={data.charts.docsByType}
      uploadsPerDay={data.charts.dailySeries.map((d) => ({
        label: d.label,
        uploads: d.uploads,
      }))}
      initialQuery={params.q || ""}
      openUploadByDefault={params.upload === "1"}
    />
  );
}
