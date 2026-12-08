"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileSearch,
  FileText,
  HelpCircle,
  Layers,
  Sparkles,
  CheckSquare,
  Volume2,
  BookOpen,
  GripVertical,
  Search,
  BarChart2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Overlays";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChartCard, CognitoBarChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { SummaryWorkspace, type SummaryRecord } from "@/components/workspace/SummaryWorkspace";
import { QAWorkspace, type QASetRecord } from "@/components/workspace/QAWorkspace";
import { FlashcardsWorkspace, type FlashcardSetRecord } from "@/components/workspace/FlashcardsWorkspace";
import {
  QuizMcqWorkspace,
  type QuizAttemptRecord,
  type QuizRecord,
} from "@/components/workspace/QuizMcqWorkspace";
import { VoiceWorkspace, type AudioAssetRecord } from "@/components/workspace/VoiceWorkspace";
import { cn } from "@/lib/cn";

export interface FullAnalysisDoc {
  id: string;
  title: string;
  fileName: string;
  fileType: string;
  language: string;
  pageCount: number;
  wordCount: number;
  readingTimeMin: number;
  extractedText: string;
  keyTopicsJson: string;
  chunks: Array<{
    id: string;
    chunkIndex: number;
    pageOrSlide: string;
    sectionTitle: string;
    content: string;
    wordCount: number;
  }>;
  summaries: SummaryRecord[];
  qaSets: QASetRecord[];
  flashcardSets: FlashcardSetRecord[];
  quizzes: QuizRecord[];
  audioAssets: AudioAssetRecord[];
}

