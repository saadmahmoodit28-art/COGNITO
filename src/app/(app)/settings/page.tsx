import React from "react";
import { requirePageUser } from "@/lib/auth-helpers";
import { getUserDashboardAndAnalytics } from "@/services/analytics.service";
import { SettingsClient } from "@/components/pages/SettingsClient";

export default async function SettingsPage() {
  const session = await requirePageUser();
  const data = await getUserDashboardAndAnalytics(session.user.id, 30);

  return (
    <SettingsClient
      user={{
        name: session.user.name || "Scholar",
        email: session.user.email || "",
        interfaceLanguage: (data.settings?.interfaceLanguage === "ur" ? "ur" : "en"),
        defaultOutputLang: (data.settings?.defaultOutputLang === "ur" ? "ur" : "en"),
        defaultVoiceSpeed: data.settings?.defaultVoiceSpeed ?? 1.0,
      }}
      storageUsedBytes={data.counts.storageUsedBytes}
      storageQuotaBytes={data.counts.storageQuotaBytes}
      toolUsage={data.charts.toolUsage}
    />
  );
}
