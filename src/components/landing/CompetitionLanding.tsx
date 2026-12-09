"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Mic,
  Layers,
  Sparkles,
  CheckSquare,
  HelpCircle,
  FileText,
  BotMessageSquare,
  BarChart3,
  UploadCloud,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Languages,
  Keyboard,
  SplitSquareHorizontal,
  Globe,
  Palette,
} from "lucide-react";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { HeroInteractiveStage } from "@/components/landing/HeroInteractiveStage";
import { cn } from "@/lib/cn";

interface EngineCardSpec {
  step: string;
  title: string;
  urduTitle: string;
  desc: string;
  accent: string;
  badge: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CORE_ENGINES: EngineCardSpec[] = [
  {
    step: "01",
    title: "Bilingual Voice Studio",
    urduTitle: "اردو اور انگریزی وائس اسٹوڈیو",
    desc: "Neural speech narration in English & Urdu with auto language detection, optional translate-before-speak, 0.75x–2x speed control, MP3 download, and active sentence highlight.",
    accent: "#00D9FF",
    badge: "ur-PK · en-US",
    href: "/analysis",
    icon: Mic,
  },
  {
    step: "02",
    title: "3D Leitner Flashcards",
    urduTitle: "تھری ڈی فلیش کارڈز",
    desc: "Interactive flip cards (10, 20, or 30 sets) with Know It / Review Again spaced repetition across Leitner Boxes 1–5, card editing, shuffle, and instant export.",
    accent: "#F472B6",
    badge: "Boxes 1–5",
    href: "/analysis",
    icon: Layers,
  },
  {
    step: "03",
    title: "Adaptive Quiz Generator",
    urduTitle: "ذہین کوئز جنریٹر",
    desc: "Mixed question formats including multiple choice, true/false, fill-in-the-blank, and short answer with optional countdown timers, feedback, and saved score history.",
    accent: "#FFB84D",
    badge: "Mixed Format",
    href: "/quiz",
    icon: Sparkles,
  },
  {
    step: "04",
    title: "Exam MCQ Engine",
    urduTitle: "امتحانی ایم سی کیو اسٹوڈیو",
    desc: "Dedicated 4-option A–D exams with single verified answer keys, plausible distractors, topic accuracy tags, Practice or Exam mode, and clean print/CSV export.",
    accent: "#FF8A3D",
    badge: "Practice & Exam",
    href: "/quiz",
    icon: CheckSquare,
  },
  {
    step: "05",
    title: "Grounded Q&A Synthesis",
    urduTitle: "مستند سوال و جواب",
    desc: "Short, long, and conceptual study questions filterable by difficulty with hidden active-recall model answers and explicit page/section citations.",
    accent: "#8B5CF6",
    badge: "Active Recall",
    href: "/analysis",
    icon: HelpCircle,
  },
];

const SUPPORTING_MODULES: Array<{
  title: string;
  desc: string;
  accent: string;
  tag: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    title: "AI Summaries & Key Terms",
    desc: "Generate short, detailed, bullet-point summaries and structured glossaries linked to exact uploaded document sections.",
    accent: "#21D6A0",
    tag: "4 Modes",
    href: "/summaries",
    icon: FileText,
  },
  {
    title: "Document-Grounded AI Tutor",
    desc: "Conversational academic assistant that answers strictly from your uploaded chunks and cites supporting passages cleanly.",
    accent: "#8B5CF6",
    tag: "Cited Chat",
    href: "/tutor",
    icon: BotMessageSquare,
  },
  {
    title: "Learning Analytics & History",
    desc: "Track 7d/30d study velocity, weak topics, quiz trajectory, mastery rings, and full chronological session history via Recharts.",
    accent: "#147BFF",
    tag: "Real Telemetry",
    href: "/analytics",
    icon: BarChart3,
  },
];

