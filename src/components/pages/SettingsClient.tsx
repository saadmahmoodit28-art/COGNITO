"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, Save, Trash2, Shield, HardDrive } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Overlays";
import { ProgressBar } from "@/components/ui/Feedback";
import { ChartCard, CognitoBarChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";

export function SettingsClient({
  user,
  storageUsedBytes,
  storageQuotaBytes,
  toolUsage,
}: {
  user: {
    name: string;
    email: string;
    interfaceLanguage: "en" | "ur";
    defaultOutputLang: "en" | "ur";
    defaultVoiceSpeed: number;
  };
  storageUsedBytes: number;
  storageQuotaBytes: number;
  toolUsage: Array<{ name: string; value: number }>;
}) {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const { pushToast } = useToast();

  const [name, setName] = useState(user.name);
  const [interfaceLanguage, setInterfaceLanguage] = useState<"en" | "ur">(user.interfaceLanguage);
  const [defaultOutputLang, setDefaultOutputLang] = useState<"en" | "ur">(user.defaultOutputLang);
  const [defaultVoiceSpeed, setDefaultVoiceSpeed] = useState(String(user.defaultVoiceSpeed));
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wiping, setWiping] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const resp = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          interfaceLanguage,
          defaultOutputLang,
          defaultVoiceSpeed: Number(defaultVoiceSpeed),
          ...(newPassword ? { currentPassword, newPassword } : {}),
        }),
      });
      const json = (await resp.json()) as { error?: string };
      if (!resp.ok) {
        pushToast(json.error || "Could not update settings.", "error");
        return;
      }
      setLang(interfaceLanguage);
      setCurrentPassword("");
      setNewPassword("");
      pushToast("Preferences saved.", "success");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAllData = async () => {
    setWiping(true);
    try {
      const resp = await fetch("/api/settings", { method: "DELETE" });
      if (resp.ok) {
        setWipeOpen(false);
        pushToast("All study documents and generated records removed.", "info");
        router.refresh();
      }
    } finally {
      setWiping(false);
    }
  };

  const storageMb = Math.round((storageUsedBytes / (1024 * 1024)) * 100) / 100;
  const quotaMb = Math.round(storageQuotaBytes / (1024 * 1024));
  const totalGen = toolUsage.reduce((a, b) => a + b.value, 0);

  const usageCols: DataColumn<{ id?: string; tool: string; generations: number }>[] = [
    {
      key: "tool",
      label: "Tool",
      sortable: true,
      render: (r) => <Badge tone="blue">{r.tool}</Badge>,
    },
    {
      key: "generations",
      label: "Generations / Events",
      sortable: true,
      render: (r) => <span className="font-bold text-white">{r.generations}</span>,
    },
  ];

  const meta = PAGE_TITLES[lang].settings!;

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        icon={<Settings className="h-6 w-6" />}
        accentColor="#147BFF"
        secondaryColor="#00D9FF"
        isUrdu={lang === "ur"}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card accentTop="#147BFF" className="lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="text-base font-bold text-white">Profile &amp; Bilingual Defaults</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input label="Email Address" value={user.email} disabled />
              <Select
                label="Interface Language (LTR / RTL)"
                value={interfaceLanguage}
                onChange={(e) => setInterfaceLanguage(e.target.value as "en" | "ur")}
                options={[
                  { value: "en", label: "English (LTR)" },
                  { value: "ur", label: "Urdu — اردو (RTL)" },
                ]}
              />
              <Select
                label="Default AI Output Language"
                value={defaultOutputLang}
                onChange={(e) => setDefaultOutputLang(e.target.value as "en" | "ur")}
                options={[
                  { value: "en", label: "English" },
                  { value: "ur", label: "Urdu — اردو" },
                ]}
              />
              <Select
                label="Default Voice Speed"
                value={defaultVoiceSpeed}
                onChange={(e) => setDefaultVoiceSpeed(e.target.value)}
                options={[
                  { value: "0.75", label: "0.75x (Slow)" },
                  { value: "1", label: "1.0x (Natural)" },
                  { value: "1.25", label: "1.25x (Brisk)" },
                  { value: "1.5", label: "1.5x (Fast)" },
                  { value: "2", label: "2.0x (Max)" },
                ]}
              />
            </div>

            <div className="pt-4 border-t border-[#193A65] space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#00D9FF]" /> Change Password (Optional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#193A65]">
              <Button
                type="button"
                variant="danger"
                onClick={() => setWipeOpen(true)}
                icon={<Trash2 className="h-4 w-4" />}
              >
                Delete My Data
              </Button>
              <Button type="submit" variant="primary" loading={saving} icon={<Save className="h-4 w-4" />}>
                Save Preferences
              </Button>
            </div>
          </form>
        </Card>

        {/* Storage & AI Usage Meters */}
        <div className="lg:col-span-5 space-y-6">
          <Card accentTop="#00D9FF" className="space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-[#00D9FF]" /> Storage &amp; AI Quota
            </h2>
            <ProgressBar
              value={storageUsedBytes}
              max={storageQuotaBytes}
              color="#147BFF"
              label={`Document Storage (${storageMb} MB / ${quotaMb} MB)`}
            />
            <ProgressBar
              value={totalGen}
              max={Math.max(100, totalGen)}
              color="#00D9FF"
              label={`AI & Study Operations (${totalGen} recorded)`}
            />
          </Card>

          <ChartCard
            title="Storage & Tool Distribution"
            subtitle="Generations across study modules"
            accentColor="#147BFF"
            empty={toolUsage.length === 0}
          >
            <CognitoBarChart
              data={toolUsage}
              xKey="name"
              bars={[{ key: "value", name: "Count", color: "#147BFF" }]}
            />
          </ChartCard>
        </div>
      </div>

      <DataTable
        title="Usage This Month"
        subtitle="Aggregated generation events per AI tool"
        data={toolUsage.map((t, idx) => ({ id: `${idx}-${t.name}`, tool: t.name, generations: t.value }))}
        columns={usageCols}
        csvFileName="cognito-usage-month.csv"
      />

      <Modal
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title="Delete All Study Data?"
        description="This permanently deletes every uploaded document, summary, Q&A set, flashcard, quiz, audio track, and tutor chat in your account."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setWipeOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={wiping} onClick={() => void handleDeleteAllData()}>
            Confirm Delete All Data
          </Button>
        </div>
      </Modal>
    </div>
  );
}
