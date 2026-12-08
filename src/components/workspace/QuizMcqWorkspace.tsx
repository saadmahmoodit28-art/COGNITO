"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Printer,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { ProgressBar, ProgressRing } from "@/components/ui/Feedback";
import {
  ChartCard,
  CognitoBarChart,
  CognitoDonutChart,
  CognitoLineChart,
  CognitoRadarChart,
} from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface QuizQuestionRecord {
  id: string;
  orderIndex: number;
  type: string;
  prompt: string;
  optionsJson: string;
  correctAnswer: string;
  explanation: string;
  topicTag: string;
  difficulty: string;
  sourceRef: string;
}

export interface QuizAttemptRecord {
  id: string;
  quizId: string;
  mode: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  durationSec: number;
  answersJson: string;
  weakTopicsJson: string;
  createdAt: string | Date;
  quiz?: {
    title: string;
    mode: string;
    difficulty: string;
    document?: { title: string };
  };
}

export interface QuizRecord {
  id: string;
  documentId: string;
  title: string;
  mode: string;
  difficulty: string;
  questionCount: number;
  timeLimitSec: number | null;
  language: string;
  questions: QuizQuestionRecord[];
  attempts: QuizAttemptRecord[];
}

interface GradedRow {
  questionId: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  aiReasoning?: string;
  topicTag: string;
  sourceRef: string;
}

