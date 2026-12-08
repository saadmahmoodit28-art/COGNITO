import React from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowRight,
  Brain,
  FileText,
  Layers,
  Mic,
  Sparkles,
  CheckCircle2,
  Languages,
  ShieldCheck,
} from "lucide-react";

export default async function LandingPage() {
  const session = await auth();

  const tools = [
    {
      title: "Urdu & English Voice",
      desc: "Neural speech synthesis with auto-detection, translation before speaking, speed control, and Nastaliq sentence highlighting.",
      icon: Mic,
      accent: "#00D9FF",
      badge: "ur-PK · en-US",
    },
    {
      title: "3D Leitner Flashcards",
      desc: "Interactive flip cards with boxes 1–5 spaced repetition, shuffle, manual edits, and persistent progress.",
      icon: Layers,
      accent: "#F472B6",
      badge: "Spaced Repetition",
    },
    {
      title: "Adaptive Quiz & MCQ Studio",
      desc: "Mixed question formats plus strict 4-option A–D exams with instant grading and clean A4 PDF print.",
      icon: Sparkles,
      accent: "#FFB84D",
      badge: "Practice & Exam",
    },
    {
      title: "Grounded Q&A & Summaries",
      desc: "Revealable model answers, short/detailed/bullet summaries, and key-term breakdowns cited to exact pages.",
      icon: FileText,
      accent: "#21D6A0",
      badge: "100% Document-Only",
    },
  ];

  return (
    <div className="min-h-screen cognito-backdrop relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-40" />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
        <CognitoLogo size="md" showTagline />
        <div className="flex items-center gap-3">
          <Link href="/design-system" className="hidden sm:inline-block text-xs font-semibold text-[#A7B8D0] hover:text-white">
            Design System
          </Link>
          {session?.user ? (
            <Link href="/dashboard">
              <Button variant="primary" icon={<ArrowRight className="h-4 w-4" />}>
                Open Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="secondary" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0B2042] border border-[#193A65] px-4 py-1.5 text-xs font-semibold text-[#00D9FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Bilingual AI Study Platform · English &amp; اردو (RTL)</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              Learn Smarter.{" "}
              <span className="text-cognito-signature">
                Think Deeper.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#A7B8D0] max-w-2xl leading-relaxed">
              Upload any <strong className="text-white">PDF, DOCX, PPTX, TXT</strong> or pasted lecture note.
              COGNITO extracts structured sections, detects English or Urdu automatically, and transforms your
              material into cited summaries, Q&amp;A, 3D flashcards, adaptive quizzes, MCQs, voice narration,
              and a grounded AI Tutor.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href={session?.user ? "/dashboard" : "/login"}>
                <Button variant="primary" size="lg" icon={<ArrowRight className="h-5 w-5" />}>
                  {session?.user ? "Launch Workspace" : "Try Live Demo Workspace"}
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="secondary" size="lg">
                  Create Free Account
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#A7B8D0]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#21D6A0]" /> Zero-Hallucination Document Grounding
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Languages className="h-4 w-4 text-[#00D9FF]" /> Full Nastaliq RTL Support
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#147BFF]" /> Zod-Validated Gemini Outputs
              </span>
            </div>
          </div>

          {/* Visual Hero Showcase */}
          <div className="lg:col-span-5">
            <Card className="p-6 sm:p-8 relative overflow-hidden border-[#147BFF]/40 shadow-cognito-glow">
              <div
                aria-hidden="true"
                className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#176BFF]/25 blur-3xl"
              />
              <div className="relative flex flex-col items-center text-center gap-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cognito-logo.jpg"
                  alt="COGNITO Official Brand Logo"
                  className="w-44 h-auto rounded-2xl border border-[#193A65] shadow-cognito-glow"
                />
                <div className="w-full rounded-xl bg-[#06142B] border border-[#193A65] p-4 text-start space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#00D9FF]">LIVE PIPELINE FLOW</span>
                    <Badge tone="mint">Active</Badge>
                  </div>
                  <p className="text-xs text-[#A7B8D0] leading-relaxed">
                    Upload → Extract &amp; Chunk → Select Tool → Generate Cited Study Material → Track Mastery
                  </p>
                  <div dir="rtl" className="pt-2 border-t border-[#193A65]/70">
                    <p className="font-urdu text-sm text-white">
                      اردو اور انگریزی دستاویزات سے مکمل تعلیمی تیاری
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Core Tools Grid */}
        <section className="mt-20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                <Brain className="h-6 w-6 text-[#00D9FF]" />
                Five Core AI Study Engines
              </h2>
              <p className="text-sm text-[#A7B8D0] mt-1">
                Every generated study asset carries page or slide references directly from your uploaded material.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Card key={tool.title} hover accentTop={tool.accent} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: `${tool.accent}1A`,
                          borderColor: `${tool.accent}55`,
                          color: tool.accent,
                        }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge tone="neutral">{tool.badge}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{tool.title}</h3>
                    <p className="text-xs text-[#A7B8D0] leading-relaxed">{tool.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
