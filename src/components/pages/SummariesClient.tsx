"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SummaryWorkspace, type SummaryRecord } from "@/components/workspace/SummaryWorkspace";

export function SummariesClient({
  documents,
  allSummaries,
}: {
  documents: Array<{ id: string; title: string; wordCount: number }>;
  allSummaries: SummaryRecord[];
}) {
  const { lang } = useLanguage();
  const [docId, setDocId] = useState(documents[0]?.id ?? "");
  const [summaries, setSummaries] = useState<SummaryRecord[]>(allSummaries);

  const selectedDoc = documents.find((d) => d.id === docId) ?? documents[0];
  const docSummaries = summaries.filter((s) => s.documentId === docId);
  const meta = PAGE_TITLES[lang].summaries!;

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        icon={<FileText className="h-6 w-6" />}
        accentColor="#21D6A0"
        secondaryColor="#00D9FF"
        isUrdu={lang === "ur"}
        actions={
          documents.length > 0 ? (
            <Select
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              options={documents.map((d) => ({ value: d.id, label: d.title }))}
            />
          ) : undefined
        }
      />

      {!selectedDoc ? (
        <EmptyState
          title="No Documents Available"
          description="Upload a document first to generate grounded AI summaries."
          accentColor="#21D6A0"
          action={
            <Link href="/library?upload=1">
              <Button variant="primary">Upload Document</Button>
            </Link>
          }
        />
      ) : (
        <SummaryWorkspace
          key={selectedDoc.id}
          documentId={selectedDoc.id}
          documentTitle={selectedDoc.title}
          originalWordCount={selectedDoc.wordCount}
          initialSummaries={docSummaries}
          allUserSummaries={summaries}
          onCreated={(s) => setSummaries((prev) => [s, ...prev])}
        />
      )}
    </div>
  );
}
