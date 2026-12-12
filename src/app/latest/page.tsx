"use client";

import React, { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import ArticleListing from "@/components/common/ArticleListing";
import EmptyState from "@/components/common/EmptyState";
import { useArticles } from "@/hooks/useArticles";
import { useCategories } from "@/hooks/categoryStyles";
import { useArticleListing } from "@/hooks/useArticleListing";
import { usePageSeo } from "@/lib/siteSettings";
import type { Article } from "@/types";

/** Newest first: real publish time when known, otherwise keep the stored order (newest are stored first). */
function sortNewest(list: Article[]): Article[] {
  return list
    .map((a, i) => ({ a, i, t: a.publishedAtIso ? Date.parse(a.publishedAtIso) : NaN }))
    .sort((x, y) => {
      if (!isNaN(x.t) && !isNaN(y.t)) return y.t - x.t;
      if (!isNaN(x.t)) return -1;
      if (!isNaN(y.t)) return 1;
      return x.i - y.i;
    })
    .map((x) => x.a);
}

function LatestContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { data: articles = [] } = useArticles();
  const { data: categories = [] } = useCategories();

  usePageSeo("latest", {
    title: "Latest Stories",
    description: "The newest stories from Dubai — news, culture and community in 60 seconds.",
  });

  const category = (params.get("category") || "").toUpperCase();

  const filtered = useMemo(() => {
    let list = sortNewest(articles);
    if (category) list = list.filter((a) => a.category.toUpperCase() === category);
    return list;
  }, [articles, category]);

  const go = (patch: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === "" || (k === "page" && v === 1)) next.delete(k);
      else next.set(k, String(v));
    }
    const qs = next.toString();
    router.push(`/latest${qs ? `?${qs}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const requestedPage = parseInt(params.get("page") || "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  const listing = useArticleListing(filtered, { page, onPageChange: (p) => go({ page: p }) });

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex flex-col justify-between selection:bg-sortd-yellow selection:text-sortd-black">
      <Header />

      <main className="flex-grow py-10 sm:py-12 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 border-b border-gray-200/60 pb-6">
          <div>
            <h1 className="font-heading text-4xl sm:text-5xl text-sortd-black tracking-wider uppercase leading-none">Latest Stories</h1>
            <p className="text-sm font-medium text-sortd-grey mt-2">
              {listing.total ? `Showing ${listing.from}–${listing.to} of ${listing.total} stories` : "No stories match these filters"}
              {category && <> in <span className="font-bold text-sortd-black">{category}</span></>}
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <label className="flex flex-col gap-1 min-w-[180px]">
              <span className="text-[10px] font-bold text-sortd-grey uppercase tracking-wider">Category</span>
              <select
                value={category}
                onChange={(e) => go({ category: e.target.value || undefined, page: 1 })}
                className="h-11 px-3 bg-white border-2 border-gray-200 focus:border-sortd-black text-xs font-bold uppercase tracking-wider text-sortd-black focus:outline-none"
              >
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.name.toUpperCase()}>{c.name}</option>)}
              </select>
            </label>
            {category && (
              <button type="button" onClick={() => go({ category: undefined, page: 1 })} className="self-start sm:self-end h-11 px-4 border-2 border-gray-200 bg-white text-xs font-bold uppercase tracking-wider text-sortd-grey hover:text-sortd-black inline-flex items-center gap-1.5">
                <X className="w-3.5 h-3.5" />Clear
              </button>
            )}
          </div>
        </div>

        {listing.total === 0 ? <EmptyState /> : <ArticleListing listing={listing} />}
      </main>

      <Footer />
    </div>
  );
}

export default function LatestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7F8]" />}>
      <LatestContent />
    </Suspense>
  );
}
