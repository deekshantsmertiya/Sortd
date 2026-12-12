"use client";

import React from "react";
import ArticleCard from "@/components/common/ArticleCard";
import Pagination from "@/components/common/Pagination";
import type { ArticleListing as ArticleListingState } from "@/hooks/useArticleListing";

/**
 * Renders a "view all" article grid plus its footer: page numbers in pagination mode,
 * or a sentinel that grows the list as it scrolls into view in infinite-scroll mode.
 * Drive it with `useArticleListing` so every listing page shares the same behaviour.
 */
export default function ArticleListing({ listing }: { listing: ArticleListingState }) {
  const { gridClass, pageItems, mode, totalPages, page, onPageChange, hasMore, sentinelRef } = listing;

  return (
    <>
      <div className={`grid ${gridClass} gap-6`}>
        {pageItems.map((article) => (
          <div key={article.id} className="animate-card-in">
            <ArticleCard article={article} />
          </div>
        ))}
      </div>

      {mode === "infinite" ? (
        hasMore && (
          <div ref={sentinelRef} className="flex items-center justify-center gap-2 py-10" aria-live="polite">
            <span className="w-5 h-5 rounded-full border-2 border-gray-200 border-t-sortd-black animate-spin" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-sortd-grey">Loading more stories…</span>
          </div>
        )
      ) : (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      )}
    </>
  );
}