const PIPELINE_STEPS = [
  {
    num: "01",
    title: "Upload Any Format",
    detail: "Drop PDF, DOCX, PPTX, TXT (up to 20 MB) or paste raw English & Urdu lecture notes.",
    icon: UploadCloud,
    color: "#147BFF",
  },
  {
    num: "02",
    title: "Chunk & Detect Script",
    detail: "Server-side parsers extract page/slide references and automatically detect English or Urdu RTL.",
    icon: Languages,
    color: "#00D9FF",
  },
  {
    num: "03",
    title: "Zod-Validated AI",
    detail: "Strict JSON schemas verify every flashcard, quiz item, MCQ, and summary against document chunks.",
    icon: ShieldCheck,
    color: "#8B5CF6",
  },
  {
    num: "04",
    title: "Master & Track",
    detail: "Study in a resizable 42/58 split-pane studio with neural audio and persistent mastery analytics.",
    icon: Cpu,
    color: "#21D6A0",
  },
];

export function CompetitionLanding({
  isSignedIn,
}: {
  isSignedIn: boolean;
}) {
  const { lang, dir, setLang } = useLanguage();
  const isUrdu = lang === "ur";

  return (
    <div dir={dir} className="min-h-screen cognito-backdrop relative overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-55" />

      {/* Top Sticky Deep-Navy Navigation */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#193A65] bg-[#081A35]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
          <Link href="/" className="focus:outline-none">
            <CognitoLogo size="md" showTagline />
          </Link>

          <nav aria-label="Landing Sections" className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#A7B8D0]">
            <a href="#pipeline" className="hover:text-[#00D9FF] transition-colors">
              {isUrdu ? "ورک فلو" : "Pipeline"}
            </a>
            <a href="#engines" className="hover:text-[#00D9FF] transition-colors">
              {isUrdu ? "5 بنیادی ٹولز" : "5 Core Engines"}
            </a>
            <a href="#bilingual" className="hover:text-[#00D9FF] transition-colors">
              {isUrdu ? "اردو اور انگریزی" : "Bilingual RTL"}
            </a>
            <a href="#architecture" className="hover:text-[#00D9FF] transition-colors">
              {isUrdu ? "آرکیٹیکچر" : "Architecture"}
            </a>
            <Link href="/design-system" className="hover:text-[#00D9FF] transition-colors inline-flex items-center gap-1">
              <Palette className="h-3.5 w-3.5 text-[#00D9FF]" />
              <span>{isUrdu ? "ڈیزائن سسٹم" : "Design System"}</span>
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLang(isUrdu ? "en" : "ur")}
              aria-label="Toggle interface language between English and Urdu"
              className="h-9 rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#147BFF] px-3 inline-flex items-center gap-1.5 text-xs font-bold text-white transition-colors"
            >
              <Globe className="h-3.5 w-3.5 text-[#00D9FF]" />
              <span className={!isUrdu ? "text-[#00D9FF]" : "text-[#A7B8D0]"}>EN</span>
              <span className="text-[#193A65]">|</span>
              <span className={cn("font-urdu leading-none", isUrdu ? "text-[#00D9FF]" : "text-[#A7B8D0]")}>
                اردو
              </span>
            </button>

            {isSignedIn ? (
              <Link href="/dashboard">
                <Button variant="signature" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                  {isUrdu ? "ڈیش بورڈ کھولیں" : "Open Dashboard"}
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline-block">
                  <Button variant="secondary" size="sm">
                    {isUrdu ? "سائن ان" : "Sign In"}
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="signature" size="sm">
                    {isUrdu ? "شروع کریں" : "Get Started"}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-20 space-y-20">
        {/* SECTION 1: 12-COLUMN ASYMMETRIC 3D HERO SHOWCASE */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#147BFF]/15 border border-[#147BFF]/40 px-3.5 py-1.5 text-xs font-bold text-[#00D9FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isUrdu
                  ? "دو لسانی اے آئی تعلیمی پلیٹ فارم · انگریزی اور اردو (RTL)"
                  : "Bilingual AI Learning Showcase · English & اردو (RTL)"}
              </span>
            </div>

            {isUrdu ? (
              <h1 className="font-urdu text-3xl sm:text-5xl font-extrabold text-white leading-[1.8]">
                سمجھداری سے سیکھیں۔{" "}
                <span className="text-cognito-signature">گہرائی سے سوچیں۔</span>
              </h1>
            ) : (
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-white tracking-tight leading-[1.08]">
                Learn Smarter.{" "}
                <span className="text-cognito-signature block sm:inline">Think Deeper.</span>
              </h1>
            )}

            <p className={cn("text-base sm:text-lg text-[#A7B8D0] max-w-xl leading-relaxed", isUrdu && "font-urdu text-base")}>
              {isUrdu
                ? "اپنی PDF، DOCX، PPTX یا ٹیکسٹ دستاویز اپ لوڈ کریں۔ COGNITO مواد سے براہِ راست مستند خلاصے، فلیش کارڈز، کوئز، ایم سی کیوز، سوال و جواب اور اردو و انگریزی وائس تیار کرتا ہے۔"
                : "Upload any PDF, DOCX, PPTX, TXT, or lecture transcript. COGNITO parses every page on the server, detects English or Urdu script automatically, and powers five document-grounded study engines inside a split-pane laptop workspace."}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link href={isSignedIn ? "/dashboard" : "/login"}>
                <Button variant="signature" size="lg" icon={<ArrowRight className="h-5 w-5" />}>
                  {isSignedIn
                    ? isUrdu
                      ? "ورک اسپیس کھولیں"
                      : "Launch Dashboard Workspace"
                    : isUrdu
                      ? "لائیو ڈیمو آزمائیں"
                      : "Launch Live Demo Workspace"}
                </Button>
              </Link>
              <Link href={isSignedIn ? "/analysis" : "/register"}>
                <Button variant="secondary" size="lg">
                  {isSignedIn ? "Open Split-Pane Studio" : "Create Free Account"}
                </Button>
              </Link>
            </div>

            {/* Key Guarantees & Quick Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] px-3.5 py-2.5 flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#21D6A0] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Document-Only AI</p>
                  <p className="text-[11px] text-[#A7B8D0]">Strict page citations</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] px-3.5 py-2.5 flex items-center gap-2.5">
                <Languages className="h-4 w-4 text-[#00D9FF] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Nastaliq RTL</p>
                  <p className="text-[11px] text-[#A7B8D0]">EN &amp; اردو mirroring</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] px-3.5 py-2.5 flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#147BFF] shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Zod Validated</p>
                  <p className="text-[11px] text-[#A7B8D0]">Retry-safe schemas</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroInteractiveStage isUrduUi={isUrdu} />
          </div>
        </section>

        {/* SECTION 2: 4-STEP NEURAL DOCUMENT PIPELINE */}
        <section id="pipeline" className="scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <Badge tone="blue" className="mb-2">
                END-TO-END WORKFLOW
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {isUrdu ? "دستاویز سے مکمل مہارت تک چار مراحل" : "From Raw Document to Verified Mastery"}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#A7B8D0] max-w-md">
              Built for deterministic extraction across PDF, DOCX, PPTX, and TXT with strict per-user data scoping.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.num} hover accentTop={item.color} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="h-10 w-10 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: `${item.color}18`,
                          borderColor: `${item.color}40`,
                          color: item.color,
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-[#A7B8D0]">{item.num}</span>
                    </div>
                    <h3 className="text-base font-bold text-white mb-1.5">{item.title}</h3>
                    <p className="text-xs text-[#A7B8D0] leading-relaxed">{item.detail}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: ALL FIVE CORE AI ENGINES + SUPPORTING WORKSPACES */}
        <section id="engines" className="scroll-mt-24 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <Badge tone="pink" className="mb-2">
                5 CORE STUDY ENGINES + 3 WORKSPACES
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
                <Brain className="h-7 w-7 text-[#00D9FF]" />
                <span>{isUrdu ? "پانچ بنیادی اے آئی تعلیمی انجن" : "Five Core AI Study Engines"}</span>
              </h2>
              <p className="text-sm text-[#A7B8D0] mt-1">
                Every core study module operates strictly from your uploaded text chunks with structured source attribution.
              </p>
            </div>
            <Link href={isSignedIn ? "/analysis" : "/login"}>
              <Button variant="secondary" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                {isSignedIn ? "Open Split-Pane Studio" : "Explore Workspace"}
              </Button>
            </Link>
          </div>

          {/* 5 Core Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {CORE_ENGINES.map((engine) => {
              const Icon = engine.icon;
              return (
                <Link key={engine.step} href={isSignedIn ? engine.href : "/login"} className="block group">
                  <Card hover accentTop={engine.accent} className="h-full p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3.5">
                        <div
                          className="h-10 w-10 rounded-xl flex items-center justify-center border"
                          style={{
                            backgroundColor: `${engine.accent}18`,
                            borderColor: `${engine.accent}42`,
                            color: engine.accent,
                          }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <Badge tone="neutral" className="text-[10px]">
                          {engine.badge}
                        </Badge>
                      </div>
                      <p className="text-[10px] font-mono font-bold text-[#A7B8D0] mb-1">
                        ENGINE {engine.step}
                      </p>
                      <h3 className="text-base font-bold text-white group-hover:text-[#00D9FF] transition-colors mb-2">
                        {isUrdu ? engine.urduTitle : engine.title}
                      </h3>
                      <p className="text-xs text-[#A7B8D0] leading-relaxed">{engine.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#193A65] flex items-center justify-between text-[11px] font-semibold text-[#00D9FF]">
                      <span>Open Module</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* 3 Supporting Workspaces */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SUPPORTING_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link key={mod.title} href={isSignedIn ? mod.href : "/login"} className="block group">
                  <Card hover accentTop={mod.accent} className="h-full p-5 flex items-start gap-4">
                    <div
                      className="h-11 w-11 rounded-xl flex items-center justify-center border shrink-0"
                      style={{
                        backgroundColor: `${mod.accent}18`,
                        borderColor: `${mod.accent}40`,
                        color: mod.accent,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="text-sm font-bold text-white group-hover:text-[#00D9FF] transition-colors">
                          {mod.title}
                        </h3>
                        <Badge tone="neutral" className="text-[10px]">
                          {mod.tag}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#A7B8D0] leading-relaxed">{mod.desc}</p>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: BILINGUAL ENGLISH & URDU NASTALIQ RTL SHOWCASE */}
        <section id="bilingual" className="scroll-mt-24">
          <Card className="p-6 sm:p-8 border-[#193A65] bg-gradient-to-br from-[#0B2042] via-[#081A35] to-[#0B2042]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#193A65]">
              <div>
                <Badge tone="cyan" className="mb-2">
                  BILINGUAL RTL &amp; NEURAL VOICE ENGINE
                </Badge>
                <h2 className="text-2xl font-extrabold text-white">
                  Seamless English LTR &amp; Urdu Nastaliq RTL
                </h2>
                <p className="text-sm text-[#A7B8D0] mt-1">
                  Auto script detection switches typography to Noto Nastaliq Urdu (`2.0` line-height), mirrors layout direction, and synthesizes neural speech.
                </p>
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setLang(isUrdu ? "en" : "ur")}
                icon={<Languages className="h-4 w-4 text-[#00D9FF]" />}
              >
                {isUrdu ? "Switch Showcase to English (LTR)" : "Mirror Showcase in اردو (RTL)"}
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6">
              <div dir="ltr" className="rounded-2xl bg-[#06142B] border border-[#193A65] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#147BFF] uppercase tracking-wider">
                    English Mode · Plus Jakarta Sans (LTR)
                  </span>
                  <Badge tone="blue">en-US-AriaNeural</Badge>
                </div>
                <p className="text-sm text-white font-semibold">
                  &ldquo;Distributed consensus protocols like Raft elect a single leader and replicate state-machine logs reliably.&rdquo;
                </p>
                <p className="text-xs text-[#A7B8D0]">
                  Chunking splits long academic papers on sentence boundaries while keeping exact `[Page / Slide]` provenance intact.
                </p>
              </div>

              <div dir="rtl" className="rounded-2xl bg-[#06142B] border border-[#193A65] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#00D9FF] tracking-normal">
                    اردو موڈ · Noto Nastaliq Urdu (RTL)
                  </span>
                  <Badge tone="cyan">ur-PK-UzmaNeural</Badge>
                </div>
                <p className="font-urdu text-base text-white">
                  &rdquo;مصنوعی ذہانت جدید تحقیق اور تعلیم میں دستاویزات کو خلاصوں، سوالات اور صوتی اسباق میں بدل کر سیکھنے کی رفتار بڑھاتی ہے۔&ldquo;
                </p>
                <p className="font-urdu text-xs text-[#A7B8D0]">
                  ہر جملہ خودکار طور پر دائیں سے بائیں ترتیب، نستعلیق خط اور واضح صوتی تلفظ کے ساتھ پیش کیا جاتا ہے۔
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* SECTION 5: LAPTOP ERGONOMICS & ENGINEERING STACK + COMPETITION CTA */}
        <section id="architecture" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Card className="lg:col-span-7 p-6 space-y-5">
            <div>
              <Badge tone="violet" className="mb-2">
                LAPTOP-FIRST ERGONOMICS
              </Badge>
              <h2 className="text-xl font-extrabold text-white">
                Engineered for 1280×800 to 1920×1080 Speed
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <SplitSquareHorizontal className="h-4 w-4 text-[#00D9FF]" />
                  <span>42% / 58% Split-Pane Studio</span>
                </div>
                <p className="text-xs text-[#A7B8D0] leading-relaxed">
                  Resizable dual pane locks your document citations in view on the left while generating quizzes, flashcards, or voice on the right.
                </p>
              </div>

              <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Keyboard className="h-4 w-4 text-[#F472B6]" />
                  <span>Keyboard-First Controls</span>
                </div>
                <p className="text-xs text-[#A7B8D0] leading-relaxed">
                  Navigate cleanly with <code className="font-mono text-[#00D9FF]">Ctrl+K</code> palette,{" "}
                  <code className="font-mono text-[#00D9FF]">Space</code> flashcard flip,{" "}
                  <code className="font-mono text-[#00D9FF]">1–4</code> MCQ keys, and arrow navigation.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "Next.js 15 App Router",
                "TypeScript",
                "Tailwind CSS",
                "Prisma + SQLite",
                "Auth.js v5",
                "Google Gemini + Zod",
                "Recharts",
                "Edge Neural TTS",
              ].map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg bg-[#06142B] border border-[#193A65] px-2.5 py-1 text-[11px] font-semibold text-[#A7B8D0]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 p-6 flex flex-col justify-between border-[#193A65] bg-gradient-to-br from-[#081A35] to-[#0B2042]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <CognitoLogo size="sm" />
                <Badge tone="mint">Live Demo Seeded</Badge>
              </div>
              <h3 className="text-xl font-extrabold text-white">
                Ready to Experience COGNITO Live?
              </h3>
              <p className="text-xs text-[#A7B8D0] leading-relaxed">
                Open the seeded student workspace immediately with realistic English &amp; Urdu study documents, pre-built flashcards, quiz attempts, and analytics — or register your own account.
              </p>
              <div className="rounded-xl bg-[#06142B] border border-[#193A65] p-3 text-xs space-y-1">
                <p className="font-semibold text-white">Demo Login Account</p>
                <p className="font-mono text-[#00D9FF]">demo@cognito.ai · Cognito2026!</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-5">
              <Link href={isSignedIn ? "/dashboard" : "/login"} className="flex-1 min-w-[160px]">
                <Button variant="signature" className="w-full" icon={<ArrowRight className="h-4 w-4" />}>
                  {isSignedIn ? "Open Dashboard" : "Sign In to Demo"}
                </Button>
              </Link>
              <Link href="/design-system">
                <Button variant="secondary">Design System</Button>
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#193A65] bg-[#081A35] py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A7B8D0]">
          <div className="flex items-center gap-3">
            <CognitoLogo size="sm" />
            <span>Learn Smarter. Think Deeper.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/login" className="hover:text-[#00D9FF]">
              Demo Sign In
            </Link>
            <Link href="/register" className="hover:text-[#00D9FF]">
              Create Account
            </Link>
            <Link href="/design-system" className="hover:text-[#00D9FF]">
              Design System
            </Link>
            <Link href="/dashboard" className="hover:text-[#00D9FF]">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
