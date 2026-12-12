"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Page numbers with ellipses, e.g. 1 … 4 5 6 … 12 */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "…")[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) out.push("…");
  for (let p = from; p <= to; p++) out.push(p);
  if (to < total - 1) out.push("…");
  out.push(total);
  return out;
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5 flex-wrap">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="h-10 px-3 inline-flex items-center gap-1 border-2 border-gray-200 bg-white text-xs font-bold uppercase tracking-wider disabled:opacity-40 hover:border-sortd-black"
      >
        <ChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Prev</span>
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="w-8 text-center text-sortd-grey font-bold">…</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`h-10 min-w-10 px-3 border-2 text-xs font-bold tabular-nums ${
              p === page ? "bg-sortd-yellow border-sortd-yellow text-sortd-black" : "bg-white border-gray-200 text-sortd-grey hover:border-sortd-black"
            }`}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="h-10 px-3 inline-flex items-center gap-1 border-2 border-gray-200 bg-white text-xs font-bold uppercase tracking-wider disabled:opacity-40 hover:border-sortd-black"
      >
        <span className="hidden sm:inline">Next</span><ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}
