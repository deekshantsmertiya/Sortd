"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSiteSettings, DEFAULT_LISTING_SETTINGS } from "@/lib/siteSettings";
import type { Article } from "@/types";

/**
 * Tailwind grid-cols classes per "cards per row" + "mobile cards per row" setting.
 * Written out in full so the Tailwind content scanner (which only matches literal
 * strings) picks every variant up — a computed/templated class name would be missed.
 */
const GRID_COLS: Record<1 | 2, Record<number, string>> = {
  1: {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-6",
  },
  2: {
    1: "grid-cols-2 lg:grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    5: "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
    6: "grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-6",
  },
};

export function gridColsClass(columns: number, mobileColumns: number): string {
  const c = Math.min(Math.max(Math.round(columns) || 4, 1), 6);
  const m = (Math.round(mobileColumns) === 2 ? 2 : 1) as 1 | 2;
  return GRID_COLS[m][c];
}

interface UseArticleListingOptions {
  /** Current page (1-based), only used in pagination mode. */
  page: number;
  onPageChange: (page: number) => void;
}

/**
 * Drives a "view all" article grid from the admin's Listing & Pagination settings:
 * slices the list for pagination mode, or grows it in batches for infinite scroll.
 */
export function useArticleListing(articles: Article[], { page, onPageChange }: UseArticleListingOptions) {
  const { data: settings } = useSiteSettings();

  // The very first client render must render exactly what the server did (the
  // defaults — the server never sees localStorage), or React throws a hydration
  // error. Only switch to the admin's real settings once mounted, same as every
  // other localStorage-backed value on the site (see lib/hydration.ts).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const listing = mounted ? settings?.listing ?? DEFAULT_LISTING_SETTINGS : DEFAULT_LISTING_SETTINGS;

  const itemsPerPage = Math.max(1, listing.itemsPerPage);
  const mode = listing.mode;
  const columns = listing.columns;
  const mobileColumns = listing.mobileColumns;

  const total = articles.length;
  const totalPages = Math.max(1, Math.ceil(total / itemsPerPage));
  const clampedPage = Math.min(Math.max(1, page || 1), totalPages);

  // Infinite scroll's visible count resets whenever the list or the batch size changes
  // (e.g. a different category filter, or the admin saving a new "items per page").
  const resetKey = `${total}:${itemsPerPage}:${mode}`;
  const [visibleCount, setVisibleCount] = useState(itemsPerPage);
  const lastResetKey = useRef("");
  useEffect(() => {
    if (lastResetKey.current !== resetKey) {
      lastResetKey.current = resetKey;
      setVisibleCount(itemsPerPage);
    }
  }, [resetKey, itemsPerPage]);

  const pageItems = useMemo(() => {
    if (mode === "infinite") return articles.slice(0, visibleCount);
    return articles.slice((clampedPage - 1) * itemsPerPage, clampedPage * itemsPerPage);
  }, [articles, mode, visibleCount, clampedPage, itemsPerPage]);

  const hasMore = mode === "infinite" && visibleCount < total;

  // Smoothly grows the visible batch as the sentinel scrolls into view.
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (mode !== "infinite") return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(total, c + itemsPerPage));
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode, total, itemsPerPage]);

  const shown = mode === "infinite" ? visibleCount : clampedPage * itemsPerPage;
  const from = total ? (mode === "infinite" ? 1 : (clampedPage - 1) * itemsPerPage + 1) : 0;
  const to = Math.min(shown, total);

  return {
    mode,
    columns,
    mobileColumns,
    gridClass: gridColsClass(columns, mobileColumns),
    pageItems,
    totalPages,
    page: clampedPage,
    onPageChange,
    hasMore,
    sentinelRef,
    itemsPerPage,
    total,
    from,
    to,
  };
}

export type ArticleListing = ReturnType<typeof useArticleListing>;
