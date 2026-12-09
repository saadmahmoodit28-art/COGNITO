"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  Volume2,
  Layers,
  CheckSquare,
  HelpCircle,
  BotMessageSquare,
  Play,
  Pause,
  RotateCw,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileCheck2,
  Flame,
  Eye,
  EyeOff,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

type DemoTab = "voice" | "flashcards" | "mcq" | "qa" | "tutor";

const DEMO_TABS: Array<{
  id: DemoTab;
  label: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "voice", label: "Voice", accent: "#00D9FF", icon: Volume2 },
  { id: "flashcards", label: "Flashcards", accent: "#F472B6", icon: Layers },
  { id: "mcq", label: "MCQ Exam", accent: "#FF8A3D", icon: CheckSquare },
  { id: "qa", label: "Q&A", accent: "#8B5CF6", icon: HelpCircle },
  { id: "tutor", label: "AI Tutor", accent: "#147BFF", icon: BotMessageSquare },
];

const VOICE_SENTENCES = {
  en: [
    "Quantum bits exist in coherent superposition across basis states |0⟩ and |1⟩.",
    "Entanglement links spatially separated qubits so measurement correlates instantaneously.",
    "Source verified from Section 1.2 · Quantum Computing & Neural Architectures [Page 1].",
  ],
  ur: [
    "کوانٹم بٹس ایک ہی وقت میں دو بنیادی حالتوں کے سپرپوزیشن میں رہ سکتے ہیں۔",
    "مصنوعی ذہانت کے جدید نیورل ماڈلز دستاویز کے ہر صفحے سے براہِ راست حوالہ دیتے ہیں۔",
    "مآخذ کی تصدیق: سائنسی تحقیق اور مصنوعی ذہانت [صفحہ 1]۔",
  ],
} as const;

const WAVE_HEIGHTS = [16, 28, 40, 22, 34, 44, 24, 38, 18, 30, 42, 26, 36, 46, 28, 34, 20, 32, 40, 24];

