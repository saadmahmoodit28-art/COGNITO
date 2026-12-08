"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  BotMessageSquare,
  Volume2,
  ArrowRight,
  Flame,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/Feedback";
import { DocumentUploadCard } from "@/components/workspace/DocumentUploadCard";
import {
  ChartCard,
  CognitoAreaChart,
  Sparkline,
  type ChartPeriod,
} from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";

interface DashboardDoc {
  id: string;
  title: string;
  fileType: string;
  language: string;
  status: string;
  pageCount: number;
  createdAt: string | Date;
}

export function DashboardClient({
  userName,
  hasDemoData,
  counts,
  documents,
  dailySeries,
}: {
  userName: string;
  hasDemoData: boolean;
  counts: {
    documents: number;
    summaries: number;
    flashcards: number;
    masteredCards: number;
    quizzes: number;
    attempts: number;
    quizAvg: number;
    totalStudyMinutes: number;
    streakDays: number;
  };
  documents: DashboardDoc[];
  dailySeries: Array<{ date: string; label: string; minutes: number; actions: number }>;
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [period, setPeriod] = useState<ChartPeriod>("7d");
  const [series, setSeries] = useState(dailySeries);
  const [loadingChart, setLoadingChart] = useState(false);

  const handlePeriodChange = async (next: ChartPeriod) => {
    setPeriod(next);
    setLoadingChart(true);
    try {
      const resp = await fetch(`/api/analytics?period=${next}`);
      if (resp.ok) {
        const json = (await resp.json()) as {
          charts: { dailySeries: typeof dailySeries };
        };
        setSeries(json.charts.dailySeries);
      }
    } finally {
      setLoadingChart(false);
    }
  };

  const docProgress = Math.min(100, counts.documents * 20);
  const cardMastery =
    counts.flashcards > 0 ? Math.round((counts.masteredCards / counts.flashcards) * 100) : 0;

  const docColumns: DataColumn<DashboardDoc>[] = useMemo(
    () => [
      {
        key: "title",
        label: "Document Name",
        sortable: true,
        render: (r) => (
          <Link href={`/analysis?doc=${r.id}`} className="font-semibold text-white hover:text-[#00D9FF]">
            {r.title}
          </Link>
        ),
      },
      {
        key: "fileType",
        label: "Type",
        sortable: true,
        render: (r) => <Badge tone="violet">{r.fileType}</Badge>,
      },
      {
        key: "language",
        label: "Language",
        sortable: true,
        render: (r) => (
          <Badge tone={r.language === "ur" ? "cyan" : "blue"}>
            {r.language === "ur" ? "Urdu (RTL)" : "English"}
          </Badge>
        ),
      },
      {
        key: "createdAt",
        label: "Date",
        sortable: true,
        sortValue: (r) => new Date(r.createdAt).getTime(),
        csvValue: (r) => new Date(r.createdAt).toLocaleDateString(),
        render: (r) => (
          <span className="text-[#A7B8D0] tabular-nums">{new Date(r.createdAt).toLocaleDateString()}</span>
        ),
      },
      {
        key: "status",
        label: "Status",
        sortable: true,
        render: (r) => (
          <Badge tone={r.status === "READY" ? "mint" : r.status === "PROCESSING" ? "blue" : "error"}>
            {r.status}
          </Badge>
        ),
      },
    ],
    []
  );

  const pageMeta = PAGE_TITLES[lang].dashboard!;
  const latestDocId = documents[0]?.id;

  return (
    <div className="space-y-4">
      {/* Compact Above-the-Fold Welcome Banner */}
      <PageHeader
        title={`${lang === "ur" ? "خوش آمدید" : "Welcome back"}, ${userName}`}
        subtitle={pageMeta.subtitle}
        icon={<LayoutDashboard className="h-5 w-5" />}
        accentColor="#147BFF"
        secondaryColor="#00D9FF"
        isUrdu={lang === "ur"}
        badge={
          <div className="flex items-center gap-1.5">
            <Badge tone="cyan" className="tabular-nums">
              <Flame className="h-3 w-3" /> {counts.streakDays}d Streak
            </Badge>
            {hasDemoData && <Badge tone="amber">Seed Demo</Badge>}
          </div>
        }
        actions={
          <Link href={latestDocId ? `/analysis?doc=${latestDocId}` : "/analysis"}>
            <Button variant="signature" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
              Open Split-Pane Studio
            </Button>
          </Link>
        }
      />

      {/* Row 1: 4 Equal-Width KPI Stat Cards with 2px Accent Top Borders & Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card hover accentTop="#147BFF" className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A7B8D0]">
              Documents Studied
            </p>
            <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">{counts.documents}</p>
            <p className="text-[11px] text-[#00D9FF] mt-0.5 tabular-nums">{counts.summaries} summaries ready</p>
          </div>
          <Sparkline data={series} dataKey="actions" color="#147BFF" />
        </Card>

        <Card hover accentTop="#FFB84D" className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A7B8D0]">
              Quiz Average
            </p>
            <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">{counts.quizAvg}%</p>
            <p className="text-[11px] text-[#FFB84D] mt-0.5 tabular-nums">{counts.attempts} graded attempts</p>
          </div>
          <Sparkline data={series} dataKey="minutes" color="#FFB84D" />
        </Card>

        <Card hover accentTop="#F472B6" className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A7B8D0]">
              Flashcards Mastered
            </p>
            <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">
              {counts.masteredCards}/{counts.flashcards}
            </p>
            <p className="text-[11px] text-[#F472B6] mt-0.5">Leitner Boxes 4–5</p>
          </div>
          <Sparkline data={series} dataKey="actions" color="#F472B6" />
        </Card>

        <Card hover accentTop="#21D6A0" className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A7B8D0]">
              Study Streak
            </p>
            <p className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">
              {counts.streakDays}d <span className="text-sm font-semibold text-[#A7B8D0]">· {counts.totalStudyMinutes}m</span>
            </p>
            <p className="text-[11px] text-[#21D6A0] mt-0.5">Consistent momentum</p>
          </div>
          <Sparkline data={series} dataKey="minutes" color="#21D6A0" />
        </Card>
      </div>

      {/* Row 2: 12-Col Bento Grid (8-Col Upload + 7-Day Study-Time Area | 4-Col Quick Launch + Mastery Rings) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 8-Column Left Cluster */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-4">
          <Card accentTop="#147BFF" className="md:col-span-6 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2.5">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#00D9FF]" />
                  Document Upload
                </h2>
                <p className="text-[11px] text-[#A7B8D0]">PDF, DOCX, PPTX, TXT or pasted notes</p>
              </div>
              <Badge tone="cyan">Max 20 MB</Badge>
            </div>
            <DocumentUploadCard compact onUploaded={(id) => router.push(`/analysis?doc=${id}`)} />
          </Card>

          <ChartCard
            title="7-Day Study Time"
            subtitle="Minutes across reading, tools & assessments"
            accentColor="#147BFF"
            period={period}
            onPeriodChange={handlePeriodChange}
            loading={loadingChart}
            empty={series.every((s) => s.minutes === 0)}
            className="md:col-span-6 p-4"
          >
            <CognitoAreaChart
              data={series}
              xKey="label"
              yKey="minutes"
              name="Minutes"
              color="#147BFF"
              height={195}
            />
          </ChartCard>
        </div>

        {/* 4-Column Right Cluster: Quick Launch Panel + Animated Circular Mastery Rings */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card accentTop="#8B5CF6" className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Quick Launch Tools</h2>
              <span className="text-[10px] uppercase tracking-wider text-[#00D9FF] font-semibold">
                1-Click Studio
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Link
                href="/tutor"
                className="group rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#8B5CF6] p-2.5 flex flex-col items-center text-center gap-1.5 transition-all hover:-translate-y-0.5"
              >
                <div className="h-8 w-8 rounded-lg bg-[#8B5CF6]/15 text-[#8B5CF6] flex items-center justify-center">
                  <BotMessageSquare className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-semibold text-white">AI Tutor</span>
              </Link>

              <Link
                href="/quiz"
                className="group rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#FFB84D] p-2.5 flex flex-col items-center text-center gap-1.5 transition-all hover:-translate-y-0.5"
              >
                <div className="h-8 w-8 rounded-lg bg-[#FFB84D]/15 text-[#FFB84D] flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-semibold text-white">Quiz Studio</span>
              </Link>

              <Link
                href={latestDocId ? `/analysis?doc=${latestDocId}&tab=voice` : "/analysis?tab=voice"}
                className="group rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#00D9FF] p-2.5 flex flex-col items-center text-center gap-1.5 transition-all hover:-translate-y-0.5"
              >
                <div className="h-8 w-8 rounded-lg bg-[#00D9FF]/15 text-[#00D9FF] flex items-center justify-center">
                  <Volume2 className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-semibold text-white">Voice Studio</span>
              </Link>
            </div>
          </Card>

          <Card accentTop="#00D9FF" className="p-4 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white">Mastery Rings</h3>
              <span className="text-[11px] text-[#A7B8D0] tabular-nums">{counts.totalStudyMinutes}m logged</span>
            </div>
            <div className="flex items-center justify-around gap-2 py-1">
              <ProgressRing value={docProgress} size={70} strokeWidth={6} color="#147BFF" label="Docs" />
              <ProgressRing value={counts.quizAvg} size={70} strokeWidth={6} color="#FFB84D" label="Quizzes" />
              <ProgressRing value={cardMastery} size={70} strokeWidth={6} color="#21D6A0" label="Cards" />
            </div>
          </Card>
        </div>
      </div>

      {/* Row 3: Full-Width Sortable Recent Documents DataTable */}
      <DataTable
        title="Recent Documents"
        subtitle="Click any document to launch the 42/58 split-pane analysis reader"
        data={documents}
        columns={docColumns}
        searchPlaceholder="Filter recent documents..."
        filterOptions={[
          { label: "PDF", value: "PDF" },
          { label: "DOCX", value: "DOCX" },
          { label: "PPTX", value: "PPTX" },
          { label: "Urdu", value: "ur" },
        ]}
        filterPredicate={(row, val) => (val === "ur" ? row.language === "ur" : row.fileType === val)}
        csvFileName="cognito-recent-documents.csv"
      />
    </div>
  );
}
