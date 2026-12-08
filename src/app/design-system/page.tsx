import React from "react";
import Link from "next/link";
import { CORE_TOKENS, CHART_PALETTE, PAGE_ACCENTS } from "@/lib/tokens";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { ProgressBar, ProgressRing, Skeleton } from "@/components/ui/Feedback";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowLeft, Sparkles, CheckCircle2, Layers } from "lucide-react";

export default function DesignSystemPage() {
  return (
    <div className="min-h-screen cognito-backdrop relative py-10 px-4 sm:px-8">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-35" />
      <div className="relative z-10 max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#193A65] pb-6">
          <div>
            <CognitoLogo size="lg" showTagline />
            <p className="text-sm text-[#A7B8D0] mt-3">
              Complete design token matrix, component primitives, bilingual Nastaliq typography, and chart palette.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="secondary" icon={<ArrowLeft className="h-4 w-4" />}>
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* 1. Core Brand Palette */}
        <section>
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#00D9FF]" />
            12 Core Palette Tokens & Status Tokens
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {CORE_TOKENS.map((tok) => (
              <Card key={tok.cssVar} className="p-4 flex items-center gap-3.5">
                <div
                  className="h-12 w-12 rounded-xl border border-[#193A65] shrink-0"
                  style={{ backgroundColor: tok.hex }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{tok.name}</p>
                  <p className="text-[11px] font-mono text-[#00D9FF]">{tok.hex}</p>
                  <p className="text-[10px] text-[#A7B8D0] truncate">{tok.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* 2. Data Accent Palette + Page Accents */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Data Accent Palette (chart-1 to chart-7)</CardTitle>
              <CardDescription>
                Used exclusively inside charts, tables, badges, tags, and page-header glows.
              </CardDescription>
            </CardHeader>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CHART_PALETTE.map((c) => (
                <div
                  key={c.token}
                  className="rounded-xl bg-[#06142B] border border-[#193A65] p-3 flex flex-col gap-2"
                >
                  <div className="h-8 rounded-lg" style={{ backgroundColor: c.hex }} />
                  <span className="text-xs font-semibold text-white">{c.name}</span>
                  <span className="text-[11px] font-mono text-[#A7B8D0]">{c.hex}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Per-Page Lead Accent Tokens</CardTitle>
              <CardDescription>
                Every route receives its dedicated header glow, icon tile tint, and stat border accent.
              </CardDescription>
            </CardHeader>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Object.entries(PAGE_ACCENTS).map(([page, cfg]) => (
                <div
                  key={page}
                  className="rounded-xl bg-[#06142B] border border-[#193A65] p-2.5 flex items-center gap-2.5"
                >
                  <span
                    className="h-6 w-6 rounded-lg shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${cfg.primary}, ${cfg.secondary})`,
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white capitalize truncate">{page}</p>
                    <p className="text-[10px] text-[#A7B8D0] truncate">{cfg.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* 3. Typography & Bilingual Urdu Nastaliq */}
        <Card>
          <CardHeader>
            <CardTitle>Typography Scale — Plus Jakarta Sans & Noto Nastaliq Urdu (RTL)</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className="text-3xl font-extrabold text-white">Display — Learn Smarter.</p>
              <p className="text-xl font-bold text-white">Heading H2 — AI Study Studio</p>
              <p className="text-sm text-[#A7B8D0]">
                Body Regular — All generated study material is strictly grounded in your uploaded documents with page citations.
              </p>
            </div>
            <div dir="rtl" className="rounded-xl bg-[#06142B] border border-[#193A65] p-4 space-y-2">
              <p className="font-urdu text-2xl font-bold text-white">
                کوگنیٹو — سمجھداری سے سیکھیں، گہرائی سے سوچیں
              </p>
              <p className="font-urdu text-sm text-[#A7B8D0]">
                آپ کی اپ لوڈ کردہ دستاویزات سے اردو اور انگریزی میں خلاصے، فلیش کارڈز، کوئز اور آواز کی سہولت۔
              </p>
            </div>
          </div>
        </Card>

        {/* 4. Interactive Primitives Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Buttons, Badges & Form Controls</CardTitle>
            </CardHeader>
            <div className="flex flex-wrap gap-3 mb-5">
              <Button variant="primary" icon={<Sparkles className="h-4 w-4" />}>
                Primary Action
              </Button>
              <Button variant="secondary">Secondary Action</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="danger">Danger</Button>
            </div>
            <div className="flex flex-wrap gap-2 mb-5">
              <Badge tone="mint">
                <CheckCircle2 className="h-3 w-3" /> Ready
              </Badge>
              <Badge tone="blue">Processing</Badge>
              <Badge tone="amber">Needs Review</Badge>
              <Badge tone="error">Failed</Badge>
              <Badge tone="violet">Q&A</Badge>
              <Badge tone="pink">Flashcards</Badge>
              <Badge tone="orange">MCQ</Badge>
              <Badge tone="cyan">Voice</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="Document Title" placeholder="Enter topic name..." />
              <Select
                label="Output Language"
                options={[
                  { value: "en", label: "English (LTR)" },
                  { value: "ur", label: "Urdu — اردو (RTL)" },
                ]}
              />
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress Indicators & Skeletons</CardTitle>
            </CardHeader>
            <div className="flex flex-wrap items-center justify-around gap-4 mb-5">
              <ProgressRing value={86} color="#147BFF" label="Documents" sublabel="12 studied" />
              <ProgressRing value={74} color="#00D9FF" label="Quiz Accuracy" sublabel="8 attempts" />
              <ProgressRing value={92} color="#21D6A0" label="Mastery" sublabel="140 cards" />
            </div>
            <div className="space-y-3">
              <ProgressBar value={78} label="Chunk Embedding & Analysis" color="#147BFF" />
              <div className="grid grid-cols-3 gap-2 pt-2">
                <Skeleton className="h-8" />
                <Skeleton className="h-8" />
                <Skeleton className="h-8" />
              </div>
            </div>
          </Card>
        </div>

        {/* 5. Empty State & Illustrations */}
        <EmptyState
          title="Holographic Study Pipeline Ready"
          description="Upload a PDF, DOCX, PPTX, TXT or pasted note to activate grounded summaries, Urdu/English voice, flashcards, and quizzes."
          icon={<Layers className="h-6 w-6" />}
          action={<Button variant="primary">Explore Workspace</Button>}
        />
      </div>
    </div>
  );
}
