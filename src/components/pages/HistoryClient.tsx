"use client";

import React from "react";
import Link from "next/link";
import { History, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChartCard, CognitoBarChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";

interface HistoryItem {
  id: string;
  documentId: string | null;
  actionType: string;
  title: string;
  detail: string;
  studyMinutes: number;
  isDemo: boolean;
  createdAt: string | Date;
}

const ACTION_TONE: Record<string, BadgeTone> = {
  UPLOAD: "violet",
  SUMMARY: "mint",
  QA: "violet",
  FLASHCARDS: "pink",
  QUIZ: "amber",
  MCQ: "orange",
  VOICE: "cyan",
  TUTOR: "blue",
  SETTINGS: "neutral",
};

function resolveOpenHref(item: HistoryItem): string {
  if (!item.documentId) return "/library";
  switch (item.actionType) {
    case "SUMMARY":
      return `/analysis?doc=${item.documentId}&tab=summary`;
    case "QA":
      return `/analysis?doc=${item.documentId}&tab=qa`;
    case "FLASHCARDS":
      return `/analysis?doc=${item.documentId}&tab=flashcards`;
    case "QUIZ":
      return `/analysis?doc=${item.documentId}&tab=quiz`;
    case "MCQ":
      return `/analysis?doc=${item.documentId}&tab=mcq`;
    case "VOICE":
      return `/analysis?doc=${item.documentId}&tab=voice`;
    case "TUTOR":
      return `/tutor`;
    default:
      return `/analysis?doc=${item.documentId}`;
  }
}

export function HistoryClient({
  activities,
  dailySeries,
}: {
  activities: HistoryItem[];
  dailySeries: Array<{ label: string; actions: number }>;
}) {
  const { lang } = useLanguage();
  const meta = PAGE_TITLES[lang].history!;

  const columns: DataColumn<HistoryItem>[] = [
    {
      key: "actionType",
      label: "Tool",
      sortable: true,
      render: (r) => <Badge tone={ACTION_TONE[r.actionType] ?? "neutral"}>{r.actionType}</Badge>,
    },
    {
      key: "title",
      label: "Activity",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-white">{r.title}</p>
          {r.detail && <p className="text-[11px] text-[#A7B8D0]">{r.detail}</p>}
        </div>
      ),
    },
    {
      key: "studyMinutes",
      label: "Duration",
      sortable: true,
      render: (r) => <span className="text-[#A7B8D0]">{r.studyMinutes}m</span>,
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      sortValue: (r) => new Date(r.createdAt).getTime(),
      csvValue: (r) => new Date(r.createdAt).toLocaleString(),
      render: (r) => (
        <span className="text-[#A7B8D0]">{new Date(r.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: "open",
      label: "Action",
      render: (r) => (
        <Link href={resolveOpenHref(r)}>
          <Button size="sm" variant="secondary" icon={<ExternalLink className="h-3.5 w-3.5" />}>
            Open Again
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        icon={<History className="h-6 w-6" />}
        accentColor="#FF8A3D"
        secondaryColor="#FFB84D"
        isUrdu={lang === "ur"}
      />

      <ChartCard
        title="Activity per Day"
        subtitle="Chronological count of uploads, summaries, flashcards, quizzes, voice & tutor actions"
        accentColor="#FF8A3D"
        empty={dailySeries.every((d) => d.actions === 0)}
      >
        <CognitoBarChart
          data={dailySeries}
          xKey="label"
          bars={[{ key: "actions", name: "Activities", color: "#FF8A3D" }]}
        />
      </ChartCard>

      <DataTable
        title="Full Activity Log"
        subtitle="Filter by tool type, search entries, or jump back into any workspace"
        data={activities}
        columns={columns}
        searchPlaceholder="Search history..."
        filterOptions={[
          { label: "Uploads", value: "UPLOAD" },
          { label: "Summaries", value: "SUMMARY" },
          { label: "Q&A", value: "QA" },
          { label: "Flashcards", value: "FLASHCARDS" },
          { label: "Quizzes", value: "QUIZ" },
          { label: "MCQs", value: "MCQ" },
          { label: "Voice", value: "VOICE" },
          { label: "AI Tutor", value: "TUTOR" },
        ]}
        filterPredicate={(row, val) => row.actionType === val}
        csvFileName="cognito-history.csv"
      />
    </div>
  );
}