export function QuizMcqWorkspace({
  documents,
  defaultDocumentId,
  initialQuizzes,
  initialAttempts,
  fixedMode,
}: {
  documents: Array<{ id: string; title: string; language: string }>;
  defaultDocumentId: string;
  initialQuizzes: QuizRecord[];
  initialAttempts: QuizAttemptRecord[];
  fixedMode?: "QUIZ" | "MCQ";
}) {
  const { pushToast } = useToast();
  const [mode, setMode] = useState<"QUIZ" | "MCQ">(fixedMode ?? "QUIZ");
  const [docId, setDocId] = useState<string>(defaultDocumentId);
  const [quizzes, setQuizzes] = useState<QuizRecord[]>(initialQuizzes);
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>(initialAttempts);

  const filteredQuizzes = useMemo(
    () => quizzes.filter((q) => q.mode === mode),
    [quizzes, mode]
  );

  const [activeQuizId, setActiveQuizId] = useState<string>(
    initialQuizzes.find((q) => q.mode === (fixedMode ?? "QUIZ"))?.id ?? ""
  );

  const activeQuiz = useMemo(
    () => filteredQuizzes.find((q) => q.id === activeQuizId) ?? filteredQuizzes[0],
    [filteredQuizzes, activeQuizId]
  );

  // Generation settings
  const [count, setCount] = useState<5 | 10 | 15 | 20>(5);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [studyMode, setStudyMode] = useState<"PRACTICE" | "EXAM">("PRACTICE");
  const [timerMin, setTimerMin] = useState<number>(0);
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [generating, setGenerating] = useState(false);

  // Runner state
  const [stage, setStage] = useState<"setup" | "taking" | "results">("setup");
  const [questionPool, setQuestionPool] = useState<QuizQuestionRecord[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [practiceChecked, setPracticeChecked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [resultRows, setResultRows] = useState<GradedRow[]>([]);
  const [lastScore, setLastScore] = useState<number>(0);
  const [weakTopics, setWeakTopics] = useState<string[]>([]);
  const [printWithAnswers, setPrintWithAnswers] = useState(true);

  useEffect(() => {
    if (stage !== "taking") return;
    const id = setInterval(() => {
      setElapsedSec((s) => s + 1);
      setSecondsLeft((rem) => {
        if (rem === null) return null;
        if (rem <= 1) {
          clearInterval(id);
          return 0;
        }
        return rem - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === "taking" && secondsLeft === 0 && !submitting) {
      void handleSubmitQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage]);

  // Laptop Keyboard Shortcuts during quiz/MCQ: 1-4 for options A-D, Left/Right arrows for prev/next question
  useEffect(() => {
    if (stage !== "taking") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const q = questionPool[stepIdx];
      if (!q) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        setStepIdx((i) => Math.min(questionPool.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setStepIdx((i) => Math.max(0, i - 1));
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        try {
          const opts = JSON.parse(q.optionsJson) as string[];
          const picked = opts[Number(e.key) - 1];
          if (picked && !practiceChecked[q.id]) {
            setAnswers((prev) => ({ ...prev, [q.id]: picked }));
            if (studyMode === "PRACTICE") {
              setPracticeChecked((prev) => ({ ...prev, [q.id]: true }));
            }
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, questionPool, stepIdx, practiceChecked, studyMode]);

  const handleGenerate = async () => {
    if (!docId) {
      pushToast("Please select a document first.", "error");
      return;
    }
    setGenerating(true);
    try {
      const resp = await fetch("/api/ai/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: docId,
          mode,
          count,
          difficulty,
          timeLimitSec: timerMin > 0 ? timerMin * 60 : null,
          language,
        }),
      });
      const json = (await resp.json()) as { error?: string; quiz?: QuizRecord };
      if (!resp.ok || !json.quiz) {
        pushToast(json.error || "Could not generate questions.", "error");
        return;
      }
      setQuizzes((prev) => [json.quiz!, ...prev]);
      setActiveQuizId(json.quiz.id);
      startQuiz(json.quiz);
      pushToast(`Generated ${json.quiz.questions.length} ${mode} questions.`, "success");
    } catch {
      pushToast("Network error generating quiz.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const startQuiz = (quiz: QuizRecord, subset?: QuizQuestionRecord[]) => {
    const pool = subset ?? quiz.questions;
    if (pool.length === 0) return;
    setQuestionPool(pool);
    setStepIdx(0);
    setAnswers({});
    setPracticeChecked({});
    setElapsedSec(0);
    setSecondsLeft(timerMin > 0 ? timerMin * 60 : quiz.timeLimitSec);
    setStage("taking");
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setSubmitting(true);
    try {
      const resp = await fetch("/api/ai/quiz", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: activeQuiz.id,
          mode: studyMode,
          durationSec: elapsedSec,
          answers: questionPool.map((q) => ({
            questionId: q.id,
            userAnswer: answers[q.id] ?? "",
          })),
        }),
      });
      const json = (await resp.json()) as {
        attempt?: QuizAttemptRecord;
        gradedRows?: GradedRow[];
        weakTopics?: string[];
        error?: string;
      };
      if (!resp.ok || !json.attempt) {
        pushToast(json.error || "Grading failed.", "error");
        return;
      }

      const poolIds = new Set(questionPool.map((q) => q.id));
      const rows = (json.gradedRows ?? []).filter((r) => poolIds.has(r.questionId));
      const correct = rows.filter((r) => r.isCorrect).length;
      const pct = rows.length > 0 ? Math.round((correct / rows.length) * 100) : json.attempt.score;

      setResultRows(rows);
      setLastScore(pct);
      setWeakTopics(json.weakTopics ?? []);
      setAttempts((prev) => [
        {
          ...json.attempt!,
          quiz: { title: activeQuiz.title, mode: activeQuiz.mode, difficulty: activeQuiz.difficulty },
        },
        ...prev,
      ]);
      setStage("results");
    } finally {
      setSubmitting(false);
    }
  };

  const retryWrongOnly = () => {
    if (!activeQuiz) return;
    const wrongIds = new Set(resultRows.filter((r) => !r.isCorrect).map((r) => r.questionId));
    const subset = activeQuiz.questions.filter((q) => wrongIds.has(q.id));
    if (subset.length === 0) return;
    startQuiz(activeQuiz, subset);
  };

  const currentQ = questionPool[stepIdx];
  const currentOptions = useMemo(() => {
    if (!currentQ) return [];
    try {
      return JSON.parse(currentQ.optionsJson) as string[];
    } catch {
      return [];
    }
  }, [currentQ]);

  const isUrdu = activeQuiz?.language === "ur";
  const accentColor = mode === "MCQ" ? "#FF8A3D" : "#FFB84D";

  // Section 9 Analytics Charts
  const modeAttempts = attempts.filter((a) => !a.quiz || a.quiz.mode === mode);
  const scoreTrendData = [...modeAttempts]
    .reverse()
    .slice(-10)
    .map((a, idx) => ({ name: `#${idx + 1}`, score: a.score }));

  const topicAccuracyData = useMemo(() => {
    const map = new Map<string, { c: number; t: number }>();
    for (const att of attempts) {
      try {
        const rows = JSON.parse(att.answersJson) as Array<{ topicTag?: string; isCorrect?: boolean }>;
        for (const r of rows) {
          const k = r.topicTag || "General";
          const cur = map.get(k) ?? { c: 0, t: 0 };
          cur.t += 1;
          if (r.isCorrect) cur.c += 1;
          map.set(k, cur);
        }
      } catch {
        // skip
      }
    }
    return [...map.entries()].map(([topic, s]) => ({
      topic: topic.slice(0, 16),
      accuracy: s.t > 0 ? Math.round((s.c / s.t) * 100) : 0,
    }));
  }, [attempts]);

  const activeQuestions = activeQuiz?.questions ?? [];
  const typeDonut = ["MCQ", "TRUE_FALSE", "FILL_BLANK", "SHORT_ANSWER"]
    .map((t) => ({ name: t.replace("_", " "), value: activeQuestions.filter((q) => q.type === t).length }))
    .filter((d) => d.value > 0);

  const diffDonut = ["easy", "medium", "hard"]
    .map((d) => ({ name: d.toUpperCase(), value: activeQuestions.filter((q) => q.difficulty === d).length }))
    .filter((d) => d.value > 0);

  const attemptCols: DataColumn<QuizAttemptRecord>[] = [
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      sortValue: (r) => new Date(r.createdAt).getTime(),
      csvValue: (r) => new Date(r.createdAt).toLocaleDateString(),
      render: (r) => <span className="text-[#A7B8D0]">{new Date(r.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: "title",
      label: "Document / Quiz",
      sortable: true,
      sortValue: (r) => r.quiz?.title || "Quiz",
      render: (r) => <span className="font-semibold text-white">{r.quiz?.title || "Quiz"}</span>,
    },
    {
      key: "score",
      label: "Score",
      sortable: true,
      render: (r) => (
        <Badge tone={r.score >= 75 ? "mint" : r.score >= 50 ? "amber" : "error"}>{r.score}%</Badge>
      ),
    },
    {
      key: "durationSec",
      label: "Time",
      sortable: true,
      render: (r) => <span className="text-[#A7B8D0]">{r.durationSec}s</span>,
    },
    {
      key: "difficulty",
      label: "Difficulty",
      render: (r) => <Badge tone="orange">{r.quiz?.difficulty || "medium"}</Badge>,
    },
  ];

  const reviewCols: DataColumn<GradedRow>[] = [
    {
      key: "prompt",
      label: "Question",
      render: (r) => <span className="font-medium text-white line-clamp-2">{r.prompt}</span>,
    },
    {
      key: "userAnswer",
      label: "Your Answer",
      render: (r) => <span className="text-[#A7B8D0]">{r.userAnswer}</span>,
    },
    {
      key: "correctAnswer",
      label: "Correct Answer",
      render: (r) => <span className="text-[#21D6A0] font-semibold">{r.correctAnswer}</span>,
    },
    {
      key: "isCorrect",
      label: "Result",
      render: (r) => (
        <Badge tone={r.isCorrect ? "mint" : "error"}>{r.isCorrect ? "Passed" : "Failed"}</Badge>
      ),
    },
  ];

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      {/* Mode Switch (when on /quiz page) */}
      {!fixedMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="inline-flex rounded-2xl bg-[#06142B] border border-[#193A65] p-1.5">
            {(["QUIZ", "MCQ"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setStage("setup");
                }}
                className={cn(
                  "rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                  mode === m
                    ? "bg-gradient-to-r from-[#FFB84D] to-[#FF8A3D] text-[#020817]"
                    : "text-[#A7B8D0] hover:text-white"
                )}
              >
                {m === "QUIZ" ? "Mixed Quiz Mode" : "Dedicated MCQ Mode (A–D)"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Setup Card */}
      {stage === "setup" && (
        <Card accentTop={accentColor} className="space-y-5 no-print">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Select
              label="Source Document"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              options={documents.map((d) => ({ value: d.id, label: d.title }))}
            />
            <Select
              label="Question Count"
              value={String(count)}
              onChange={(e) => setCount(Number(e.target.value) as 5 | 10 | 15 | 20)}
              options={[
                { value: "5", label: "5 Questions" },
                { value: "10", label: "10 Questions" },
                { value: "15", label: "15 Questions" },
                { value: "20", label: "20 Questions" },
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
              label="Evaluation Mode"
              value={studyMode}
              onChange={(e) => setStudyMode(e.target.value as "PRACTICE" | "EXAM")}
              options={[
                { value: "PRACTICE", label: "Practice Mode (Instant Feedback)" },
                { value: "EXAM", label: "Exam Mode (Results at End)" },
              ]}
            />
            <Select
              label="Optional Timer"
              value={String(timerMin)}
              onChange={(e) => setTimerMin(Number(e.target.value))}
              options={[
                { value: "0", label: "No Timer" },
                { value: "3", label: "3 Minutes" },
                { value: "5", label: "5 Minutes" },
                { value: "10", label: "10 Minutes" },
              ]}
            />
            <Select
              label="Output Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as "en" | "ur")}
              options={[
                { value: "en", label: "English" },
                { value: "ur", label: "Urdu — اردو" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#193A65]">
            <div className="flex flex-wrap items-center gap-3">
              {filteredQuizzes.length > 0 && (
                <>
                  <Select
                    value={activeQuiz?.id ?? ""}
                    onChange={(e) => setActiveQuizId(e.target.value)}
                    options={filteredQuizzes.map((q) => ({
                      value: q.id,
                      label: `${q.title} (${q.questions.length} Qs)`,
                    }))}
                  />
                  {activeQuiz && (
                    <Button type="button" variant="secondary" onClick={() => startQuiz(activeQuiz)} icon={<ArrowRight className="h-4 w-4" />}>
                      Launch Selected Set
                    </Button>
                  )}
                </>
              )}
            </div>

            <Button type="button" variant="signature" loading={generating} onClick={handleGenerate} icon={<Sparkles className="h-4 w-4" />}>
              Generate New {mode === "MCQ" ? "MCQ Set" : "Quiz"}
            </Button>
          </div>
        </Card>
      )}

      {/* Taking Quiz / MCQ Runner */}
      {stage === "taking" && currentQ && (
        <Card accentTop={accentColor} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber" className="tabular-nums">
                Question {stepIdx + 1} / {questionPool.length}
              </Badge>
              <Badge tone="blue">{currentQ.type.replace("_", " ")}</Badge>
              <Badge tone="neutral">{currentQ.topicTag}</Badge>
              <span className="hidden sm:inline text-[11px] text-[#A7B8D0]">
                Keys <kbd className="px-1 py-0.5 rounded bg-[#06142B] border border-[#193A65] text-white">1–4</kbd> ·{" "}
                <kbd className="px-1 py-0.5 rounded bg-[#06142B] border border-[#193A65] text-white">←/→</kbd>
              </span>
            </div>
            <div className="flex items-center gap-3">
              {secondsLeft !== null && (
                <Badge tone={secondsLeft < 30 ? "error" : "cyan"} className="tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> {formatTimer(secondsLeft)}
                </Badge>
              )}
              <Button size="sm" variant="ghost" onClick={() => setStage("setup")}>
                Exit
              </Button>
            </div>
          </div>

          <ProgressBar value={stepIdx + 1} max={questionPool.length} color={accentColor} />

          <div dir={isUrdu ? "rtl" : "ltr"} className={cn("space-y-4", isUrdu && "font-urdu")}>
            <h3 className="text-base sm:text-xl font-bold text-white leading-relaxed">
              {currentQ.prompt}
            </h3>

            {currentOptions.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5">
                {currentOptions.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const chosen = answers[currentQ.id] === opt;
                  const checked = practiceChecked[currentQ.id];
                  const isCorrectOpt = opt.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(checked)}
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }));
                        if (studyMode === "PRACTICE") {
                          setPracticeChecked((prev) => ({ ...prev, [currentQ.id]: true }));
                        }
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-4 text-start text-sm transition-all cursor-pointer",
                        !checked && chosen && "border-[#00D9FF] bg-[#147BFF]/20 text-white",
                        !checked && !chosen && "border-[#193A65] bg-[#06142B] text-[#A7B8D0] hover:border-[#147BFF] hover:text-white",
                        checked && isCorrectOpt && "border-[#21D6A0] bg-[#21D6A0]/15 text-white",
                        checked && chosen && !isCorrectOpt && "border-[#E05263] bg-[#E05263]/15 text-white"
                      )}
                    >
                      <span className="h-7 w-7 rounded-lg bg-[#0B2042] border border-[#193A65] flex items-center justify-center text-xs font-bold shrink-0">
                        {letter}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <Input
                  label="Your Answer"
                  value={answers[currentQ.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))}
                  placeholder="Type your grounded answer..."
                />
                {studyMode === "PRACTICE" && !practiceChecked[currentQ.id] && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setPracticeChecked((prev) => ({ ...prev, [currentQ.id]: true }))}
                  >
                    Check Explanation
                  </Button>
                )}
              </div>
            )}

            {studyMode === "PRACTICE" && practiceChecked[currentQ.id] && (
              <div className="rounded-xl bg-[#06142B] border border-[#21D6A0]/50 p-4 text-xs sm:text-sm space-y-1.5">
                <p className="font-bold text-[#21D6A0]">
                  Correct Answer: {currentQ.correctAnswer} ({currentQ.sourceRef})
                </p>
                <p className="text-[#A7B8D0]">{currentQ.explanation}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#193A65]">
            <Button
              type="button"
              variant="secondary"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            {stepIdx < questionPool.length - 1 ? (
              <Button type="button" variant="primary" onClick={() => setStepIdx((i) => i + 1)}>
                Next Question
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                loading={submitting}
                onClick={handleSubmitQuiz}
                icon={<Trophy className="h-4 w-4" />}
              >
                Finish &amp; Grade
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Results View */}
      {stage === "results" && (
        <div className="space-y-6">
          <Card accentTop={accentColor} className="p-6 no-print">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <ProgressRing
                  value={lastScore}
                  size={112}
                  strokeWidth={10}
                  color={lastScore >= 70 ? "#21D6A0" : "#FFB84D"}
                  label="Final Score"
                  sublabel={`${resultRows.filter((r) => r.isCorrect).length}/${resultRows.length} correct`}
                />
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-white">
                    {lastScore >= 80 ? "Outstanding Mastery!" : lastScore >= 50 ? "Solid Progress" : "Keep Reviewing"}
                  </h3>
                  <p className="text-xs text-[#A7B8D0]">Completed in {elapsedSec} seconds · {studyMode} mode</p>
                  {weakTopics.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-xs text-[#FFB84D] font-semibold">Weak topics:</span>
                      {weakTopics.map((wt) => (
                        <Badge key={wt} tone="amber">
                          {wt}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {resultRows.some((r) => !r.isCorrect) && (
                  <Button variant="secondary" onClick={retryWrongOnly} icon={<RotateCcw className="h-4 w-4" />}>
                    Retry Wrong Questions
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => {
                    setPrintWithAnswers(false);
                    setTimeout(() => window.print(), 100);
                  }}
                  icon={<Printer className="h-4 w-4" />}
                >
                  A4 Questions Only
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setPrintWithAnswers(true);
                    setTimeout(() => window.print(), 100);
                  }}
                  icon={<Printer className="h-4 w-4" />}
                >
                  A4 With Answer Key
                </Button>
                <Button variant="primary" onClick={() => setStage("setup")}>
                  New Session
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {resultRows.map((row, idx) => (
              <Card key={row.questionId} className="print-card space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-white">
                    {idx + 1}. {row.prompt}
                  </p>
                  <Badge tone={row.isCorrect ? "mint" : "error"} className="no-print shrink-0">
                    {row.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3 w-3" /> Incorrect
                      </>
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-[#A7B8D0]">Your answer: {row.userAnswer}</p>
                {printWithAnswers && (
                  <div className="pt-2 border-t border-[#193A65] text-xs space-y-1">
                    <p className="text-[#21D6A0] font-semibold">
                      Model Answer: {row.correctAnswer} ({row.sourceRef})
                    </p>
                    <p className="text-[#A7B8D0]">{row.aiReasoning || row.explanation}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {mode === "MCQ" && (
            <div className="no-print">
              <DataTable
                title="MCQ Attempt Review Table"
                data={resultRows.map((r) => ({ ...r, id: r.questionId }))}
                columns={reviewCols}
                csvFileName="cognito-mcq-review.csv"
              />
            </div>
          )}
        </div>
      )}

      {/* Section 9 Charts & Past Attempts Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 no-print">
        <ChartCard
          title={mode === "MCQ" ? "Score per Attempt" : "Score Trend"}
          subtitle="Historical quiz percentage progression"
          accentColor={accentColor}
          empty={scoreTrendData.length === 0}
        >
          {mode === "MCQ" ? (
            <CognitoBarChart
              data={scoreTrendData}
              xKey="name"
              bars={[{ key: "score", name: "Score %", color: "#FF8A3D" }]}
            />
          ) : (
            <CognitoLineChart data={scoreTrendData} xKey="name" yKey="score" name="Score %" color="#FFB84D" />
          )}
        </ChartCard>

        <ChartCard
          title="Accuracy by Topic"
          subtitle="Performance across extracted document subjects"
          accentColor={accentColor}
          empty={topicAccuracyData.length === 0}
        >
          {mode === "MCQ" ? (
            <CognitoBarChart
              data={topicAccuracyData}
              xKey="topic"
              layout="vertical"
              bars={[{ key: "accuracy", name: "Accuracy %", color: "#FF8A3D" }]}
            />
          ) : (
            <CognitoRadarChart data={topicAccuracyData} angleKey="topic" valueKey="accuracy" color="#FFB84D" />
          )}
        </ChartCard>

        <ChartCard
          title={mode === "MCQ" ? "Difficulty Split" : "Question-Type Split"}
          subtitle="Distribution in the active question bank"
          accentColor={accentColor}
          empty={activeQuestions.length === 0}
        >
          <CognitoDonutChart
            data={mode === "MCQ" ? diffDonut : typeDonut}
            centerLabel="Questions"
            centerValue={activeQuestions.length}
          />
        </ChartCard>
      </div>

      <div className="no-print">
        <DataTable
          title="Past Attempts"
          subtitle="Recorded quiz and MCQ exam attempts scoped to your account"
          data={modeAttempts}
          columns={attemptCols}
          csvFileName="cognito-quiz-attempts.csv"
        />
      </div>
    </div>
  );
}
