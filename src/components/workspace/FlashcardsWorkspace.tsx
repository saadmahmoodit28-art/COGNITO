"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  RotateCw,
  Shuffle,
  CheckCircle2,
  RotateCcw,
  Plus,
  Download,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Overlays";
import { ProgressBar, ProgressRing } from "@/components/ui/Feedback";
import { ChartCard, CognitoBarChart, CognitoLineChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface FlashcardRecord {
  id: string;
  setId: string;
  front: string;
  back: string;
  sourceRef: string;
  box: number;
  nextReviewAt: string | Date;
  reviewCount: number;
}

export interface FlashcardSetRecord {
  id: string;
  documentId: string;
  title: string;
  difficulty: string;
  language: string;
  isDemo?: boolean;
  cards: FlashcardRecord[];
}

export function FlashcardsWorkspace({
  documentId,
  documentTitle,
  initialSets,
}: {
  documentId: string;
  documentTitle: string;
  initialSets: FlashcardSetRecord[];
}) {
  const { pushToast } = useToast();
  const [sets, setSets] = useState<FlashcardSetRecord[]>(initialSets);
  const [activeSetId, setActiveSetId] = useState<string>(initialSets[0]?.id ?? "");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [count, setCount] = useState<10 | 20 | 30>(10);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [newSource, setNewSource] = useState("Page 1");

  const activeSet = useMemo(
    () => sets.find((s) => s.id === activeSetId) ?? sets[0],
    [sets, activeSetId]
  );

  const cards = activeSet?.cards ?? [];
  const currentCard = cards[index % Math.max(1, cards.length)];
  const dueToday = cards.filter((c) => new Date(c.nextReviewAt) <= new Date()).length;
  const mastered = cards.filter((c) => c.box >= 4).length;
  const masteryPct = cards.length > 0 ? Math.round((mastered / cards.length) * 100) : 0;

  // Laptop Keyboard Shortcuts: Spacebar (flip), Left/Right (prev/next), K (Know it), R (Review again)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (addOpen || cards.length === 0) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => (i + 1) % cards.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setFlipped(false);
        setIndex((i) => (i - 1 + cards.length) % cards.length);
      } else if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        void handleReview("know");
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        void handleReview("review_again");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addOpen, cards.length, currentCard?.id]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          documentId,
          count,
          difficulty,
          language,
        }),
      });
      const json = (await resp.json()) as { error?: string; set?: FlashcardSetRecord };
      if (!resp.ok || !json.set) {
        pushToast(json.error || "Failed to generate flashcards.", "error");
        return;
      }
      setSets((prev) => [json.set!, ...prev]);
      setActiveSetId(json.set.id);
      setIndex(0);
      setFlipped(false);
      pushToast(`Generated ${json.set.cards.length} flashcards.`, "success");
    } catch {
      pushToast("Network error generating flashcards.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (action: "know" | "review_again") => {
    if (!currentCard) return;
    const resp = await fetch("/api/ai/flashcards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: currentCard.id, action }),
    });
    const json = (await resp.json()) as { card?: FlashcardRecord };
    if (resp.ok && json.card) {
      setSets((prev) =>
        prev.map((s) => ({
          ...s,
          cards: s.cards.map((c) => (c.id === currentCard.id ? json.card! : c)),
        }))
      );
      setFlipped(false);
      setIndex((i) => (i + 1) % Math.max(1, cards.length));
      pushToast(
        action === "know" ? `Moved to Leitner Box ${json.card.box}` : "Scheduled for immediate review (Box 1)",
        action === "know" ? "success" : "info"
      );
    }
  };

  const handleShuffle = () => {
    if (!activeSet) return;
    const shuffled = [...activeSet.cards].sort(() => Math.random() - 0.5);
    setSets((prev) => prev.map((s) => (s.id === activeSet.id ? { ...s, cards: shuffled } : s)));
    setIndex(0);
    setFlipped(false);
    pushToast("Deck shuffled.", "info");
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSet) return;
    const resp = await fetch("/api/ai/flashcards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "manual",
        setId: activeSet.id,
        front: newFront,
        back: newBack,
        sourceRef: newSource,
      }),
    });
    const json = (await resp.json()) as { card?: FlashcardRecord; error?: string };
    if (resp.ok && json.card) {
      setSets((prev) =>
        prev.map((s) => (s.id === activeSet.id ? { ...s, cards: [...s.cards, json.card!] } : s))
      );
      setAddOpen(false);
      setNewFront("");
      setNewBack("");
      pushToast("Card added to deck.", "success");
    } else {
      pushToast(json.error || "Could not add card.", "error");
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    const resp = await fetch(`/api/ai/flashcards?cardId=${encodeURIComponent(cardId)}`, {
      method: "DELETE",
    });
    if (resp.ok) {
      setSets((prev) =>
        prev.map((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== cardId) }))
      );
      setIndex(0);
      pushToast("Flashcard deleted.", "info");
    }
  };

  const exportDeck = () => {
    if (!activeSet) return;
    const csv = [
      "Front,Back,LeitnerBox,Source",
      ...activeSet.cards.map(
        (c) => `"${c.front.replace(/"/g, '""')}","${c.back.replace(/"/g, '""')}",Box ${c.box},"${c.sourceRef}"`
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${documentTitle.toLowerCase().replace(/\s+/g, "-")}-flashcards.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const leitnerData = [1, 2, 3, 4, 5].map((b) => ({
    box: `Box ${b}`,
    due: cards.filter((c) => c.box === b && new Date(c.nextReviewAt) <= new Date()).length,
    scheduled: cards.filter((c) => c.box === b && new Date(c.nextReviewAt) > new Date()).length,
  }));

  const dueTimeline = [
    { day: "Today", cards: dueToday },
    { day: "+1d", cards: cards.filter((c) => c.box === 2).length },
    { day: "+3d", cards: cards.filter((c) => c.box === 3).length },
    { day: "+7d", cards: cards.filter((c) => c.box === 4).length },
    { day: "+14d", cards: cards.filter((c) => c.box === 5).length },
  ];

  const columns: DataColumn<FlashcardRecord>[] = [
    {
      key: "front",
      label: "Front",
      sortable: true,
      render: (r) => <span className="font-semibold text-white">{r.front}</span>,
    },
    {
      key: "back",
      label: "Back",
      render: (r) => <span className="text-[#A7B8D0] line-clamp-2">{r.back}</span>,
    },
    {
      key: "box",
      label: "Box",
      sortable: true,
      render: (r) => <Badge tone={r.box >= 4 ? "mint" : "pink"}>Box {r.box}</Badge>,
    },
    {
      key: "nextReviewAt",
      label: "Next Review",
      sortable: true,
      sortValue: (r) => new Date(r.nextReviewAt).getTime(),
      csvValue: (r) => new Date(r.nextReviewAt).toLocaleDateString(),
      render: (r) => (
        <span className="text-[#A7B8D0]">{new Date(r.nextReviewAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <button
          type="button"
          onClick={() => handleDeleteCard(r.id)}
          aria-label="Delete flashcard"
          className="text-[#A7B8D0] hover:text-[#E05263] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  const isUrdu = activeSet?.language === "ur";

  return (
    <div className="space-y-6">
      <Card accentTop="#F472B6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <Select
            label="Deck Size"
            value={String(count)}
            onChange={(e) => setCount(Number(e.target.value) as 10 | 20 | 30)}
            options={[
              { value: "10", label: "10 Cards" },
              { value: "20", label: "20 Cards" },
              { value: "30", label: "30 Cards" },
            ]}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
            options={[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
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
            Generate Deck
          </Button>
        </div>
      </Card>

      {currentCard && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="pink">{dueToday} due today</Badge>
              <Badge tone="mint">{mastered} mastered</Badge>
              <Badge tone="neutral" className="tabular-nums">
                Card {index + 1} of {cards.length}
              </Badge>
              <span className="hidden sm:inline text-[11px] text-[#A7B8D0]">
                Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-[#06142B] border border-[#193A65] text-white">Space</kbd> Flip ·{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-[#06142B] border border-[#193A65] text-white">←/→</kbd> Nav
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={handleShuffle} icon={<Shuffle className="h-3.5 w-3.5" />}>
                Shuffle
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setAddOpen(true)} icon={<Plus className="h-3.5 w-3.5" />}>
                Add Card
              </Button>
              <Button size="sm" variant="ghost" onClick={exportDeck} icon={<Download className="h-3.5 w-3.5" />}>
                Export CSV
              </Button>
            </div>
          </div>

          <ProgressBar value={index + 1} max={cards.length} color="#F472B6" />

          {/* 3D Interactive Flip Card */}
          <div className="perspective-1200">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label="Flip flashcard"
              className={cn(
                "relative w-full min-h-[250px] transition-transform duration-500 preserve-3d cursor-pointer text-start",
                flipped && "rotate-y-180"
              )}
            >
              {/* Front */}
              <div
                dir={isUrdu ? "rtl" : "ltr"}
                className={cn(
                  "absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-[#0B2042] to-[#06142B] border border-[#F472B6]/45 p-6 sm:p-10 flex flex-col justify-between shadow-cognito-glow",
                  isUrdu && "font-urdu"
                )}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="pink">Leitner Box {currentCard.box}</Badge>
                  <span className="text-xs text-[#A7B8D0] inline-flex items-center gap-1">
                    <RotateCw className="h-3.5 w-3.5" /> Tap card to flip
                  </span>
                </div>
                <p className="text-lg sm:text-2xl font-bold text-white text-center px-4">
                  {currentCard.front}
                </p>
                <div className="flex justify-between text-xs text-[#A7B8D0]">
                  <span>{currentCard.sourceRef}</span>
                  <span>Reviews: {currentCard.reviewCount}</span>
                </div>
              </div>

              {/* Back */}
              <div
                dir={isUrdu ? "rtl" : "ltr"}
                className={cn(
                  "absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-[#081A35] to-[#0B2042] border border-[#21D6A0]/60 p-6 sm:p-10 flex flex-col justify-between shadow-cognito-glow",
                  isUrdu && "font-urdu"
                )}
              >
                <div className="flex items-center justify-between">
                  <Badge tone="mint">Answer</Badge>
                  <Badge tone="blue">{currentCard.sourceRef}</Badge>
                </div>
                <p className="text-base sm:text-xl font-medium text-white text-center px-4 leading-relaxed">
                  {currentCard.back}
                </p>
                <div className="text-center text-xs text-[#A7B8D0]">Rate your recall below</div>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => handleReview("review_again")}
              icon={<RotateCcw className="h-4 w-4 text-[#FFB84D]" />}
            >
              Review Again (Box 1)
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => handleReview("know")}
              icon={<CheckCircle2 className="h-4 w-4" />}
            >
              Know It (Advance Box)
            </Button>
          </div>
        </div>
      )}

      {/* Section 9 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          title="Cards per Leitner Box"
          subtitle="Due vs scheduled spaced-repetition distribution"
          accentColor="#F472B6"
          empty={cards.length === 0}
        >
          <CognitoBarChart
            data={leitnerData}
            xKey="box"
            stacked
            bars={[
              { key: "due", name: "Due Today", color: "#F472B6" },
              { key: "scheduled", name: "Scheduled", color: "#8B5CF6" },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="Deck Mastery Ring"
          subtitle="Percentage of cards reaching Leitner Box 4–5"
          accentColor="#21D6A0"
          empty={cards.length === 0}
        >
          <div className="h-[220px] flex items-center justify-center">
            <ProgressRing
              value={masteryPct}
              size={140}
              strokeWidth={12}
              color="#F472B6"
              label={`${mastered} / ${cards.length} Mastered`}
              sublabel={`${dueToday} due today`}
            />
          </div>
        </ChartCard>

        <ChartCard
          title="Cards-Due Horizon"
          subtitle="Upcoming spaced-repetition review load"
          accentColor="#8B5CF6"
          empty={cards.length === 0}
        >
          <CognitoLineChart data={dueTimeline} xKey="day" yKey="cards" name="Cards Due" color="#F472B6" />
        </ChartCard>
      </div>

      <DataTable
        title="Deck Cards Inventory"
        subtitle="All cards in the active flashcard set with Leitner schedule"
        data={cards}
        columns={columns}
        csvFileName="cognito-flashcards.csv"
      />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Custom Flashcard">
        <form onSubmit={handleManualAdd} className="space-y-4">
          <Input label="Front Prompt" required value={newFront} onChange={(e) => setNewFront(e.target.value)} />
          <Input label="Back Answer" required value={newBack} onChange={(e) => setNewBack(e.target.value)} />
          <Input label="Source Reference" value={newSource} onChange={(e) => setNewSource(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Card
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
