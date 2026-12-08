"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  BotMessageSquare,
  BookOpen,
  Layers,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { ChartCard, CognitoBarChart, CognitoDonutChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface TutorMsgRecord {
  id: string;
  documentId: string;
  sessionKey: string;
  role: string;
  content: string;
  language: string;
  citationsJson: string;
  topicTag: string;
  createdAt: string | Date;
  document?: { title: string };
}

export function TutorWorkspace({
  documents,
  initialMessages,
}: {
  documents: Array<{ id: string; title: string; language: string }>;
  initialMessages: TutorMsgRecord[];
}) {
  const { pushToast } = useToast();
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? "");
  const [messages, setMessages] = useState<TutorMsgRecord[]>(initialMessages);
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [streamingText, setStreamingText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const selectedDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];
  const docMessages = useMemo(
    () => messages.filter((m) => m.documentId === selectedDocId),
    [messages, selectedDocId]
  );

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || !selectedDocId) return;

    setSending(true);
    setStreamingText("");
    const tempUser: TutorMsgRecord = {
      id: `temp-${Date.now()}`,
      documentId: selectedDocId,
      sessionKey: `tutor-${selectedDocId}`,
      role: "user",
      content: trimmed,
      language,
      citationsJson: "[]",
      topicTag: "Question",
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUser]);
    setQuestion("");

    try {
      const resp = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocId,
          sessionKey: `tutor-${selectedDocId}`,
          question: trimmed,
          language,
        }),
      });

      if (!resp.ok || !resp.body) {
        const err = (await resp.json().catch(() => ({}))) as { error?: string };
        pushToast(err.error || "AI Tutor could not answer right now.", "error");
        setSending(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line) as {
            type: string;
            text?: string;
            assistantMessage?: TutorMsgRecord;
          };
          if (evt.type === "delta" && evt.text) {
            assembled += evt.text;
            setStreamingText(assembled);
          } else if (evt.type === "done" && evt.assistantMessage) {
            setMessages((prev) => [...prev, evt.assistantMessage!]);
            setStreamingText("");
          }
        }
      }
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch {
      pushToast("Streaming connection interrupted.", "error");
    } finally {
      setSending(false);
    }
  };

  // Analytics aggregations for Section 9
  const dayBuckets = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of messages) {
      if (m.role !== "user") continue;
      const d = new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      map.set(d, (map.get(d) ?? 0) + 1);
    }
    return [...map.entries()].map(([day, count]) => ({ day, count }));
  }, [messages]);

  const topicDonut = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of messages) {
      if (m.role !== "assistant") continue;
      const tag = m.topicTag || "General";
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [messages]);

  const conversationRows = useMemo(() => {
    const groups = new Map<
      string,
      { id: string; document: string; topic: string; messages: number; date: string }
    >();
    for (const m of messages) {
      const k = `${m.documentId}:${m.sessionKey}`;
      const existing = groups.get(k);
      if (existing) {
        existing.messages += 1;
        if (m.role === "assistant" && m.topicTag) existing.topic = m.topicTag;
      } else {
        groups.set(k, {
          id: k,
          document: m.document?.title || selectedDoc?.title || "Document",
          topic: m.topicTag || "Study Session",
          messages: 1,
          date: new Date(m.createdAt).toLocaleDateString(),
        });
      }
    }
    return [...groups.values()];
  }, [messages, selectedDoc]);

  const convCols: DataColumn<{
    id: string;
    document: string;
    topic: string;
    messages: number;
    date: string;
  }>[] = [
    {
      key: "document",
      label: "Document",
      sortable: true,
      render: (r) => <span className="font-semibold text-white">{r.document}</span>,
    },
    {
      key: "topic",
      label: "Topic",
      render: (r) => <Badge tone="violet">{r.topic}</Badge>,
    },
    {
      key: "messages",
      label: "Messages",
      sortable: true,
      render: (r) => <Badge tone="pink">{r.messages}</Badge>,
    },
    {
      key: "date",
      label: "Date",
      render: (r) => <span className="text-[#A7B8D0]">{r.date}</span>,
    },
  ];

  const starters =
    language === "ur"
      ? [
          "اس دستاویز کے اہم نکات آسان اردو میں سمجھائیں۔",
          "اہم تصورات کی ایک مثال دیں۔",
          "مجھ سے اس موضوع پر سوال پوچھیں۔",
        ]
      : [
          "Summarize the core thesis and cite page numbers.",
          "Explain the hardest concept in simple intuition.",
          "Give me exam-ready takeaways from this document.",
        ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Document Picker & Conversation History */}
        <Card accentTop="#8B5CF6" className="lg:col-span-4 space-y-4">
          <Select
            label="Grounded Study Document"
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            options={documents.map((d) => ({ value: d.id, label: d.title }))}
          />
          <Select
            label="Tutor Reply Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "ur")}
            options={[
              { value: "en", label: "English (LTR)" },
              { value: "ur", label: "Urdu — اردو (RTL)" },
            ]}
          />

          <div className="pt-2 border-t border-[#193A65] space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#A7B8D0]">
              Starter Questions
            </p>
            {starters.map((st) => (
              <button
                key={st}
                type="button"
                dir={language === "ur" ? "rtl" : "ltr"}
                onClick={() => void sendPrompt(st)}
                className={cn(
                  "w-full text-start rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#8B5CF6] p-3 text-xs text-[#A7B8D0] hover:text-white transition-colors cursor-pointer",
                  language === "ur" && "font-urdu text-sm"
                )}
              >
                {st}
              </button>
            ))}
          </div>

          {selectedDoc && (
            <div className="pt-2 border-t border-[#193A65] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#A7B8D0]">
                Quick Tool Handoff
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link href={`/quiz?doc=${selectedDoc.id}`}>
                  <Button size="sm" variant="secondary" className="w-full" icon={<HelpCircle className="h-3.5 w-3.5" />}>
                    Quiz Me
                  </Button>
                </Link>
                <Link href={`/analysis?doc=${selectedDoc.id}&tab=flashcards`}>
                  <Button size="sm" variant="secondary" className="w-full" icon={<Layers className="h-3.5 w-3.5" />}>
                    Flashcards
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>

        {/* Right: Chat Stream */}
        <Card accentTop="#F472B6" className="lg:col-span-8 flex flex-col min-h-[520px]">
          <div className="flex items-center justify-between border-b border-[#193A65] pb-3 mb-4">
            <div className="flex items-center gap-2.5">
              <BotMessageSquare className="h-5 w-5 text-[#F472B6]" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  {selectedDoc?.title || "Select a Document"}
                </h3>
                <p className="text-[11px] text-[#A7B8D0]">
                  Strictly grounded in document chunks · Refuses outside guesses
                </p>
              </div>
            </div>
            <Badge tone="violet">Live Stream</Badge>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pe-1 max-h-[380px]">
            {docMessages.map((msg) => {
              let citations: string[] = [];
              try {
                citations = JSON.parse(msg.citationsJson) as string[];
              } catch {
                citations = [];
              }
              const isUser = msg.role === "user";
              const msgUrdu = msg.language === "ur";

              return (
                <div
                  key={msg.id}
                  className={cn("flex flex-col", isUser ? "items-end" : "items-start")}
                >
                  <div
                    dir={msgUrdu ? "rtl" : "ltr"}
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed",
                      isUser
                        ? "bg-gradient-to-r from-[#147BFF] to-[#075BEE] text-white"
                        : "bg-[#06142B] border border-[#193A65] text-white",
                      msgUrdu && "font-urdu text-base"
                    )}
                  >
                    <p>{msg.content}</p>
                    {citations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-[#193A65]">
                        {citations.map((c) => (
                          <Badge key={c} tone="cyan">
                            <BookOpen className="h-3 w-3" /> {c}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {streamingText && (
              <div className="flex items-start">
                <div
                  dir={language === "ur" ? "rtl" : "ltr"}
                  className={cn(
                    "max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm bg-[#06142B] border border-[#F472B6]/60 text-white",
                    language === "ur" && "font-urdu text-base"
                  )}
                >
                  {streamingText}
                  <span className="inline-block w-1.5 h-4 bg-[#00D9FF] ms-1 animate-pulse align-middle" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 py-3 border-t border-[#193A65] mt-3">
            <button
              type="button"
              onClick={() => void sendPrompt("Explain the last point simply using only the document.")}
              className="rounded-lg bg-[#06142B] border border-[#193A65] hover:border-[#00D9FF] px-2.5 py-1 text-[11px] text-[#A7B8D0] hover:text-white cursor-pointer"
            >
              Explain simply
            </button>
            <button
              type="button"
              onClick={() => void sendPrompt("Give a concrete example from the document.")}
              className="rounded-lg bg-[#06142B] border border-[#193A65] hover:border-[#00D9FF] px-2.5 py-1 text-[11px] text-[#A7B8D0] hover:text-white cursor-pointer"
            >
              Give an example
            </button>
            {selectedDoc && (
              <>
                <Link
                  href={`/quiz?doc=${selectedDoc.id}`}
                  className="rounded-lg bg-[#FFB84D]/15 border border-[#FFB84D]/40 px-2.5 py-1 text-[11px] text-[#FFCE7A] hover:brightness-110"
                >
                  Quiz me on this →
                </Link>
                <Link
                  href={`/analysis?doc=${selectedDoc.id}&tab=flashcards`}
                  className="rounded-lg bg-[#F472B6]/15 border border-[#F472B6]/40 px-2.5 py-1 text-[11px] text-[#F99AC9] hover:brightness-110"
                >
                  Make flash cards from this →
                </Link>
              </>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(question);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              dir="auto"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                language === "ur"
                  ? "اپنی دستاویز سے متعلق سوال پوچھیں..."
                  : "Ask a question grounded in this document..."
              }
              className={cn(
                "flex-1 h-11 rounded-xl bg-[#06142B] border border-[#193A65] px-4 text-sm text-white placeholder:text-[#A7B8D0]/60 focus:border-[#00D9FF] focus:outline-none",
                language === "ur" && "font-urdu"
              )}
            />
            <Button type="submit" variant="primary" loading={sending} icon={<Send className="h-4 w-4" />}>
              Ask
            </Button>
          </form>
        </Card>
      </div>

      {/* Section 9 Charts & Conversations Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Questions per Day"
          subtitle="Tutor query volume across study days"
          accentColor="#8B5CF6"
          empty={dayBuckets.length === 0}
        >
          <CognitoBarChart
            data={dayBuckets}
            xKey="day"
            bars={[{ key: "count", name: "Questions", color: "#8B5CF6" }]}
          />
        </ChartCard>

        <ChartCard
          title="Topics Asked"
          subtitle="Conceptual subjects explored with AI Tutor"
          accentColor="#F472B6"
          empty={topicDonut.length === 0}
        >
          <CognitoDonutChart
            data={topicDonut}
            centerLabel="Replies"
            centerValue={messages.filter((m) => m.role === "assistant").length}
          />
        </ChartCard>
      </div>

      <DataTable
        title="Tutor Conversations"
        subtitle="Saved study threads grouped by document and topic"
        data={conversationRows}
        columns={convCols}
        csvFileName="cognito-tutor-conversations.csv"
      />
    </div>
  );
}