export function AnalysisClient({
  documentsList,
  activeDocument,
  allAttempts,
  defaultVoiceSpeed = 1.0,
  initialTab = "summary",
}: {
  documentsList: Array<{ id: string; title: string; language: string }>;
  activeDocument: FullAnalysisDoc | null;
  allAttempts: QuizAttemptRecord[];
  defaultVoiceSpeed?: number;
  initialTab?: string;
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [tab, setTab] = useState(initialTab);
  const [leftPct, setLeftPct] = useState(42);
  const [isDragging, setIsDragging] = useState(false);
  const [readerSearch, setReaderSearch] = useState("");
  const [highlightedRef, setHighlightedRef] = useState<string | null>(null);
  const [showMetrics, setShowMetrics] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => {
      if (!splitRef.current) return;
      const rect = splitRef.current.getBoundingClientRect();
      const raw = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const adjusted = document.documentElement.dir === "rtl" ? 100 - raw : raw;
      setLeftPct(Math.max(28, Math.min(62, Math.round(adjusted))));
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isDragging]);

  const keyTopics = useMemo(() => {
    if (!activeDocument) return [];
    try {
      return JSON.parse(activeDocument.keyTopicsJson) as Array<{
        topic: string;
        count: number;
        definition: string;
      }>;
    } catch {
      return [];
    }
  }, [activeDocument]);

  const sectionLengthData = useMemo(() => {
    if (!activeDocument) return [];
    return activeDocument.chunks.map((c) => ({
      section: c.pageOrSlide,
      words: c.wordCount || c.content.split(/\s+/).length,
    }));
  }, [activeDocument]);

  const filteredChunks = useMemo(() => {
    if (!activeDocument) return [];
    const q = readerSearch.trim().toLowerCase();
    if (!q) return activeDocument.chunks;
    return activeDocument.chunks.filter(
      (c) =>
        c.content.toLowerCase().includes(q) ||
        c.pageOrSlide.toLowerCase().includes(q) ||
        c.sectionTitle.toLowerCase().includes(q)
    );
  }, [activeDocument, readerSearch]);

  const jumpToCitation = (refLabel: string) => {
    setHighlightedRef(refLabel);
    const clean = refLabel.toLowerCase().trim();
    const match = activeDocument?.chunks.find(
      (c) =>
        c.pageOrSlide.toLowerCase().includes(clean) ||
        clean.includes(c.pageOrSlide.toLowerCase())
    );
    if (match) {
      const el = document.getElementById(`reader-chunk-${match.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const keyTermColumns: DataColumn<{ id?: string; topic: string; count: number; definition: string }>[] = [
    {
      key: "topic",
      label: "Term",
      sortable: true,
      render: (r) => <span className="font-semibold text-[#00D9FF]">{r.topic}</span>,
    },
    {
      key: "count",
      label: "Count",
      sortable: true,
      render: (r) => <Badge tone="cyan" className="tabular-nums">{r.count}</Badge>,
    },
    {
      key: "definition",
      label: "Short Definition",
      render: (r) => <span className="text-[#A7B8D0]">{r.definition}</span>,
    },
  ];

  const meta = PAGE_TITLES[lang].analysis!;

  if (!activeDocument) {
    return (
      <div className="space-y-4">
        <PageHeader
          title={meta.title}
          subtitle={meta.subtitle}
          icon={<FileSearch className="h-5 w-5" />}
          accentColor="#00D9FF"
          secondaryColor="#147BFF"
          isUrdu={lang === "ur"}
        />
        <EmptyState
          title="No Documents Uploaded Yet"
          description="Upload a PDF, DOCX, PPTX, TXT or paste study material first to launch the 42/58 split-pane Analysis Studio."
          action={
            <Link href="/library?upload=1">
              <Button variant="signature">Upload Document</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const isDocUrdu = activeDocument.language === "ur";

  return (
    <div className="space-y-4">
      <PageHeader
        title={activeDocument.title}
        subtitle={`${activeDocument.fileName} · ${activeDocument.pageCount} pages · ${activeDocument.wordCount} words · ~${activeDocument.readingTimeMin}m read`}
        icon={<FileSearch className="h-5 w-5" />}
        accentColor="#00D9FF"
        secondaryColor="#147BFF"
        isUrdu={isDocUrdu}
        badge={
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="cyan">{activeDocument.fileType}</Badge>
            <Badge tone={isDocUrdu ? "mint" : "blue"}>
              {isDocUrdu ? "اردو RTL" : "English LTR"}
            </Badge>
            <Badge tone="neutral" className="hidden xl:inline-flex tabular-nums">
              Split {leftPct}% / {100 - leftPct}%
            </Badge>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={activeDocument.id}
              onChange={(e) => router.push(`/analysis?doc=${e.target.value}&tab=${tab}`)}
              options={documentsList.map((d) => ({ value: d.id, label: d.title }))}
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowMetrics((v) => !v)}
              icon={<BarChart2 className="h-3.5 w-3.5" />}
            >
              {showMetrics ? "Hide Doc Charts" : "Doc Charts & Terms"}
            </Button>
          </div>
        }
      />

      {/* Optional Expandable Document Metrics & Key Terms Drawer */}
      {showMetrics && (
        <div className="space-y-4 pb-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard
              title="Key-Topic Frequency"
              subtitle="Recurring terms identified across extracted chunks"
              accentColor="#00D9FF"
              empty={keyTopics.length === 0}
            >
              <CognitoBarChart
                data={keyTopics.map((k) => ({ topic: k.topic.slice(0, 14), count: k.count }))}
                xKey="topic"
                bars={[{ key: "count", name: "Mentions", color: "#00D9FF" }]}
                height={180}
              />
            </ChartCard>

            <ChartCard
              title="Section-Length Distribution"
              subtitle="Word density per page or slide"
              accentColor="#147BFF"
              empty={sectionLengthData.length === 0}
            >
              <CognitoBarChart
                data={sectionLengthData}
                xKey="section"
                bars={[{ key: "words", name: "Words", color: "#147BFF" }]}
                height={180}
              />
            </ChartCard>
          </div>

          <DataTable
            title="Key Terms Reference"
            data={keyTopics.map((k, idx) => ({ ...k, id: `${idx}-${k.topic}` }))}
            columns={keyTermColumns}
            csvFileName={`${activeDocument.title.toLowerCase().replace(/\s+/g, "-")}-key-terms.csv`}
          />
        </div>
      )}

      {/* Resizable 42% / 58% Laptop Split-Pane Workspace with Independent Scroll Containers */}
      <div
        ref={splitRef}
        className="flex flex-col lg:flex-row gap-4 lg:gap-0 lg:h-[calc(100vh-11.75rem)] lg:min-h-[540px]"
      >
        {/* LEFT PANE (Default 42%): Locked Document Reader + Highlighted Source Citations */}
        <section
          aria-label="Uploaded Document Reader"
          style={{ flexBasis: `${leftPct}%` }}
          className="lg:shrink-0 lg:grow-0 flex flex-col rounded-2xl bg-[#0B2042]/95 border border-[#193A65] shadow-cognito-card overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#193A65] bg-[#081A35] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#00D9FF]" />
                Document Reader
              </h2>
              <Badge tone="cyan" className="tabular-nums">
                {activeDocument.chunks.length} sections
              </Badge>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#A7B8D0] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={readerSearch}
                onChange={(e) => setReaderSearch(e.target.value)}
                placeholder="Search pages, slides, or keywords..."
                className="w-full h-8 rounded-lg bg-[#06142B] border border-[#193A65] ps-8 pe-3 text-xs text-white placeholder:text-[#A7B8D0]/60 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            {keyTopics.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {keyTopics.slice(0, 6).map((kt) => (
                  <button
                    key={kt.topic}
                    type="button"
                    onClick={() => setReaderSearch(kt.topic)}
                    className="rounded-full bg-[#06142B] border border-[#193A65] hover:border-[#00D9FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#A7B8D0] hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    {kt.topic} ({kt.count})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            dir={isDocUrdu ? "rtl" : "ltr"}
            className={cn(
              "flex-1 overflow-y-auto p-4 space-y-3 text-xs sm:text-sm leading-relaxed",
              isDocUrdu && "font-urdu text-base"
            )}
          >
            {filteredChunks.map((c) => {
              const isHighlighted =
                highlightedRef &&
                (c.pageOrSlide.toLowerCase().includes(highlightedRef.toLowerCase()) ||
                  highlightedRef.toLowerCase().includes(c.pageOrSlide.toLowerCase()));
              return (
                <article
                  key={c.id}
                  id={`reader-chunk-${c.id}`}
                  className={cn(
                    "rounded-xl border p-3.5 transition-all",
                    isHighlighted
                      ? "bg-[#147BFF]/15 border-[#00D9FF] shadow-[0_0_20px_-6px_rgba(0,217,255,0.45)]"
                      : "bg-[#06142B] border-[#193A65] hover:border-[#147BFF]/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#00D9FF]">
                      [{c.pageOrSlide}] · {c.sectionTitle}
                    </span>
                    <span className="text-[10px] text-[#A7B8D0] tabular-nums">{c.wordCount}w</span>
                  </div>
                  <p className="text-white/95 whitespace-pre-line">{c.content}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* RESIZABLE DIVIDER HANDLE (Desktop/Laptop only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize document reader and tool pane"
          tabIndex={0}
          onPointerDown={() => setIsDragging(true)}
          onDoubleClick={() => setLeftPct(42)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setLeftPct((p) => Math.max(28, p - 2));
            if (e.key === "ArrowRight") setLeftPct((p) => Math.min(62, p + 2));
          }}
          title="Drag to resize · Double-click to reset (42% / 58%)"
          className={cn(
            "hidden lg:flex w-3 shrink-0 items-center justify-center cursor-col-resize group select-none",
            isDragging && "bg-[#147BFF]/10"
          )}
        >
          <div
            className={cn(
              "h-14 w-1.5 rounded-full flex items-center justify-center transition-colors",
              isDragging
                ? "bg-[#00D9FF]"
                : "bg-[#193A65] group-hover:bg-[#147BFF]"
            )}
          >
            <GripVertical className="h-3.5 w-3.5 text-[#A7B8D0] group-hover:text-white" />
          </div>
        </div>

        {/* RIGHT PANE (Default 58%): Independent Scrollable 6 Interactive Tool Tabs */}
        <section
          aria-label="Interactive AI Study Tools"
          className="flex-1 min-w-0 flex flex-col rounded-2xl bg-[#0B2042]/75 border border-[#193A65] shadow-cognito-card overflow-hidden"
        >
          <div className="px-4 py-2.5 border-b border-[#193A65] bg-[#081A35] flex items-center justify-between gap-3 shrink-0">
            <Tabs
              className="border-0 bg-transparent p-0 flex-1"
              activeId={tab}
              onChange={setTab}
              items={[
                { id: "summary", label: "Summary", icon: <FileText className="h-3.5 w-3.5" />, badge: activeDocument.summaries.length },
                { id: "qa", label: "Q&A", icon: <HelpCircle className="h-3.5 w-3.5" />, badge: activeDocument.qaSets.length },
                { id: "flashcards", label: "Flashcards", icon: <Layers className="h-3.5 w-3.5" />, badge: activeDocument.flashcardSets.length },
                { id: "quiz", label: "Quiz", icon: <Sparkles className="h-3.5 w-3.5" />, badge: activeDocument.quizzes.filter((q) => q.mode === "QUIZ").length },
                { id: "mcq", label: "MCQs", icon: <CheckSquare className="h-3.5 w-3.5" />, badge: activeDocument.quizzes.filter((q) => q.mode === "MCQ").length },
                { id: "voice", label: "Voice", icon: <Volume2 className="h-3.5 w-3.5" />, badge: activeDocument.audioAssets.length },
              ]}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeDocument.chunks.length > 0 && (
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#A7B8D0] bg-[#06142B] border border-[#193A65] rounded-xl px-3 py-1.5">
                <span>Quick cite jump in left reader:</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeDocument.chunks.slice(0, 5).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => jumpToCitation(c.pageOrSlide)}
                      className="text-[#00D9FF] hover:underline font-semibold cursor-pointer"
                    >
                      {c.pageOrSlide}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === "summary" && (
              <SummaryWorkspace
                documentId={activeDocument.id}
                documentTitle={activeDocument.title}
                originalWordCount={activeDocument.wordCount}
                initialSummaries={activeDocument.summaries}
              />
            )}

            {tab === "qa" && (
              <QAWorkspace
                documentId={activeDocument.id}
                documentTitle={activeDocument.title}
                initialSets={activeDocument.qaSets}
              />
            )}

            {tab === "flashcards" && (
              <FlashcardsWorkspace
                documentId={activeDocument.id}
                documentTitle={activeDocument.title}
                initialSets={activeDocument.flashcardSets}
              />
            )}

            {tab === "quiz" && (
              <QuizMcqWorkspace
                documents={documentsList}
                defaultDocumentId={activeDocument.id}
                initialQuizzes={activeDocument.quizzes}
                initialAttempts={allAttempts.filter((a) => !a.quiz || a.quiz.mode === "QUIZ")}
                fixedMode="QUIZ"
              />
            )}

            {tab === "mcq" && (
              <QuizMcqWorkspace
                documents={documentsList}
                defaultDocumentId={activeDocument.id}
                initialQuizzes={activeDocument.quizzes}
                initialAttempts={allAttempts.filter((a) => !a.quiz || a.quiz.mode === "MCQ")}
                fixedMode="MCQ"
              />
            )}

            {tab === "voice" && (
              <VoiceWorkspace
                documentId={activeDocument.id}
                documentTitle={activeDocument.title}
                chunks={activeDocument.chunks}
                initialAssets={activeDocument.audioAssets}
                defaultSpeed={defaultVoiceSpeed}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
