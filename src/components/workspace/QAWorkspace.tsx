"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Sparkles,
  Copy,
  Download,
  RefreshCw,
  Trash2,
  Pencil,
  Check,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { ChartCard, CognitoBarChart, CognitoDonutChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface QAItemRecord {
  id: string;
  question: string;
  modelAnswer: string;
  questionType: string;
  difficulty: string;
  sourceRef: string;
}

export interface QASetRecord {
  id: string;
  documentId: string;
  title: string;
  language: string;
  difficulty: string;
  isDemo?: boolean;
  createdAt: string | Date;
  items: QAItemRecord[];
}

export function QAWorkspace({
  documentId,
  documentTitle,
  initialSets,
}: {
  documentId: string;
  documentTitle: string;
  initialSets: QASetRecord[];
}) {
  const { pushToast } = useToast();
  const [sets, setSets] = useState<QASetRecord[]>(initialSets);
  const [activeSetId, setActiveSetId] = useState<string>(initialSets[0]?.id ?? "");
  const [count, setCount] = useState(6);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "mixed">("mixed");
  const [questionType, setQuestionType] = useState<"SHORT" | "LONG" | "CONCEPTUAL" | "MIXED">("MIXED");
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("ALL");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQ, setEditQ] = useState("");
  const [editA, setEditA] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  const activeSet = useMemo(
    () => sets.find((s) => s.id === activeSetId) ?? sets[0],
    [sets, activeSetId]
  );

  const visibleItems = useMemo(() => {
    const items = activeSet?.items ?? [];
    if (difficultyFilter === "ALL") return items;
    return items.filter((i) => i.difficulty.toLowerCase() === difficultyFilter);
  }, [activeSet, difficultyFilter]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId, count, difficulty, questionType, language }),
      });
      const json = (await resp.json()) as { error?: string; qaSet?: QASetRecord };
      if (!resp.ok || !json.qaSet) {
        pushToast(json.error || "Failed to generate Q&A set.", "error");
        return;
      }
      setSets((prev) => [json.qaSet!, ...prev]);
      setActiveSetId(json.qaSet.id);
      setRevealedIds({});
      pushToast(`Generated ${json.qaSet.items.length} grounded Q&A items.`, "success");
    } catch {
      pushToast("Network error generating Q&A.", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveEdit = async (itemId: string) => {
    setBusyItemId(itemId);
    try {
      const resp = await fetch("/api/ai/qa", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, action: "edit", question: editQ, modelAnswer: editA }),
      });
      const json = (await resp.json()) as { item?: QAItemRecord; error?: string };
      if (!resp.ok || !json.item) {
        pushToast(json.error || "Update failed", "error");
        return;
      }
      setSets((prev) =>
        prev.map((s) => ({
          ...s,
          items: s.items.map((it) => (it.id === itemId ? json.item! : it)),
        }))
      );
      setEditingId(null);
      pushToast("Q&A item updated.", "success");
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRegenerateOne = async (itemId: string) => {
    setBusyItemId(itemId);
    try {
      const resp = await fetch("/api/ai/qa", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, action: "regenerate" }),
      });
      const json = (await resp.json()) as { item?: QAItemRecord; error?: string };
      if (!resp.ok || !json.item) {
        pushToast(json.error || "Regeneration failed", "error");
        return;
      }
      setSets((prev) =>
        prev.map((s) => ({
          ...s,
          items: s.items.map((it) => (it.id === itemId ? json.item! : it)),
        }))
      );
      pushToast("Regenerated Q&A item from document.", "success");
    } finally {
      setBusyItemId(null);
    }
  };

  const handleDeleteOne = async (itemId: string) => {
    const resp = await fetch(`/api/ai/qa?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    if (resp.ok) {
      setSets((prev) =>
        prev.map((s) => ({ ...s, items: s.items.filter((it) => it.id !== itemId) }))
      );
      pushToast("Removed Q&A item.", "info");
    }
  };

  const copyAll = () => {
    if (!activeSet) return;
    const text = activeSet.items
      .map(
        (it, i) =>
          `${i + 1}. [${it.questionType} · ${it.difficulty} · ${it.sourceRef}]\nQ: ${it.question}\nA: ${it.modelAnswer}`
      )
      .join("\n\n");
    navigator.clipboard.writeText(text);
    pushToast("All Q&A items copied to clipboard.", "success");
  };

  const exportTxt = () => {
    if (!activeSet) return;
    const text = activeSet.items
      .map(
        (it, i) =>
          `${i + 1}. (${it.questionType} | ${it.difficulty} | ${it.sourceRef})\nQ: ${it.question}\nModel Answer: ${it.modelAnswer}`
      )
      .join("\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle.toLowerCase().replace(/\s+/g, "-")}-qa.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Charts data
  const allItems = activeSet?.items ?? [];
  const diffCounts = ["easy", "medium", "hard"].map((d) => ({
    name: d.charAt(0).toUpperCase() + d.slice(1),
    value: allItems.filter((i) => i.difficulty === d).length,
  }));
  const typeCounts = ["SHORT", "LONG", "CONCEPTUAL"].map((t) => ({
    type: t,
    count: allItems.filter((i) => i.questionType === t).length,
  }));

  const columns: DataColumn<QAItemRecord>[] = [
    {
      key: "question",
      label: "Question",
      sortable: true,
      render: (r) => <span className="font-medium text-white line-clamp-2">{r.question}</span>,
    },
    {
      key: "questionType",
      label: "Type",
      sortable: true,
      render: (r) => <Badge tone="violet">{r.questionType}</Badge>,
    },
    {
      key: "difficulty",
      label: "Difficulty",
      sortable: true,
      render: (r) => (
        <Badge tone={r.difficulty === "easy" ? "mint" : r.difficulty === "hard" ? "orange" : "amber"}>
          {r.difficulty}
        </Badge>
      ),
    },
    {
      key: "sourceRef",
      label: "Source",
      sortable: true,
      render: (r) => <Badge tone="blue">{r.sourceRef}</Badge>,
    },
  ];

  const isUrdu = activeSet?.language === "ur";

  return (
    <div className="space-y-6">
      <Card accentTop="#8B5CF6" className="no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <Select
            label="Questions"
            value={String(count)}
            onChange={(e) => setCount(Number(e.target.value))}
            options={[
              { value: "4", label: "4 Questions" },
              { value: "6", label: "6 Questions" },
              { value: "10", label: "10 Questions" },
              { value: "15", label: "15 Questions" },
            ]}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            options={[
              { value: "mixed", label: "Mixed" },
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
          />
          <Select
            label="Style"
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value as typeof questionType)}
            options={[
              { value: "MIXED", label: "Mixed Types" },
              { value: "SHORT", label: "Short Answer" },
              { value: "LONG", label: "Long Answer" },
              { value: "CONCEPTUAL", label: "Conceptual" },
            ]}
          />
          <Select
            label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "ur")}
            options={[
              { value: "en", label: "English" },
              { value: "ur", label: "Urdu — اردو" },
            ]}
          />
          <Button type="button" variant="signature" loading={loading} onClick={handleGenerate} icon={<Sparkles className="h-4 w-4" />}>
            Generate Q&amp;A
          </Button>
        </div>
      </Card>

      {activeSet && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-2">
              {sets.length > 1 && (
                <Select
                  value={activeSet.id}
                  onChange={(e) => setActiveSetId(e.target.value)}
                  options={sets.map((s) => ({
                    value: s.id,
                    label: `${s.title} (${s.items.length})`,
                  }))}
                />
              )}
              {["ALL", "easy", "medium", "hard"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setDifficultyFilter(f)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                    difficultyFilter === f
                      ? "bg-[#8B5CF6]/25 border-[#8B5CF6] text-white"
                      : "bg-[#06142B] border-[#193A65] text-[#A7B8D0] hover:text-white"
                  )}
                >
                  {f === "ALL" ? "All Levels" : f.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={copyAll} icon={<Copy className="h-3.5 w-3.5" />}>
                Copy All
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={exportTxt} icon={<Download className="h-3.5 w-3.5" />}>
                TXT
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => window.print()} icon={<Printer className="h-3.5 w-3.5" />}>
                Print PDF
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {visibleItems.map((item, idx) => {
              const revealed = Boolean(revealedIds[item.id]);
              const isEditing = editingId === item.id;
              return (
                <Card key={item.id} accentTop="#8B5CF6" className="print-card space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#8B5CF6]">Q{idx + 1}</span>
                      <Badge tone="violet">{item.questionType}</Badge>
                      <Badge tone={item.difficulty === "easy" ? "mint" : item.difficulty === "hard" ? "orange" : "amber"}>
                        {item.difficulty}
                      </Badge>
                      <Badge tone="blue">{item.sourceRef}</Badge>
                    </div>
                    <div className="flex items-center gap-1.5 no-print">
                      <Button
                        type="button"
                        size="sm"
                        variant={revealed ? "secondary" : "primary"}
                        onClick={() => toggleReveal(item.id)}
                        icon={revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      >
                        {revealed ? "Hide Answer" : "Reveal Answer"}
                      </Button>
                      <button
                        type="button"
                        aria-label="Edit Q&A"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditQ(item.question);
                          setEditA(item.modelAnswer);
                        }}
                        className="p-2 rounded-lg text-[#A7B8D0] hover:text-white hover:bg-[#06142B] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Regenerate question"
                        disabled={busyItemId === item.id}
                        onClick={() => handleRegenerateOne(item.id)}
                        className="p-2 rounded-lg text-[#A7B8D0] hover:text-[#00D9FF] hover:bg-[#06142B] cursor-pointer"
                      >
                        <RefreshCw className={cn("h-3.5 w-3.5", busyItemId === item.id && "animate-spin")} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete Q&A item"
                        onClick={() => handleDeleteOne(item.id)}
                        className="p-2 rounded-lg text-[#A7B8D0] hover:text-[#E05263] hover:bg-[#06142B] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2.5">
                      <textarea
                        value={editQ}
                        onChange={(e) => setEditQ(e.target.value)}
                        rows={2}
                        className="w-full rounded-xl bg-[#06142B] border border-[#193A65] p-3 text-sm text-white"
                      />
                      <textarea
                        value={editA}
                        onChange={(e) => setEditA(e.target.value)}
                        rows={3}
                        className="w-full rounded-xl bg-[#06142B] border border-[#193A65] p-3 text-sm text-white"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleSaveEdit(item.id)} icon={<Check className="h-3.5 w-3.5" />}>
                          Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div dir={isUrdu ? "rtl" : "ltr"} className={cn(isUrdu && "font-urdu")}>
                      <p className="text-sm sm:text-base font-bold text-white">{item.question}</p>
                      {revealed ? (
                        <div className="mt-3 rounded-xl bg-[#06142B] border border-[#8B5CF6]/40 p-4 text-xs sm:text-sm text-[#A7B8D0] leading-relaxed">
                          <span className="font-bold text-[#21D6A0] block mb-1">Model Answer:</span>
                          {item.modelAnswer}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs italic text-[#A7B8D0]/70">
                          Answer hidden for active recall — click &ldquo;Reveal Answer&rdquo; when ready.
                        </p>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 9 Charts & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <ChartCard
          title="Difficulty Split"
          subtitle="Distribution across Easy, Medium, and Hard recall items"
          accentColor="#8B5CF6"
          empty={allItems.length === 0}
        >
          <CognitoDonutChart
            data={diffCounts}
            centerLabel="Questions"
            centerValue={allItems.length}
          />
        </ChartCard>

        <ChartCard
          title="Question Type Breakdown"
          subtitle="Short answer, long answer, and conceptual coverage"
          accentColor="#F472B6"
          empty={allItems.length === 0}
        >
          <CognitoBarChart
            data={typeCounts}
            xKey="type"
            bars={[{ key: "count", name: "Items", color: "#8B5CF6" }]}
          />
        </ChartCard>
      </div>

      <div className="no-print">
        <DataTable
          title="Q&A Item Matrix"
          subtitle="Full searchable inventory with difficulty and source citation"
          data={allItems}
          columns={columns}
          csvFileName="cognito-qa-set.csv"
        />
      </div>
    </div>
  );
}
