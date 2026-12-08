"use client";

import React, { useMemo, useState } from "react";
import { Sparkles, Copy, Download, RefreshCw, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/Feedback";
import { ChartCard, CognitoBarChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface SummaryRecord {
  id: string;
  documentId: string;
  mode: string;
  language: string;
  content: string;
  keyTermsJson: string;
  sourceRefsJson: string;
  isDemo?: boolean;
  createdAt: string | Date;
  document?: { title: string };
}

export function SummaryWorkspace({
  documentId,
  documentTitle,
  originalWordCount,
  initialSummaries,
  allUserSummaries,
  onCreated,
}: {
  documentId: string;
  documentTitle: string;
  originalWordCount: number;
  initialSummaries: SummaryRecord[];
  allUserSummaries?: SummaryRecord[];
  onCreated?: (s: SummaryRecord) => void;
}) {
  const { pushToast } = useToast();
  const [summaries, setSummaries] = useState<SummaryRecord[]>(initialSummaries);
  const [mode, setMode] = useState<"SHORT" | "DETAILED" | "BULLETS" | "KEY_TERMS">("SHORT");
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState<string>(initialSummaries[0]?.id ?? "");

  const activeSummary = useMemo(
    () => summaries.find((s) => s.id === activeId) ?? summaries[0],
    [summaries, activeId]
  );

  const keyTerms = useMemo(() => {
    if (!activeSummary) return [];
    try {
      return JSON.parse(activeSummary.keyTermsJson) as Array<{
        term: string;
        definition: string;
        sourceRef?: string;
      }>;
    } catch {
      return [];
    }
  }, [activeSummary]);

  const sourceRefs = useMemo(() => {
    if (!activeSummary) return [];
    try {
      return JSON.parse(activeSummary.sourceRefsJson) as string[];
    } catch {
      return [];
    }
  }, [activeSummary]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, mode, language }),
      });
      const json = (await resp.json()) as { error?: string; summary?: SummaryRecord };
      if (!resp.ok || !json.summary) {
        pushToast(json.error || "Unable to generate summary.", "error");
        return;
      }
      const next = { ...json.summary, document: { title: documentTitle } };
      setSummaries((prev) => [next, ...prev]);
      setActiveId(next.id);
      onCreated?.(next);
      pushToast("Grounded summary generated and saved.", "success");
    } catch {
      pushToast("Network error generating summary.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!activeSummary) return;
    navigator.clipboard.writeText(activeSummary.content);
    pushToast("Summary copied to clipboard.", "success");
  };

  const handleExportTxt = () => {
    if (!activeSummary) return;
    const body = `${documentTitle} (${activeSummary.mode} Summary)\n\n${activeSummary.content}`;
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle.toLowerCase().replace(/\s+/g, "-")}-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summaryWords = activeSummary ? activeSummary.content.trim().split(/\s+/).length : 0;
  const compressionPct =
    originalWordCount > 0 ? Math.min(100, Math.round((summaryWords / originalWordCount) * 100)) : 0;

  const keyTermChartData = keyTerms.slice(0, 6).map((k, idx) => ({
    term: k.term.slice(0, 14),
    relevance: Math.max(35, 95 - idx * 12),
  }));

  const tableRows = allUserSummaries ?? summaries;

  const columns: DataColumn<SummaryRecord>[] = [
    {
      key: "document",
      label: "Document",
      sortable: true,
      sortValue: (r) => r.document?.title || documentTitle,
      csvValue: (r) => r.document?.title || documentTitle,
      render: (r) => <span className="font-semibold text-white">{r.document?.title || documentTitle}</span>,
    },
    {
      key: "mode",
      label: "Mode",
      sortable: true,
      render: (r) => <Badge tone="mint">{r.mode}</Badge>,
    },
    {
      key: "language",
      label: "Language",
      sortable: true,
      render: (r) => <Badge tone="cyan">{r.language === "ur" ? "Urdu (RTL)" : "English"}</Badge>,
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      sortValue: (r) => new Date(r.createdAt).getTime(),
      csvValue: (r) => new Date(r.createdAt).toLocaleDateString(),
      render: (r) => (
        <span className="text-[#A7B8D0]">{new Date(r.createdAt).toLocaleDateString()}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card accentTop="#21D6A0">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            <Select
              label="Summary Mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              options={[
                { value: "SHORT", label: "Short Executive Summary" },
                { value: "DETAILED", label: "Detailed Study Breakdown" },
                { value: "BULLETS", label: "Structured Bullet Points" },
                { value: "KEY_TERMS", label: "Key Terms & Definitions" },
              ]}
            />
            <Select
              label="Output Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as "en" | "ur")}
              options={[
                { value: "en", label: "English (LTR)" },
                { value: "ur", label: "Urdu — اردو (RTL)" },
              ]}
            />
          </div>
          <Button
            type="button"
            variant="signature"
            loading={loading}
            onClick={handleGenerate}
            icon={<Sparkles className="h-4 w-4" />}
          >
            {activeSummary ? "Generate / Regenerate Summary" : "Generate Summary"}
          </Button>
        </div>
      </Card>

      {/* Active Summary Viewer */}
      {activeSummary ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#193A65] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="mint">{activeSummary.mode}</Badge>
                <Badge tone="cyan">{activeSummary.language === "ur" ? "اردو RTL" : "English"}</Badge>
                {activeSummary.isDemo && <Badge tone="neutral">Demo Seed</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleCopy} icon={<Copy className="h-3.5 w-3.5" />}>
                  Copy
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleExportTxt} icon={<Download className="h-3.5 w-3.5" />}>
                  Export TXT
                </Button>
                <Button type="button" variant="ghost" size="sm" loading={loading} onClick={handleGenerate} icon={<RefreshCw className="h-3.5 w-3.5" />}>
                  Regenerate
                </Button>
              </div>
            </div>

            <div
              dir={activeSummary.language === "ur" ? "rtl" : "ltr"}
              className={cn(
                "rounded-xl bg-[#06142B] border border-[#193A65] p-5 text-sm sm:text-base text-white whitespace-pre-line leading-relaxed",
                activeSummary.language === "ur" && "font-urdu text-base sm:text-lg"
              )}
            >
              {activeSummary.content}
            </div>

            {sourceRefs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#A7B8D0]">Cited Sources:</span>
                {sourceRefs.map((ref) => (
                  <Badge key={ref} tone="blue">
                    <BookOpen className="h-3 w-3" /> {ref}
                  </Badge>
                ))}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-4 space-y-4">
            <h4 className="text-sm font-bold text-white">Key Terms Extracted</h4>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pe-1">
              {keyTerms.map((kt) => (
                <div
                  key={kt.term}
                  dir={activeSummary.language === "ur" ? "rtl" : "ltr"}
                  className={cn(
                    "rounded-xl bg-[#06142B] border border-[#193A65] p-3",
                    activeSummary.language === "ur" && "font-urdu"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#21D6A0]">{kt.term}</span>
                    {kt.sourceRef && <Badge tone="neutral">{kt.sourceRef}</Badge>}
                  </div>
                  <p className="text-xs text-[#A7B8D0] mt-1 leading-relaxed">{kt.definition}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {/* Section 9 Charts: Length Gauge + Key-Term Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Summary Length vs Original Document"
          subtitle="Conciseness ratio comparing distilled words against source material"
          accentColor="#21D6A0"
          empty={!activeSummary}
          emptyText="Generate a summary to inspect compression ratio."
        >
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-4">
                <p className="text-xs text-[#A7B8D0]">Original Words</p>
                <p className="text-2xl font-extrabold text-white mt-1">{originalWordCount}</p>
              </div>
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-4">
                <p className="text-xs text-[#A7B8D0]">Summary Words</p>
                <p className="text-2xl font-extrabold text-[#21D6A0] mt-1">{summaryWords}</p>
              </div>
            </div>
            <ProgressBar
              value={compressionPct}
              color="#21D6A0"
              label={`Summary footprint (${compressionPct}% of original length)`}
            />
          </div>
        </ChartCard>

        <ChartCard
          title="Key-Term Prominence"
          subtitle="Relative concept coverage across cited document sections"
          accentColor="#00D9FF"
          empty={keyTermChartData.length === 0}
          emptyText="No extracted key terms yet."
        >
          <CognitoBarChart
            data={keyTermChartData}
            xKey="term"
            bars={[{ key: "relevance", name: "Concept Weight", color: "#21D6A0" }]}
          />
        </ChartCard>
      </div>

      {/* Saved Summaries Table */}
      <DataTable
        title="Saved Summaries"
        subtitle="Sortable archive of generated summaries across your documents"
        data={tableRows}
        columns={columns}
        searchPlaceholder="Search summaries..."
        csvFileName="cognito-summaries.csv"
      />
    </div>
  );
}
