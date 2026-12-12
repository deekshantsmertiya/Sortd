"use client";

import React, { useEffect, useRef, useState } from "react";
import SectionHeader from "@/components/common/SectionHeader";
import ArticleCard from "@/components/common/ArticleCard";
import CarouselControls from "@/components/common/CarouselControls";
import { useArticles } from "@/hooks/useArticles";
import { useSectionText, useSiteSettings, DEFAULT_HOME_LATEST } from "@/lib/siteSettings";

/** Literal class names so Tailwind picks them up. */
const DESKTOP_COLS: Record<number, string> = { 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6" };
const MOBILE_WIDTH: Record<string, string> = {
  "1": "w-[calc(100vw-2rem)] sm:w-[calc(100vw-3rem)]",
  "1.5": "w-[248px]",
  "2": "w-[calc((100vw-3rem)/2)] sm:w-[calc((100vw-4.5rem)/2)]",
};

export default function LatestStories() {
  const sectionText = useSectionText("latest");
  const { data: articles = [], isLoading } = useArticles();
  const { data: settings } = useSiteSettings();
  // Defaults on the first render so it matches the server (settings live in localStorage).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cfg = mounted ? settings?.homeLatest ?? DEFAULT_HOME_LATEST : DEFAULT_HOME_LATEST;
  const desktopCards = Math.min(Math.max(Math.round(cfg.desktopCards) || 4, 2), 6);
  const mobileWidth = MOBILE_WIDTH[String(cfg.mobileCards)] ?? MOBILE_WIDTH["1.5"];
  const latestItems = articles.filter((a) => a.isLatest).slice(0, desktopCards);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 340;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section id="latest" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 min-w-0">
      {/* Header Row */}
      <SectionHeader
        title={sectionText.title}
        subtitle={sectionText.subtitle}
        accentColor="yellow"
        viewAllHref="/latest"
        showAccentBar={false}
        showBorder={false}
        size="sm"
      />

      {isLoading ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[290px] bg-gray-100 rounded-[10px]" />
          ))}
        </div>
      ) : (
        <>
          {/* Mobile & Tablet layout (<lg): Slidable/Draggable horizontal scroll container (248px card + peek) */}
          <div
            ref={scrollRef}
            className="flex xl:hidden gap-4 lg:gap-6 overflow-x-auto no-scrollbar snap-rail w-[calc(100%+2rem)] -mx-4 px-4 sm:w-[calc(100%+3rem)] sm:-mx-6 sm:px-6 lg:w-full lg:mx-0 lg:px-0 py-2 -my-2 min-w-0"
          >
            {latestItems.map((article) => (
              <div
                key={article.id}
                className={`${mobileWidth} md:w-[280px] flex-shrink-0 snap-item`}
              >
                <ArticleCard article={article} />
              </div>
            ))}
          </div>

          {/* Desktop layout (lg+): Fixed grid of 4 columns */}
          <div className={`hidden xl:grid ${DESKTOP_COLS[desktopCards]} gap-6`}>
            {latestItems.map((article) => (
              <div
                key={article.id}
                className="w-full"
              >
                <ArticleCard article={article} />
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
