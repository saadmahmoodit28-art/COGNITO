"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  LayoutDashboard,
  FileSearch,
  Library,
  BotMessageSquare,
  Sparkles,
  BarChart3,
  Settings,
  History,
  Globe,
  PanelLeft,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

export interface CommandDocumentItem {
  id: string;
  title: string;
  fileType: string;
  language: string;
}

export function CommandPalette({
  open,
  onClose,
  documents,
  onToggleLanguage,
  onToggleSidebar,
}: {
  open: boolean;
  onClose: () => void;
  documents: CommandDocumentItem[];
  onToggleLanguage: () => void;
  onToggleSidebar: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo(() => {
    const nav = [
      { id: "nav-dash", label: "Go to Dashboard", group: "Pages", href: "/dashboard", icon: LayoutDashboard, hint: "12-col Bento" },
      { id: "nav-analysis", label: "Open AI Document Analysis", group: "Pages", href: "/analysis", icon: FileSearch, hint: "Split-Pane 42/58" },
      { id: "nav-lib", label: "Open My Library", group: "Pages", href: "/library", icon: Library, hint: "Uploads & Files" },
      { id: "nav-tutor", label: "Launch AI Tutor", group: "Pages", href: "/tutor", icon: BotMessageSquare, hint: "Grounded Chat" },
      { id: "nav-quiz", label: "Open Quiz & MCQ Studio", group: "Pages", href: "/quiz", icon: Sparkles, hint: "Practice & Exam" },
      { id: "nav-sum", label: "Open AI Summaries", group: "Pages", href: "/summaries", icon: FileText, hint: "4 Modes" },
      { id: "nav-ana", label: "Open Learning Analytics", group: "Pages", href: "/analytics", icon: BarChart3, hint: "Metrics" },
      { id: "nav-set", label: "Open Settings", group: "Pages", href: "/settings", icon: Settings, hint: "Preferences" },
      { id: "nav-his", label: "Open Activity History", group: "Pages", href: "/history", icon: History, hint: "Timeline" },
    ];

    const docEntries = documents.map((d) => ({
      id: `doc-${d.id}`,
      label: d.title,
      group: "Documents",
      href: `/analysis?doc=${d.id}`,
      icon: FileText,
      hint: `${d.fileType} · ${d.language.toUpperCase()}`,
    }));

    const quickCmds = [
      {
        id: "cmd-lang",
        label: "Switch Language (EN | اردو RTL)",
        group: "Commands",
        onRun: onToggleLanguage,
        icon: Globe,
        hint: "Toggle RTL",
      },
      {
        id: "cmd-rail",
        label: "Toggle Sidebar Rail (240px / 72px)",
        group: "Commands",
        onRun: onToggleSidebar,
        icon: PanelLeft,
        hint: "Layout",
      },
    ];

    const combined = [...docEntries, ...nav, ...quickCmds];
    const q = query.trim().toLowerCase();
    if (!q) return combined.slice(0, 14);
    return combined.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [documents, query, onToggleLanguage, onToggleSidebar]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx((i) => (actions.length ? (i + 1) % actions.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx((i) => (actions.length ? (i - 1 + actions.length) % actions.length : 0));
      } else if (e.key === "Enter" && actions[selectedIdx]) {
        e.preventDefault();
        const chosen = actions[selectedIdx]!;
        if ("href" in chosen && chosen.href) {
          router.push(chosen.href);
        } else if ("onRun" in chosen && chosen.onRun) {
          chosen.onRun();
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, actions, selectedIdx, router, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4 bg-[#020817]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#0B2042] border border-[#147BFF]/60 shadow-[0_24px_64px_-12px_rgba(20,123,255,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-12 border-b border-[#193A65] bg-[#081A35]">
          <Search className="h-4 w-4 text-[#00D9FF] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to document, tool, or command..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-[#A7B8D0]/65 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-[#A7B8D0] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
          {actions.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#A7B8D0]">No matching documents or tools.</p>
          ) : (
            actions.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    if ("href" in item && item.href) router.push(item.href);
                    else if ("onRun" in item && item.onRun) item.onRun();
                    onClose();
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start transition-colors cursor-pointer",
                    active
                      ? "bg-[#147BFF]/20 border border-[#147BFF]/60 text-white"
                      : "border border-transparent text-[#A7B8D0] hover:text-white hover:bg-[#06142B]"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[#00D9FF]" : "text-[#A7B8D0]")} />
                    <span className="text-xs sm:text-sm font-medium truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] uppercase tracking-wider text-[#A7B8D0] bg-[#06142B] border border-[#193A65] px-2 py-0.5 rounded-md">
                      {item.group}
                    </span>
                    <span className="text-[11px] text-[#00D9FF]">{item.hint}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#193A65] bg-[#081A35] flex items-center justify-between text-[11px] text-[#A7B8D0]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span className="text-[#00D9FF] font-semibold">COGNITO Quick Switch</span>
        </div>
      </div>
    </div>
  );
}
