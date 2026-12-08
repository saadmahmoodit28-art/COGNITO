"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileText, Type, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXT = [".pdf", ".docx", ".pptx", ".txt"];

export function DocumentUploadCard({
  onUploaded,
  compact = false,
}: {
  onUploaded?: (documentId: string) => void;
  compact?: boolean;
}) {
  const { pushToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  const validateFile = (f: File): string | null => {
    const lower = f.name.toLowerCase();
    if (!ALLOWED_EXT.some((ext) => lower.endsWith(ext))) {
      return "Unsupported format. Allowed types: PDF, DOCX, PPTX, TXT.";
    }
    if (f.size > MAX_BYTES) {
      return "File exceeds the 20 MB maximum upload limit.";
    }
    if (f.size === 0) {
      return "File appears empty.";
    }
    return null;
  };

  const handleFilePick = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    const err = validateFile(file);
    if (err) {
      setError(err);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async () => {
    setError(null);
    if (mode === "file" && !selectedFile) {
      setError("Please select or drop a PDF, DOCX, PPTX, or TXT file.");
      return;
    }
    if (mode === "paste" && pastedText.trim().length < 15) {
      setError("Please paste at least 15 characters of study material.");
      return;
    }

    setUploading(true);
    setProgress(22);
    setStatusLabel("Validating & uploading document...");

    try {
      const form = new FormData();
      form.append("title", title.trim());
      if (mode === "file" && selectedFile) {
        form.append("file", selectedFile);
      } else {
        form.append("pastedText", pastedText);
      }

      const timer = setInterval(() => {
        setProgress((p) => (p < 84 ? p + 12 : p));
        setStatusLabel("Extracting text, detecting language & chunking pages...");
      }, 450);

      const resp = await fetch("/api/documents", {
        method: "POST",
        body: form,
      });
      clearInterval(timer);

      const json = (await resp.json()) as {
        error?: string;
        document?: { id: string; title: string; language: string; pageCount: number };
      };

      if (!resp.ok || !json.document) {
        setError(json.error || "Document processing failed.");
        setProgress(0);
        setUploading(false);
        return;
      }

      setProgress(100);
      setStatusLabel("Ready in My Library!");
      pushToast(
        `Processed "${json.document.title}" (${json.document.language.toUpperCase()} · ${json.document.pageCount} pages)`,
        "success"
      );
      setSelectedFile(null);
      setPastedText("");
      setTitle("");
      onUploaded?.(json.document.id);
    } catch {
      setError("Network error while uploading document.");
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-[#06142B] border border-[#193A65] p-1">
          <button
            type="button"
            onClick={() => setMode("file")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              mode === "file" ? "bg-[#147BFF] text-white" : "text-[#A7B8D0] hover:text-white"
            )}
          >
            <UploadCloud className="h-3.5 w-3.5" /> File Upload
          </button>
          <button
            type="button"
            onClick={() => setMode("paste")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              mode === "paste" ? "bg-[#147BFF] text-white" : "text-[#A7B8D0] hover:text-white"
            )}
          >
            <Type className="h-3.5 w-3.5" /> Paste Text
          </button>
        </div>
        <span className="text-[11px] text-[#A7B8D0]">PDF · DOCX · PPTX · TXT (Max 20 MB)</span>
      </div>

      <Input
        label="Document Title (optional)"
        placeholder="e.g., Neural Networks Chapter 4 or اردو مضمون"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      {mode === "file" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFilePick(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={cn(
            "rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer",
            dragOver
              ? "border-[#00D9FF] bg-[#147BFF]/15"
              : "border-[#193A65] bg-[#06142B]/80 hover:border-[#147BFF]",
            compact && "p-4"
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.pptx,.txt"
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />
          {selectedFile ? (
            <div className="flex flex-col items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-[#21D6A0]" />
              <p className="text-sm font-bold text-white">{selectedFile.name}</p>
              <p className="text-xs text-[#A7B8D0]">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Ready to extract
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="h-11 w-11 rounded-2xl bg-[#147BFF]/15 border border-[#147BFF]/40 flex items-center justify-center text-[#00D9FF]">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-white">
                Drop your study document here or click to browse
              </p>
              <p className="text-xs text-[#A7B8D0]">
                Automatic English &amp; Urdu detection with page-level source indexing
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <label htmlFor="paste-study-text" className="text-xs font-semibold text-[#A7B8D0]">
            Paste Study Notes (English or Urdu)
          </label>
          <textarea
            id="paste-study-text"
            dir="auto"
            rows={compact ? 4 : 6}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste lecture notes, article paragraphs, or Urdu text here..."
            className="w-full rounded-xl bg-[#06142B] border border-[#193A65] p-3.5 text-sm text-white placeholder:text-[#A7B8D0]/60 focus:border-[#00D9FF] focus:outline-none"
          />
        </div>
      )}

      {uploading && <ProgressBar value={progress} label={statusLabel} color="#00D9FF" />}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[#E05263]/15 border border-[#E05263]/50 px-3.5 py-2.5 text-xs text-[#FFB4BE]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="button"
        variant="signature"
        className="w-full"
        loading={uploading}
        onClick={handleUpload}
        icon={<UploadCloud className="h-4 w-4" />}
      >
        {uploading ? "Processing Document..." : "Upload & Extract Document"}
      </Button>
    </div>
  );
}