export function HeroInteractiveStage({ isUrduUi }: { isUrduUi: boolean }) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<DemoTab>("voice");
  const [voiceLang, setVoiceLang] = useState<"en" | "ur">("en");
  const [playing, setPlaying] = useState(false);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [leitnerBox, setLeitnerBox] = useState(4);
  const [selectedMcq, setSelectedMcq] = useState<number | null>(1);
  const [revealQa, setRevealQa] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 170,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 170,
    damping: 22,
  });

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSentenceIdx((prev) => (prev + 1) % VOICE_SENTENCES[voiceLang].length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [playing, voiceLang]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const currentTabMeta = DEMO_TABS.find((t) => t.id === activeTab) ?? {
    id: "voice" as const,
    label: "Voice",
    accent: "#00D9FF",
    icon: Volume2,
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full py-4 sm:py-6 perspective-1200 select-none"
      aria-label="Interactive COGNITO 3D Workspace Preview"
    >
      {/* Neon holographic aura behind the 3D window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-[#EC4899]/20 via-[#147BFF]/25 to-[#00D9FF]/25 blur-3xl opacity-80"
      />

      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="relative"
      >
        {/* Main Elevated 3D Dark Navy Stage Card */}
        <div className="relative rounded-2xl bg-[#0B2042]/95 border border-[#193A65] shadow-[0_24px_70px_-12px_rgba(23,107,255,0.42)] backdrop-blur-xl overflow-hidden">
          {/* Signature Neon Accent Line */}
          <div className="h-1 w-full bg-cognito-signature" />

          {/* Simulated Desktop App Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#081A35] border-b border-[#193A65]">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Official brand medallion blends seamlessly into dark navy */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cognito-logo.jpg"
                alt="COGNITO Neural Emblem"
                className="h-8 w-8 rounded-lg object-cover ring-1 ring-[#00D9FF]/45 shadow-[0_0_12px_rgba(0,217,255,0.3)] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate">
                  {isUrduUi ? "سائنسی دستاویز و کوانٹم تجزیہ" : "Quantum & Neural Studio.pdf"}
                </p>
                <p className="text-[10px] text-[#A7B8D0]">
                  Split-Pane 42/58 · {isUrduUi ? "دستاویز سے تصدیق شدہ" : "100% Document-Grounded"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Badge tone="cyan" className="text-[10px]">
                {currentTabMeta.label} Live
              </Badge>
            </div>
          </div>

          {/* Interactive 5-Engine Switcher */}
          <div
            role="tablist"
            aria-label="Interactive Engine Preview Tabs"
            className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 bg-[#06142B] border-b border-[#193A65]"
          >
            {DEMO_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all border",
                    isActive
                      ? "bg-[#147BFF]/20 text-[#00D9FF] border-[#00D9FF]/50 shadow-[0_0_14px_rgba(20,123,255,0.28)]"
                      : "bg-[#081A35] text-[#A7B8D0] border-[#193A65] hover:text-white hover:border-[#147BFF]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage Viewport */}
          <div className="p-4 sm:p-5 min-h-[296px] flex flex-col justify-between bg-[#0B2042]">
            {activeTab === "voice" && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-[#06142B] border border-[#193A65] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceLang("en");
                        setSentenceIdx(0);
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-colors",
                        voiceLang === "en" ? "bg-[#147BFF] text-white shadow-sm" : "text-[#A7B8D0] hover:text-white"
                      )}
                    >
                      en-US Neural
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceLang("ur");
                        setSentenceIdx(0);
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-colors",
                        voiceLang === "ur" ? "bg-[#00D9FF]/20 text-[#00D9FF]" : "text-[#A7B8D0] hover:text-white"
                      )}
                    >
                      ur-PK اردو
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-cognito-signature px-3 py-1.5 text-[11px] font-bold text-white shadow-[0_0_16px_rgba(20,123,255,0.4)] hover:opacity-95"
                  >
                    {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{playing ? "Pause Audio" : "Play Preview"}</span>
                  </button>
                </div>

                {/* Live Signature Gradient Waveform */}
                <div className="rounded-xl bg-[#06142B] border border-[#193A65] px-3 py-2.5 flex items-center justify-between gap-1 h-16">
                  {WAVE_HEIGHTS.map((h, i) => {
                    const activeBar = playing && (i % 3 === sentenceIdx % 3 || i < 9);
                    return (
                      <div
                        key={i}
                        className={cn(
                          "flex-1 rounded-full transition-all duration-300",
                          activeBar ? "bg-cognito-signature opacity-100" : "bg-[#193A65]"
                        )}
                        style={{
                          height: `${playing ? Math.max(12, ((h + sentenceIdx * 9 + i * 3) % 42) + 8) : h}px`,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Highlighted Sentence Synchronization */}
                <div
                  dir={voiceLang === "ur" ? "rtl" : "ltr"}
                  className="space-y-1.5 rounded-xl bg-[#06142B] border border-[#193A65] p-3"
                >
                  {VOICE_SENTENCES[voiceLang].map((line, idx) => (
                    <button
                      key={line}
                      type="button"
                      onClick={() => setSentenceIdx(idx)}
                      className={cn(
                        "w-full text-start cursor-pointer rounded-lg px-2.5 py-1 text-xs transition-all block",
                        voiceLang === "ur" && "font-urdu text-[13px]",
                        sentenceIdx === idx
                          ? "bg-[#147BFF]/20 text-[#00D9FF] font-semibold border border-[#00D9FF]/40"
                          : "text-[#A7B8D0] hover:text-white border border-transparent"
                      )}
                    >
                      {line}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "flashcards" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#F472B6]">
                    Leitner Box {leitnerBox} · Spaced Repetition
                  </span>
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#06142B] border border-[#193A65] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#147BFF]"
                  >
                    <RotateCw className="h-3 w-3 text-[#F472B6]" />
                    Flip 3D Card
                  </button>
                </div>

                <div className="perspective-1200 h-44">
                  <div
                    className={cn(
                      "relative h-full w-full duration-500 preserve-3d transition-transform",
                      flipped && "rotate-y-180"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setFlipped(true)}
                      className="absolute inset-0 w-full h-full text-left backface-hidden rounded-2xl bg-gradient-to-br from-[#081A35] to-[#132952] border-2 border-[#F472B6]/45 p-5 flex flex-col justify-between shadow-[0_0_24px_rgba(244,114,182,0.16)] hover:border-[#F472B6]"
                    >
                      <Badge tone="pink" className="self-start text-[10px]">
                        FRONT · TERM PROMPT
                      </Badge>
                      <p className="text-base font-bold text-white text-center w-full">
                        How do Variational Quantum Circuits (VQCs) mirror classical neural layers?
                      </p>
                      <p className="text-[11px] text-[#A7B8D0] text-center w-full">
                        Click card or Flip button to reveal answer · Page 2
                      </p>
                    </button>

                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-[#081A35] to-[#0E2B57] border-2 border-[#00D9FF]/50 p-5 flex flex-col justify-between shadow-[0_0_24px_rgba(0,217,255,0.2)]">
                      <div className="flex items-center justify-between w-full">
                        <Badge tone="cyan" className="text-[10px]">
                          BACK · SOURCE ANSWER
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setFlipped(false)}
                          className="text-[11px] font-semibold text-[#00D9FF] hover:underline"
                        >
                          Back to front
                        </button>
                      </div>
                      <p className="text-sm font-medium text-white text-center leading-relaxed">
                        Parameterized Rx/Ry rotation gates paired with CNOT entanglers act as trainable weights updated iteratively by classical optimizers.
                      </p>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setLeitnerBox((b) => Math.max(1, b - 1))}
                          className="rounded-lg bg-[#FFB84D]/15 border border-[#FFB84D]/40 px-2.5 py-1 text-[11px] font-semibold text-[#FFCE7A] hover:bg-[#FFB84D]/25"
                        >
                          Review Again
                        </button>
                        <button
                          type="button"
                          onClick={() => setLeitnerBox((b) => Math.min(5, b + 1))}
                          className="rounded-lg bg-[#21D6A0]/15 border border-[#21D6A0]/40 px-2.5 py-1 text-[11px] font-semibold text-[#4BE7B8] hover:bg-[#21D6A0]/25"
                        >
                          Know It (Box {leitnerBox})
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "mcq" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone="orange" className="text-[10px]">
                    EXAM MCQ · TOPIC: QUANTUM ML
                  </Badge>
                  <span className="text-[11px] font-mono text-[#A7B8D0]">Source: [Page 2]</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white">
                  Which gate combination creates entanglement between two qubits in a Variational Quantum Circuit?
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    "A. Identity (I) + Phase shift only",
                    "B. Hadamard + CNOT entangler gate",
                    "C. Classical NAND + NOT cascade",
                    "D. Uncoupled single-qubit Rx gates",
                  ].map((opt, idx) => {
                    const chosen = selectedMcq === idx;
                    const isCorrect = idx === 1;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedMcq(idx)}
                        className={cn(
                          "w-full text-left rounded-xl px-3 py-2 text-xs font-medium border flex items-center justify-between transition-all",
                          chosen && isCorrect
                            ? "bg-[#21D6A0]/15 border-[#21D6A0]/60 text-[#4BE7B8] font-semibold"
                            : chosen && !isCorrect
                              ? "bg-[#E05263]/15 border-[#E05263]/60 text-[#F28C99]"
                              : "bg-[#06142B] border-[#193A65] text-white hover:border-[#147BFF]"
                        )}
                      >
                        <span>{opt}</span>
                        {chosen && isCorrect && <CheckCircle2 className="h-4 w-4 text-[#21D6A0]" />}
                        {chosen && !isCorrect && <XCircle className="h-4 w-4 text-[#E05263]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "qa" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone="violet" className="text-[10px]">
                    CONCEPTUAL Q&amp;A · PAGE 2 CITATION
                  </Badge>
                  <button
                    type="button"
                    onClick={() => setRevealQa((r) => !r)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#147BFF]/20 border border-[#00D9FF]/40 px-2.5 py-1 text-[11px] font-semibold text-[#00D9FF]"
                  >
                    {revealQa ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {revealQa ? "Hide Answer" : "Reveal Model Answer"}
                  </button>
                </div>

                <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-3.5 space-y-2">
                  <p className="text-xs font-bold text-white">
                    Q: Why must every COGNITO output include an explicit source page or section tag?
                  </p>
                  {revealQa ? (
                    <p className="text-xs text-[#A7B8D0] bg-[#081A35] rounded-lg border border-[#21D6A0]/40 p-2.5 leading-relaxed">
                      Source chunk IDs trace every generated summary, flashcard, MCQ, and tutor reply directly to uploaded text chunks, preventing unsupported claims.
                    </p>
                  ) : (
                    <p className="text-xs text-[#A7B8D0] italic">
                      Model answer stays hidden for active recall until you click Reveal Model Answer.
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-[#21D6A0]/10 border border-[#21D6A0]/35 p-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#4BE7B8]">
                    Bullet Summary Ready · 3 Key Terms Extracted
                  </span>
                  <span className="text-[10px] font-mono text-[#21D6A0]">Zod Validated</span>
                </div>
              </div>
            )}

            {activeTab === "tutor" && (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-[#06142B] border border-[#193A65] px-3 py-2 text-xs text-white self-end">
                  Summarize how COGNITO handles mixed English &amp; Urdu study notes.
                </div>
                <div className="rounded-xl bg-[#147BFF]/15 border border-[#147BFF]/40 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#00D9FF]">
                    <Sparkles className="h-3.5 w-3.5" />
                    COGNITO AI Tutor · Grounded Reply
                  </div>
                  <p className="text-xs text-white leading-relaxed">
                    Uploaded PDF, DOCX, PPTX, and TXT sections are script-detected automatically, switched to right-to-left Nastaliq typography when Urdu dominates, and narrated with neural voices.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="cyan" className="text-[10px]">
                      Cited: Chunk #1 (p. 1)
                    </Badge>
                    <Badge tone="mint" className="text-[10px]">
                      100% Grounded
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Interactive Telemetry Bar inside 3D Window */}
            <div className="mt-4 pt-3 border-t border-[#193A65] flex items-center justify-between text-[11px] text-[#A7B8D0]">
              <span>Active Engine: {currentTabMeta.label}</span>
              <span className="font-mono text-[#00D9FF]">Shortcut: Space · 1–4 · Ctrl+K</span>
            </div>
          </div>
        </div>

        {/* 3D Parallax Floating Depth Badges */}
        <div
          style={prefersReduced ? undefined : { transform: "translateZ(36px)" }}
          className="hidden sm:flex items-center gap-2 rounded-xl bg-[#081A35]/95 backdrop-blur-md border border-[#193A65] shadow-[0_12px_30px_rgba(0,217,255,0.22)] px-3 py-2 absolute -top-3 -right-3"
        >
          <span className="h-6 w-6 rounded-lg bg-[#21D6A0]/15 border border-[#21D6A0]/40 flex items-center justify-center text-[#21D6A0]">
            <FileCheck2 className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[10px] font-bold text-white leading-none">Verified Sources</p>
            <p className="text-[10px] text-[#21D6A0] leading-tight mt-0.5">Zod Schema · 0 Fakes</p>
          </div>
        </div>

        <div
          style={prefersReduced ? undefined : { transform: "translateZ(32px)" }}
          className="hidden sm:flex items-center gap-2 rounded-xl bg-[#081A35]/95 backdrop-blur-md border border-[#193A65] shadow-[0_12px_30px_rgba(20,123,255,0.28)] px-3 py-2 absolute -bottom-3 left-4"
        >
          <span className="h-6 w-6 rounded-lg bg-[#147BFF]/20 border border-[#147BFF]/45 flex items-center justify-center text-[#00D9FF]">
            <Flame className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[10px] font-bold text-white leading-none">Active Recall Loop</p>
            <p className="text-[10px] text-[#A7B8D0] leading-tight mt-0.5">EN + اردو Nastaliq</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
