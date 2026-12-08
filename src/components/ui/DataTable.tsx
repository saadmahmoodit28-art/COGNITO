"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpDown, Download, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";

export interface DataColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  csvValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T extends { id?: string }>({
  title,
  subtitle,
  data,
  columns,
  searchPlaceholder = "Search rows...",
  searchFilter,
  filterOptions,
  filterPredicate,
  csvFileName = "cognito-export.csv",
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or create a new item.",
  pageSize = 10,
}: {
  title?: string;
  subtitle?: string;
  data: T[];
  columns: DataColumn<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  filterOptions?: Array<{ label: string; value: string }>;
  filterPredicate?: (row: T, filterValue: string) => boolean;
  csvFileName?: string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
}) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((row) => {
      if (activeFilter !== "ALL" && filterPredicate && !filterPredicate(row, activeFilter)) {
        return false;
      }
      if (q && searchFilter) {
        return searchFilter(row, q);
      }
      if (q) {
        return JSON.stringify(row).toLowerCase().includes(q);
      }
      return true;
    });
  }, [data, query, activeFilter, filterPredicate, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const av = col.sortValue ? col.sortValue(a) : String((a as Record<string, unknown>)[col.key] ?? "");
      const bv = col.sortValue ? col.sortValue(b) : String((b as Record<string, unknown>)[col.key] ?? "");
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
    setPage(1);
  };

  const exportCsv = () => {
    const headers = columns.map((c) => `"${c.label.replace(/"/g, '""')}"`).join(",");
    const rows = sorted.map((row) =>
      columns
        .map((c) => {
          const val = c.csvValue
            ? c.csvValue(row)
            : String((row as Record<string, unknown>)[c.key] ?? "");
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const blob = new Blob([[headers, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = csvFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-[16px] bg-[#0B2042] border border-[#193A65] shadow-cognito-card overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-[#193A65] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          {title && <h3 className="text-sm sm:text-base font-bold text-white">{title}</h3>}
          {subtitle && <p className="text-xs text-[#A7B8D0] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[180px] sm:w-56">
            <Search className="h-3.5 w-3.5 text-[#A7B8D0] absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full h-9 rounded-xl bg-[#06142B] border border-[#193A65] ps-8 pe-3 text-xs text-white placeholder:text-[#A7B8D0]/60 focus:border-[#00D9FF] focus:outline-none"
            />
          </div>

          {filterOptions && filterOptions.length > 0 && (
            <select
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter table rows"
              className="h-9 rounded-xl bg-[#06142B] border border-[#193A65] px-3 text-xs text-white focus:border-[#00D9FF] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={exportCsv}
            icon={<Download className="h-3.5 w-3.5" />}
          >
            CSV
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-5 space-y-2.5">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : pageRows.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-semibold text-white">{emptyTitle}</p>
          <p className="text-xs text-[#A7B8D0] mt-1">{emptyDescription}</p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Sticky-Header Table */}
          <div className="hidden md:block overflow-x-auto max-h-[440px]">
            <table className="w-full text-start border-collapse">
              <thead className="sticky top-0 z-10 bg-[#081A35] border-b border-[#193A65]">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={cn(
                        "px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#A7B8D0] whitespace-nowrap",
                        col.className
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
                        >
                          <span>{col.label}</span>
                          <ArrowUpDown className="h-3 w-3 text-[#00D9FF]" />
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row, idx) => (
                  <tr
                    key={row.id ?? idx}
                    className={cn(
                      "border-b border-[#193A65]/50 transition-all hover:bg-[#147BFF]/10 hover:shadow-[inset_0_0_24px_rgba(20,123,255,0.12)]",
                      idx % 2 === 0 ? "bg-[#06142B]/70" : "bg-[#0B2042]"
                    )}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={cn("px-4 py-3 text-xs sm:text-sm text-white", col.className)}>
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden divide-y divide-[#193A65]">
            {pageRows.map((row, idx) => (
              <div
                key={row.id ?? idx}
                className={cn("p-4 space-y-2", idx % 2 === 0 ? "bg-[#06142B]/70" : "bg-[#0B2042]")}
              >
                {columns.map((col) => (
                  <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                    <span className="uppercase tracking-wider text-[10px] font-semibold text-[#A7B8D0] shrink-0">
                      {col.label}
                    </span>
                    <div className="text-end text-white">{col.render(row)}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3 border-t border-[#193A65] bg-[#081A35] flex items-center justify-between text-xs text-[#A7B8D0]">
            <span>
              Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, sorted.length)} of{" "}
              {sorted.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="rounded-lg p-1.5 border border-[#193A65] bg-[#06142B] text-white disabled:opacity-40 hover:border-[#00D9FF] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="font-semibold text-white">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="rounded-lg p-1.5 border border-[#193A65] bg-[#06142B] text-white disabled:opacity-40 hover:border-[#00D9FF] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
