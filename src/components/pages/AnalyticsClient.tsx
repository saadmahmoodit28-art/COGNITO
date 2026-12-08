"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BarChart3, Flame, Target, Award } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/Feedback";
import {
  ChartCard,
  CognitoAreaChart,
  CognitoDonutChart,
  CognitoLineChart,
  CognitoRadarChart,
  StudyStreakHeatmap,
  type ChartPeriod,
} from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";

export function AnalyticsClient({
  counts,
  charts,
  documents,
  activities,
}: {
  counts: {
    documents: number;
    quizAvg: number;
    masteredCards: number;
    flashcards: number;
    totalStudyMinutes: number;
    streakDays: number;
  };
  charts: {
    dailySeries: Array<{ date: string; label: string; minutes: number; actions: number }>;
    scoreTrend: Array<{ name: string; score: number; title: string }>;
    topicAccuracy: Array<{ topic: string; accuracy: number; attempts: number }>;
    heatmapDays: Array<{ date: string; count: number }>;
    toolUsage: Array<{ name: string; value: number }>;
  };
  documents: Array<{ id: string; title: string; fileType: string; pageCount: number; wordCount: number }>;
  activities: Array<{ documentId: string | null; studyMinutes: number }>;
}) {
  const { lang } = useLanguage();
  const [period, setPeriod] = useState<ChartPeriod>("7d");
  const [series, setSeries] = useState(charts.dailySeries);
  const [loading, setLoading] = useState(false);

  const handlePeriod = async (p: ChartPeriod) => {
    setPeriod(p);
    setLoading(true);
    try {
      const resp = await fetch(`/api/analytics?period=${p}`);
      if (resp.ok) {
        const json = (await resp.json()) as { charts: { dailySeries: typeof series } };
        setSeries(json.charts.dailySeries);
      }
    } finally {
      setLoading(false);
    }
  };

  const weakTopics = charts.topicAccuracy.filter((t) => t.accuracy < 80);
  const mostStudied = documents.map((d) => {
    const mins = activities
      .filter((a) => a.documentId === d.id)
      .reduce((acc, a) => acc + a.studyMinutes, 0);
    const sessions = activities.filter((a) => a.documentId === d.id).length;
    return { id: d.id, title: d.title, fileType: d.fileType, sessions, mins };
  });

  const weakCols: DataColumn<{ id?: string; topic: string; accuracy: number; attempts: number }>[] = [
    {
      key: "topic",
      label: "Topic",
      sortable: true,
      render: (r) => <span className="font-semibold text-white">{r.topic}</span>,
    },
    {
      key: "accuracy",
      label: "Accuracy",
      sortable: true,
      render: (r) => <Badge tone={r.accuracy >= 70 ? "amber" : "error"}>{r.accuracy}%</Badge>,
    },
    {
      key: "attempts",
      label: "Questions Answered",
      sortable: true,
      render: (r) => <span className="text-[#A7B8D0]">{r.attempts}</span>,
    },
  ];

  const docCols: DataColumn<{
    id: string;
    title: string;
    fileType: string;
    sessions: number;
    mins: number;
  }>[] = [
    {
      key: "title",
      label: "Document",
      sortable: true,
      render: (r) => (
        <Link href={`/analysis?doc=${r.id}`} className="font-semibold text-white hover:text-[#00D9FF]">
          {r.title}
        </Link>
      ),
    },
    {
      key: "fileType",
      label: "Format",
      render: (r) => <Badge tone="violet">{r.fileType}</Badge>,
    },
    {
      key: "sessions",
      label: "Sessions",
      sortable: true,
      render: (r) => <Badge tone="blue">{r.sessions}</Badge>,
    },
    {
      key: "mins",
      label: "Study Minutes",
      sortable: true,
      render: (r) => <span className="text-[#21D6A0] font-semibold">{r.mins}m</span>,
    },
  ];

  const meta = PAGE_TITLES[lang].analytics!;
  const weeklyGoalPct = Math.min(100, Math.round((counts.totalStudyMinutes / 180) * 100));
  const cardMasteryPct =
    counts.flashcards > 0 ? Math.round((counts.masteredCards / counts.flashcards) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        icon={<BarChart3 className="h-6 w-6" />}
        accentColor="#147BFF"
        secondaryColor="#8B5CF6"
        isUrdu={lang === "ur"}
        badge={
          <Badge tone="cyan">
            <Flame className="h-3.5 w-3.5" /> {counts.streakDays} Day Streak
          </Badge>
        }
      />

      {/* Row 1: Study-time Area + Quiz Average Line + Topic Accuracy Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          title="Study-Time Area"
          subtitle="Minutes studied across sessions"
          accentColor="#147BFF"
          period={period}
          onPeriodChange={handlePeriod}
          loading={loading}
          empty={series.every((s) => s.minutes === 0)}
        >
          <CognitoAreaChart data={series} xKey="label" yKey="minutes" name="Minutes" color="#147BFF" />
        </ChartCard>

        <ChartCard
          title="Quiz Average Progression"
          subtitle="Score trajectory across completed quizzes & MCQs"
          accentColor="#8B5CF6"
          empty={charts.scoreTrend.length === 0}
        >
          <CognitoLineChart data={charts.scoreTrend} xKey="name" yKey="score" name="Score %" color="#8B5CF6" />
        </ChartCard>

        <ChartCard
          title="Accuracy by Topic"
          subtitle="Conceptual strength radar across subjects"
          accentColor="#00D9FF"
          empty={charts.topicAccuracy.length === 0}
        >
          <CognitoRadarChart data={charts.topicAccuracy} angleKey="topic" valueKey="accuracy" color="#00D9FF" />
        </ChartCard>
      </div>

      {/* Row 2: Streak Heatmap + Tool Usage Donut + Weekly Goal Rings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card accentTop="#147BFF" className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#00D9FF]" />
              Study Streak Heatmap
            </h3>
            <p className="text-xs text-[#A7B8D0] mt-0.5">28-day daily engagement matrix</p>
          </div>
          <StudyStreakHeatmap days={charts.heatmapDays} />
        </Card>

        <ChartCard
          title="Tool Usage Breakdown"
          subtitle="AI tools activated across all sessions"
          accentColor="#8B5CF6"
          empty={charts.toolUsage.length === 0}
        >
          <CognitoDonutChart
            data={charts.toolUsage}
            centerLabel="Actions"
            centerValue={charts.toolUsage.reduce((a, b) => a + b.value, 0)}
          />
        </ChartCard>

        <Card accentTop="#21D6A0" className="flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Target className="h-4 w-4 text-[#21D6A0]" />
              Weekly Mastery Goals
            </h3>
            <p className="text-xs text-[#A7B8D0] mt-0.5">Study minutes, quiz target, and card retention</p>
          </div>
          <div className="flex flex-wrap items-center justify-around gap-4 py-4">
            <ProgressRing value={weeklyGoalPct} size={80} color="#147BFF" label="Study Goal" sublabel="180m/wk" />
            <ProgressRing value={counts.quizAvg} size={80} color="#8B5CF6" label="Quiz Avg" sublabel="Target 80%" />
            <ProgressRing value={cardMasteryPct} size={80} color="#21D6A0" label="Cards" sublabel="Box 4-5" />
          </div>
          <div className="flex items-center gap-2 text-xs text-[#A7B8D0] pt-2 border-t border-[#193A65]">
            <Award className="h-4 w-4 text-[#21D6A0]" />
            <span>{counts.documents} documents · {counts.totalStudyMinutes} total study minutes</span>
          </div>
        </Card>
      </div>

      {/* Tables: Weak Topics & Most-Studied Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DataTable
          title="Weak Topics to Review"
          subtitle="Topics scoring below 80% in recent assessments"
          data={weakTopics.map((w, i) => ({ ...w, id: `${i}-${w.topic}` }))}
          columns={weakCols}
          emptyTitle="No Weak Topics Detected"
          emptyDescription="Every evaluated topic is currently at or above 80% accuracy."
          csvFileName="cognito-weak-topics.csv"
        />
        <DataTable
          title="Most-Studied Documents"
          subtitle="Documents ranked by cumulative study time and sessions"
          data={mostStudied}
          columns={docCols}
          csvFileName="cognito-most-studied.csv"
        />
      </div>
    </div>
  );
}
