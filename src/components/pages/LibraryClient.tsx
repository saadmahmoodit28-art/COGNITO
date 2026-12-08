"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Library,
  LayoutGrid,
  List,
  Star,
  Trash2,
  Pencil,
  UploadCloud,
  ExternalLink,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { PAGE_TITLES } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Overlays";
import { EmptyState } from "@/components/ui/EmptyState";
import { DocumentUploadCard } from "@/components/workspace/DocumentUploadCard";
import { ChartCard, CognitoBarChart, CognitoDonutChart } from "@/components/charts/CognitoCharts";
import { DataTable, type DataColumn } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export interface LibraryDocument {
  id: string;
  title: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  language: string;
  pageCount: number;
  wordCount: number;
  readingTimeMin: number;
  tagsJson: string;
  isFavorite: boolean;
  status: string;
  isDemo: boolean;
  createdAt: string | Date;
}

export function LibraryClient({
  initialDocuments,
  docsByType,
  uploadsPerDay,
  initialQuery = "",
  openUploadByDefault = false,
}: {
  initialDocuments: LibraryDocument[];
  docsByType: Array<{ name: string; value: number }>;
  uploadsPerDay: Array<{ label: string; uploads: number }>;
  initialQuery?: string;
  openUploadByDefault?: boolean;
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { pushToast } = useToast();

  const [docs, setDocs] = useState<LibraryDocument[]>(initialDocuments);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState(initialQuery);
  const [langFilter, setLangFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [uploadModalOpen, setUploadModalOpen] = useState(openUploadByDefault);
  const [renameDoc, setRenameDoc] = useState<LibraryDocument | null>(null);
  const [renameText, setRenameText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<LibraryDocument | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      if (langFilter !== "ALL" && d.language !== langFilter) return false;
      if (typeFilter !== "ALL" && d.fileType !== typeFilter) return false;
      if (q) {
        return (
          d.title.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q) ||
          d.tagsJson.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [docs, query, langFilter, typeFilter]);

  const toggleFavorite = async (doc: LibraryDocument) => {
    const next = !doc.isFavorite;
    const resp = await fetch(`/api/documents/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: next }),
    });
    if (resp.ok) {
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, isFavorite: next } : d)));
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameDoc || !renameText.trim()) return;
    const resp = await fetch(`/api/documents/${renameDoc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: renameText.trim() }),
    });
    if (resp.ok) {
      setDocs((prev) =>
        prev.map((d) => (d.id === renameDoc.id ? { ...d, title: renameText.trim() } : d))
      );
      setRenameDoc(null);
      pushToast("Document renamed.", "success");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const resp = await fetch(`/api/documents/${deleteTarget.id}`, { method: "DELETE" });
    if (resp.ok) {
      setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      setDeleteTarget(null);
      pushToast("Document deleted from library.", "info");
    }
  };

  const tableCols: DataColumn<LibraryDocument>[] = [
    {
      key: "title",
      label: "Name",
      sortable: true,
      render: (r) => (
        <Link href={`/analysis?doc=${r.id}`} className="font-semibold text-white hover:text-[#00D9FF]">
          {r.title}
        </Link>
      ),
    },
    {
      key: "fileType",
      label: "Type",
      sortable: true,
      render: (r) => <Badge tone="violet">{r.fileType}</Badge>,
    },
    {
      key: "language",
      label: "Language",
      sortable: true,
      render: (r) => <Badge tone={r.language === "ur" ? "cyan" : "blue"}>{r.language.toUpperCase()}</Badge>,
    },
    {
      key: "pageCount",
      label: "Pages",
      sortable: true,
      render: (r) => <span className="text-[#A7B8D0]">{r.pageCount}</span>,
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      sortValue: (r) => new Date(r.createdAt).getTime(),
      csvValue: (r) => new Date(r.createdAt).toLocaleDateString(),
      render: (r) => <span className="text-[#A7B8D0]">{new Date(r.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: "tags",
      label: "Tags",
      render: (r) => {
        let tags: string[] = [];
        try {
          tags = JSON.parse(r.tagsJson) as string[];
        } catch {
          tags = [];
        }
        return (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 2).map((t) => (
              <Badge key={t} tone="neutral">
                {t}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <Badge tone={r.status === "READY" ? "mint" : "error"}>{r.status}</Badge>,
    },
  ];

  const meta = PAGE_TITLES[lang].library!;

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        icon={<Library className="h-6 w-6" />}
        accentColor="#8B5CF6"
        secondaryColor="#147BFF"
        isUrdu={lang === "ur"}
        actions={
          <Button
            variant="primary"
            onClick={() => setUploadModalOpen(true)}
            icon={<UploadCloud className="h-4 w-4" />}
          >
            Upload Document
          </Button>
        }
      />

      {/* Filter & View Bar */}
      <Card accentTop="#8B5CF6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="w-full sm:w-64">
              <Input
                placeholder="Search library by title or tag..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={[
                { value: "ALL", label: "All Formats" },
                { value: "PDF", label: "PDF" },
                { value: "DOCX", label: "DOCX" },
                { value: "PPTX", label: "PPTX" },
                { value: "TXT", label: "TXT" },
                { value: "PASTE", label: "Pasted Notes" },
              ]}
            />
            <Select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              options={[
                { value: "ALL", label: "All Languages" },
                { value: "en", label: "English" },
                { value: "ur", label: "Urdu (RTL)" },
              ]}
            />
          </div>

          <div className="inline-flex rounded-xl bg-[#06142B] border border-[#193A65] p-1 self-start">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              className={cn(
                "p-2 rounded-lg transition-colors cursor-pointer",
                view === "grid" ? "bg-[#8B5CF6] text-white" : "text-[#A7B8D0] hover:text-white"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              className={cn(
                "p-2 rounded-lg transition-colors cursor-pointer",
                view === "list" ? "bg-[#8B5CF6] text-white" : "text-[#A7B8D0] hover:text-white"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Grid / List Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No documents match your filters"
          description="Upload a PDF, DOCX, PPTX, TXT or paste study material to populate your library."
          accentColor="#8B5CF6"
          action={
            <Button onClick={() => setUploadModalOpen(true)} icon={<UploadCloud className="h-4 w-4" />}>
              Upload First Document
            </Button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((doc) => {
            let tags: string[] = [];
            try {
              tags = JSON.parse(doc.tagsJson) as string[];
            } catch {
              tags = [];
            }
            return (
              <Card key={doc.id} hover accentTop="#8B5CF6" className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="violet">{doc.fileType}</Badge>
                      <Badge tone={doc.language === "ur" ? "cyan" : "blue"}>
                        {doc.language === "ur" ? "اردو RTL" : "English"}
                      </Badge>
                      {doc.isDemo && <Badge tone="neutral">Seed</Badge>}
                    </div>
                    <button
                      type="button"
                      aria-label="Toggle favorite"
                      onClick={() => void toggleFavorite(doc)}
                      className="p-1.5 rounded-lg hover:bg-[#06142B] cursor-pointer"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          doc.isFavorite ? "fill-[#FFB84D] text-[#FFB84D]" : "text-[#A7B8D0]"
                        )}
                      />
                    </button>
                  </div>

                  <div dir={doc.language === "ur" ? "rtl" : "ltr"}>
                    <Link
                      href={`/analysis?doc=${doc.id}`}
                      className={cn(
                        "text-base font-bold text-white hover:text-[#00D9FF] line-clamp-2",
                        doc.language === "ur" && "font-urdu text-lg"
                      )}
                    >
                      {doc.title}
                    </Link>
                    <p className="text-xs text-[#A7B8D0] mt-1">
                      {doc.pageCount} pages · {doc.wordCount} words · {doc.readingTimeMin} min read
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <Badge key={t} tone="neutral">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#193A65]">
                  <Link href={`/analysis?doc=${doc.id}`}>
                    <Button size="sm" variant="primary" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                      Analyze
                    </Button>
                  </Link>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Rename document"
                      onClick={() => {
                        setRenameDoc(doc);
                        setRenameText(doc.title);
                      }}
                      className="p-2 rounded-lg text-[#A7B8D0] hover:text-white hover:bg-[#06142B] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete document"
                      onClick={() => setDeleteTarget(doc)}
                      className="p-2 rounded-lg text-[#A7B8D0] hover:text-[#E05263] hover:bg-[#06142B] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* Section 9 Charts & Sortable Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Documents by File Type"
          subtitle="Distribution across PDF, DOCX, PPTX, TXT & notes"
          accentColor="#8B5CF6"
          empty={docsByType.length === 0}
        >
          <CognitoDonutChart data={docsByType} centerLabel="Files" centerValue={docs.length} />
        </ChartCard>

        <ChartCard
          title="Uploads per Day"
          subtitle="Recent study document ingestion rate"
          accentColor="#147BFF"
          empty={uploadsPerDay.length === 0}
        >
          <CognitoBarChart
            data={uploadsPerDay}
            xKey="label"
            bars={[{ key: "uploads", name: "Uploads", color: "#8B5CF6" }]}
          />
        </ChartCard>
      </div>

      <DataTable
        title="Full Library Table"
        subtitle="Sortable study document repository with CSV export"
        data={filtered}
        columns={tableCols}
        csvFileName="cognito-library.csv"
      />

      {/* Upload Modal */}
      <Modal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Study Document"
        description="Files stay strictly scoped to your account and are validated up to 20 MB."
        maxWidth="max-w-xl"
      >
        <DocumentUploadCard
          onUploaded={(id) => {
            setUploadModalOpen(false);
            router.push(`/analysis?doc=${id}`);
          }}
        />
      </Modal>

      {/* Rename Modal */}
      <Modal open={Boolean(renameDoc)} onClose={() => setRenameDoc(null)} title="Rename Document">
        <form onSubmit={handleRename} className="space-y-4">
          <Input label="Document Title" value={renameText} onChange={(e) => setRenameText(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRenameDoc(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={<Check className="h-4 w-4" />}>
              Save Title
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Document?"
        description="This permanently removes the document and its summaries, flashcards, quizzes, audio, and tutor messages."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()} icon={<Trash2 className="h-4 w-4" />}>
            Delete Permanently
          </Button>
        </div>
      </Modal>
    </div>
  );
}
