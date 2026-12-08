"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Download,
  Sparkles,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { ChartCard, CognitoBarChart, CognitoDonutChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface AudioAssetRecord {
  id: string;
  documentId: string;
  sourceKind: string;
  language: string;
  translated: boolean;
  voiceId: string;
  provider: string;
  audioPath: string;
  durationSec: number;
  sentencesJson: string;
  createdAt: string | Date;
  document?: { title: string };
}

export function VoiceWorkspace({
  documentId,
  documentTitle,
  chunks,
  initialAssets,
  allAudioAssets,
  defaultSpeed = 1.0,
}: {
  documentId: string;
  documentTitle: string;
  chunks: Array<{ id: string; pageOrSlide: string; sectionTitle: string; content: string }>;
  initialAssets: AudioAssetRecord[];
  allAudioAssets?: AudioAssetRecord[];
  defaultSpeed?: number;
}) {
  const { pushToast } = useToast();
  const audioRef = useRef<HTMLAudioElement>(null);

  const [assets, setAssets] = useState<AudioAssetRecord[]>(initialAssets);
  const [sourceKind, setSourceKind] = useState<"FULL" | "SECTION" | "SUMMARY">("FULL");
  const [sectionIndex, setSectionIndex] = useState(0);
  const [language, setLanguage] = useState<"auto" | "en" | "ur">("auto");
  const [translateBeforeSpeak, setTranslateBeforeSpeak] = useState(false);
  const [voiceId, setVoiceId] = useState<string>("ur-PK-UzmaNeural");
  const [loading, setLoading] = useState(false);

  // Player state
  const [activeAsset, setActiveAsset] = useState<AudioAssetRecord | null>(initialAssets[0] ?? null);
  const [sentences, setSentences] = useState<string[]>(() => {
    if (!initialAssets[0]) return [];
    try {
      return JSON.parse(initialAssets[0].sentencesJson) as string[];
    } catch {
      return [];
    }
  });
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(defaultSpeed);
  const [progressSec, setProgressSec] = useState(0);
  const [durationSec, setDurationSec] = useState(initialAssets[0]?.durationSec ?? 0);
  const [usingBrowserSpeech, setUsingBrowserSpeech] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(0);

  useEffect(() => {
    if (language === "en") setVoiceId("en-US-AriaNeural");
    if (language === "ur") setVoiceId("ur-PK-UzmaNeural");
  }, [language]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleGenerateAudio = async () => {
    setLoading(true);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);

    try {
      const resp = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId,
          sourceKind,
          sectionIndex,
          language,
          translateBeforeSpeak,
          voiceId: language === "auto" ? undefined : voiceId,
        }),
      });
      const json = (await resp.json()) as {
        error?: string;
        asset?: AudioAssetRecord;
        sentences?: string[];
        cached?: boolean;
        useBrowserFallback?: boolean;
        notice?: string;
      };

      if (!resp.ok || !json.asset) {
        pushToast(json.error || "Voice generation failed.", "error");
        return;
      }

      const nextAsset = { ...json.asset, document: { title: documentTitle } };
      setActiveAsset(nextAsset);
      setSentences(json.sentences ?? []);
      setDurationSec(nextAsset.durationSec);
      setProgressSec(0);
      setActiveSentenceIdx(0);
      setUsingBrowserSpeech(Boolean(json.useBrowserFallback || !nextAsset.audioPath));
      setAssets((prev) => [nextAsset, ...prev.filter((a) => a.id !== nextAsset.id)]);

      if (json.notice) {
        pushToast(json.notice, "info");
      } else {
        pushToast(
          json.cached ? "Loaded cached neural audio instantly." : "Neural audio synthesized and cached.",
          "success"
        );
      }
    } catch {
      pushToast("Network error generating voice audio.", "error");
    } finally {
      setLoading(false);
    }
  };

  const speakWithBrowserFallback = (startIdx = 0) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || sentences.length === 0) {
      pushToast("Browser speech synthesis is unavailable.", "error");
      return;
    }
    window.speechSynthesis.cancel();
    setPlaying(true);

    let idx = startIdx;
    const speakNext = () => {
      if (idx >= sentences.length) {
        setPlaying(false);
        setActiveSentenceIdx(0);
        return;
      }
      setActiveSentenceIdx(idx);
      const utter = new SpeechSynthesisUtterance(sentences[idx]);
      utter.lang = activeAsset?.language === "ur" ? "ur-PK" : "en-US";
      utter.rate = speed;
      utter.onend = () => {
        idx += 1;
        setProgressSec(Math.round((idx / Math.max(1, sentences.length)) * Math.max(1, durationSec)));
        speakNext();
      };
      utter.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utter);
    };
    speakNext();
  };

  const togglePlay = () => {
    if (!activeAsset) return;
    if (activeAsset.audioPath && !usingBrowserSpeech && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        void audioRef.current.play();
        setPlaying(true);
      }
      return;
    }

    // Browser speechSynthesis fallback
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
    } else {
      speakWithBrowserFallback(activeSentenceIdx);
    }
  };

  const stepSection = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(chunks.length - 1, sectionIndex + delta));
    setSourceKind("SECTION");
    setSectionIndex(nextIdx);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${String(r).padStart(2, "0")}`;
  };

  const libraryRows = allAudioAssets ?? assets;
  const langSplit = [
    { name: "Urdu (RTL)", value: libraryRows.filter((a) => a.language === "ur").length },
    { name: "English", value: libraryRows.filter((a) => a.language === "en").length },
  ].filter((d) => d.value > 0);

  const minutesBars = libraryRows.slice(0, 6).map((a, idx) => ({
    label: `${a.language.toUpperCase()} #${idx + 1}`,
    minutes: Math.max(1, Math.round((a.durationSec / 60) * 10) / 10),
  }));

  const columns: DataColumn<AudioAssetRecord>[] = [
    {
      key: "document",
      label: "Document",
      render: (r) => <span className="font-semibold text-white">{r.document?.title || documentTitle}</span>,
    },
    {
      key: "language",
      label: "Language",
      render: (r) => <Badge tone={r.language === "ur" ? "cyan" : "blue"}>{r.language === "ur" ? "Urdu (RTL)" : "English"}</Badge>,
    },
    {
      key: "durationSec",
      label: "Length",
      sortable: true,
      render: (r) => <span className="text-[#A7B8D0]">{formatTime(r.durationSec)}</span>,
    },
    {
      key: "createdAt",
      label: "Created",
      sortable: true,
      sortValue: (r) => new Date(r.createdAt).getTime(),
      csvValue: (r) => new Date(r.createdAt).toLocaleDateString(),
      render: (r) => <span className="text-[#A7B8D0]">{new Date(r.createdAt).toLocaleDateString()}</span>,
    },
  ];

  const isUrduAudio = activeAsset?.language === "ur";

  return (
    <div className="space-y-6">
      {/* Generation Controls */}
      <Card accentTop="#00D9FF" className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <Select
            label="Source Material"
            value={sourceKind}
            onChange={(e) => setSourceKind(e.target.value as typeof sourceKind)}
            options={[
              { value: "FULL", label: "Full Document" },
              { value: "SECTION", label: "Selected Section" },
              { value: "SUMMARY", label: "Latest Summary" },
            ]}
          />
          {sourceKind === "SECTION" && chunks.length > 0 && (
            <Select
              label="Section"
              value={String(sectionIndex)}
              onChange={(e) => setSectionIndex(Number(e.target.value))}
              options={chunks.map((c, idx) => ({
                value: String(idx),
                label: `${c.pageOrSlide} — ${c.sectionTitle}`,
              }))}
            />
          )}
          <Select
            label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as typeof language)}
            options={[
              { value: "auto", label: "Auto-Detect Language" },
              { value: "ur", label: "Urdu — اردو (ur-PK)" },
              { value: "en", label: "English (en-US)" },
            ]}
          />
          <Select
            label="Neural Voice"
            value={voiceId}
            onChange={(e) => setVoiceId(e.target.value)}
            options={
              language === "en"
                ? [
                    { value: "en-US-AriaNeural", label: "Aria Neural (Female)" },
                    { value: "en-US-GuyNeural", label: "Guy Neural (Male)" },
                  ]
                : [
                    { value: "ur-PK-UzmaNeural", label: "Uzma Neural (Urdu Female)" },
                    { value: "ur-PK-AsadNeural", label: "Asad Neural (Urdu Male)" },
                    { value: "en-US-AriaNeural", label: "Aria Neural (English)" },
                  ]
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#193A65]">
          <label className="inline-flex items-center gap-2 text-xs text-[#A7B8D0] cursor-pointer">
            <input
              type="checkbox"
              checked={translateBeforeSpeak}
              onChange={(e) => setTranslateBeforeSpeak(e.target.checked)}
              className="rounded border-[#193A65] bg-[#06142B] text-[#00D9FF]"
            />
            <Languages className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span>Translate document text to selected language before speaking</span>
          </label>

          <Button type="button" variant="signature" loading={loading} onClick={handleGenerateAudio} icon={<Sparkles className="h-4 w-4" />}>
            Generate Spoken Audio
          </Button>
        </div>
      </Card>

      {/* Neon Cyan Audio Player & Sentence Highlighter */}
      {activeAsset && (
        <Card accentTop="#147BFF" className="space-y-5">
          {activeAsset.audioPath && (
            <audio
              ref={audioRef}
              src={activeAsset.audioPath}
              onTimeUpdate={() => {
                if (!audioRef.current) return;
                const cur = audioRef.current.currentTime;
                const dur = audioRef.current.duration || durationSec || 1;
                setProgressSec(cur);
                setDurationSec(dur);
                if (sentences.length > 0) {
                  setActiveSentenceIdx(
                    Math.min(sentences.length - 1, Math.floor((cur / dur) * sentences.length))
                  );
                }
              }}
              onEnded={() => setPlaying(false)}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#00D9FF]/15 border border-[#00D9FF]/50 flex items-center justify-center text-[#00D9FF]">
                <Volume2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{documentTitle}</p>
                <p className="text-xs text-[#A7B8D0]">
                  {activeAsset.voiceId} · {activeAsset.provider}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {([0.75, 1, 1.25, 1.5, 2] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer",
                    speed === sp
                      ? "bg-[#00D9FF] text-[#020817] border-[#00D9FF]"
                      : "bg-[#06142B] text-[#A7B8D0] border-[#193A65] hover:text-white"
                  )}
                >
                  {sp}x
                </button>
              ))}
              {activeAsset.audioPath && (
                <a href={activeAsset.audioPath} download>
                  <Button size="sm" variant="secondary" icon={<Download className="h-3.5 w-3.5" />}>
                    MP3
                  </Button>
                </a>
              )}
            </div>
          </div>

          {/* Animated Logo Signature Gradient Waveform */}
          <div className="h-14 rounded-xl bg-[#06142B] border border-[#193A65] px-4 flex items-center justify-between gap-1 overflow-hidden">
            {Array.from({ length: 36 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "w-1.5 rounded-full bg-gradient-to-t from-[#EC4899] via-[#8B5CF6] to-[#00D9FF] transition-all duration-300",
                  playing ? "animate-pulse" : "opacity-45"
                )}
                style={{
                  height: `${20 + ((i * 19 + (playing ? activeSentenceIdx * 7 : 0)) % 72)}%`,
                }}
              />
            ))}
          </div>

          {/* Seek & Controls */}
          <div className="space-y-3">
            <input
              type="range"
              min={0}
              max={Math.max(1, durationSec)}
              value={progressSec}
              aria-label="Audio seek slider"
              onChange={(e) => {
                const val = Number(e.target.value);
                setProgressSec(val);
                if (audioRef.current) audioRef.current.currentTime = val;
              }}
              className="w-full accent-[#00D9FF] cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs text-[#A7B8D0]">
              <span>{formatTime(progressSec)}</span>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => stepSection(-1)}
                  icon={<SkipBack className="h-4 w-4" />}
                >
                  Prev Section
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={togglePlay}
                  icon={playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                >
                  {playing ? "Pause" : "Play Audio"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => stepSection(1)}
                  icon={<SkipForward className="h-4 w-4" />}
                >
                  Next Section
                </Button>
              </div>
              <span>{formatTime(durationSec)}</span>
            </div>
          </div>

          {/* Live Sentence Highlight */}
          {sentences.length > 0 && (
            <div
              dir={isUrduAudio ? "rtl" : "ltr"}
              className={cn(
                "rounded-xl bg-[#06142B] border border-[#193A65] p-4 max-h-56 overflow-y-auto space-y-2",
                isUrduAudio && "font-urdu text-base sm:text-lg"
              )}
            >
              {sentences.map((s, idx) => (
                <p
                  key={idx}
                  onClick={() => {
                    setActiveSentenceIdx(idx);
                    if (!activeAsset.audioPath || usingBrowserSpeech) {
                      speakWithBrowserFallback(idx);
                    }
                  }}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer text-xs sm:text-sm",
                    idx === activeSentenceIdx
                      ? "bg-[#00D9FF]/20 border border-[#00D9FF]/50 text-white font-semibold"
                      : "text-[#A7B8D0] hover:text-white"
                  )}
                >
                  {s}
                </p>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Section 9 Charts & Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Listening Minutes by Track"
          subtitle="Synthesized audio duration across voice tracks"
          accentColor="#00D9FF"
          empty={minutesBars.length === 0}
        >
          <CognitoBarChart
            data={minutesBars}
            xKey="label"
            bars={[{ key: "minutes", name: "Minutes", color: "#00D9FF" }]}
          />
        </ChartCard>

        <ChartCard
          title="Language Split"
          subtitle="Urdu (ur-PK) vs English (en-US) narration balance"
          accentColor="#147BFF"
          empty={langSplit.length === 0}
        >
          <CognitoDonutChart
            data={langSplit}
            centerLabel="Tracks"
            centerValue={libraryRows.length}
          />
        </ChartCard>
      </div>

      <DataTable
        title="Audio Narration Library"
        subtitle="Cached spoken audio tracks ready for instant playback"
        data={libraryRows}
        columns={columns}
        csvFileName="cognito-audio-library.csv"
      />
    </div>
  );
}
